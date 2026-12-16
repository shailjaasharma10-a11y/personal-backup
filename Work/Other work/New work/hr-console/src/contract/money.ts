/**
 * Money.
 *
 * The backend stores and returns RUPEES as `numeric(14,2)`. A live order row
 * reads `total_price: 250.00` and that means two hundred and fifty rupees.
 * There is no paise anywhere in this codebase — no divide by a hundred, no
 * multiply by a hundred, no field named for it. The prototype's assumption was
 * wrong and it does not survive here.
 *
 * Rules this file exists to enforce:
 *   1. Money is constructed at the adapter boundary and nowhere else.
 *   2. Nothing downstream ever sees a raw number for an amount.
 *   3. Arithmetic happens here or not at all.
 *   4. There is exactly one function that turns Money into text.
 *
 * The 22 fields that must pass through here come from `api_contract()` and are
 * asserted at build time by scripts/fetch-contract.mjs.
 */

declare const MONEY: unique symbol

export type Money = {
  readonly [MONEY]: true
  /** Rupees. Exactly what the backend sent, to two decimal places. */
  readonly rupees: number
  readonly currency: 'INR'
}

/** numeric(14,2) — two decimal places, always. */
const PLACES = 2
const STEP = 10 ** PLACES

/** Rounds half away from zero, so 2.005 lands on 2.01 rather than float noise. */
function quantise(rupees: number): number {
  const scaled = rupees * STEP
  const rounded = scaled < 0 ? -Math.round(-scaled) : Math.round(scaled)
  return rounded / STEP
}

/**
 * Build Money from an API value.
 *
 * ADAPTER ONLY. Enforced by the no-restricted-imports rule in eslint.config.js —
 * if a screen or a component reaches for this, that is the bug, not the rule.
 *
 * Accepts the string form too: PostgREST can return numeric as a string
 * depending on the driver, and parsing it here keeps that detail at the seam.
 */
export function moneyFromApi(value: number | string | null | undefined): Money | null {
  if (value === null || value === undefined || value === '') return null
  const n = typeof value === 'string' ? Number(value) : value
  if (!Number.isFinite(n)) {
    throw new TypeError(
      `Money received a non-numeric value (${JSON.stringify(value)}). ` +
        'The adapter is reading the wrong field, or the backend changed shape.',
    )
  }
  return { rupees: quantise(n), currency: 'INR' } as Money
}

/** For amounts the UI itself originates — a form input, a running total seed. */
export function moneyFromInput(rupees: number): Money {
  return moneyFromApi(rupees) as Money
}

export const ZERO: Money = { rupees: 0, currency: 'INR' } as Money

export function isMoney(v: unknown): v is Money {
  return typeof v === 'object' && v !== null && 'rupees' in v && 'currency' in v
}

/* ---- arithmetic — lives here, nowhere else ---- */

export function add(a: Money, b: Money): Money {
  return { rupees: quantise(a.rupees + b.rupees), currency: 'INR' } as Money
}

export function subtract(a: Money, b: Money): Money {
  return { rupees: quantise(a.rupees - b.rupees), currency: 'INR' } as Money
}

export function sum(amounts: readonly Money[]): Money {
  return amounts.reduce(add, ZERO)
}

export function times(a: Money, factor: number): Money {
  return { rupees: quantise(a.rupees * factor), currency: 'INR' } as Money
}

/** -1 | 0 | 1 */
export function compare(a: Money, b: Money): -1 | 0 | 1 {
  return a.rupees < b.rupees ? -1 : a.rupees > b.rupees ? 1 : 0
}

export const isZero = (a: Money): boolean => a.rupees === 0
export const isNegative = (a: Money): boolean => a.rupees < 0
export const gte = (a: Money, b: Money): boolean => compare(a, b) >= 0

/**
 * Share of a whole, as a fraction. Returns null when the whole is zero — a
 * caller that wants "0%" can say so; this will not decide that for them.
 */
export function ratio(part: Money, whole: Money): number | null {
  if (whole.rupees === 0) return null
  return part.rupees / whole.rupees
}

/* ---- display — the only place Money becomes text ---- */

const FULL = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const WHOLE = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export type MoneyFormat =
  /** ₹2,500.00 — ledgers, anything that must reconcile */
  | 'full'
  /** ₹2,500 — headlines, cards, buttons */
  | 'whole'

/**
 * The one function. `null` is an absent amount, and an absent amount is an
 * em dash — never "₹0.00", which is a different and load-bearing fact.
 *
 * `budget_remaining: null` from my_grantable() means UNCAPPED, not unknown and
 * not zero. Callers showing a cap must branch before they get here.
 */
export function formatMoney(
  amount: Money | null | undefined,
  format: MoneyFormat = 'full',
): string {
  if (amount === null || amount === undefined) return '—'
  return format === 'whole' ? WHOLE.format(amount.rupees) : FULL.format(amount.rupees)
}

/** Machine-readable, for `datetime`-style attributes, sorting keys and exports. */
export function moneyToApi(amount: Money): number {
  return amount.rupees
}
