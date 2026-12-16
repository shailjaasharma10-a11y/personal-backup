/**
 * Money.
 *
 * The backend stores rupees as `numeric(14,2)` — a row reading `total_price: 250.00` is
 * ₹250, not 250 paise. `api_contract()` says so and the build gate asserts it. The
 * prototype's paise assumption is wrong and does not exist anywhere in this codebase.
 *
 * Internally a Money holds integer paise, because floating-point rupees cannot be added
 * without drifting. That representation is private. Nothing outside this file constructs
 * one, reads `.paise`, or does arithmetic on an amount.
 *
 * Construct only at the adapter boundary, via `moneyFromRupees` / `moneyField`.
 * Display only via `formatMoney`.
 */
import { CURRENCY, MONEY_FIELD_SET, type MoneyField } from './generated/money-fields'

/** A real runtime symbol, not a `declare` — the brand is used as a computed key below.
 *  It is module-private, so nothing outside this file can fabricate a Money. */
const MONEY: unique symbol = Symbol('Money')

export interface Money {
  /** integer paise — private to this module, branded so nothing else can fabricate one */
  readonly paise: number
  readonly [MONEY]: true
}

const make = (paise: number): Money => ({ paise, [MONEY]: true }) as Money

/** True for anything this module produced. Used by the adapter tests. */
export function isMoney(v: unknown): v is Money {
  return typeof v === 'object' && v !== null && MONEY in (v as object)
}

export const ZERO: Money = make(0)

/**
 * The one constructor. `value` is what the backend sent: rupees as a number, or the string
 * PostgREST gives for `numeric` when precision would be lost. `null`/`undefined` pass
 * through — an absent amount is not zero. A budget with `amount: null` is uncapped.
 */
export function moneyFromRupees(value: number | string | null | undefined): Money | null {
  if (value === null || value === undefined || value === '') return null
  const n = typeof value === 'string' ? Number(value) : value
  if (!Number.isFinite(n)) {
    throw new TypeError(`money: expected a rupee amount, got ${JSON.stringify(value)}`)
  }
  // Round rather than truncate: 0.1 + 0.2 arithmetic upstream must not lose a paisa.
  return make(Math.round(n * 100))
}

/**
 * Same, but names the `api_contract()` field it came from. Use this in adapters so a field
 * that stops being money — or a new money field nobody converted — fails loudly instead of
 * rendering a plausible wrong number.
 */
export function moneyField(field: MoneyField, value: number | string | null | undefined): Money | null {
  if (!MONEY_FIELD_SET.has(field)) {
    throw new Error(
      `money: "${field}" is not one of the money-bearing fields api_contract() names. ` +
        `Run \`npm run contract\` — if the backend added it, the adapter needs updating too.`,
    )
  }
  return moneyFromRupees(value)
}

/** Rupees back out, for a request body. Adapters only. */
export function moneyToRupees(m: Money): number {
  return m.paise / 100
}

// ---- arithmetic — here and nowhere else -------------------------------------

export const addMoney = (a: Money, b: Money): Money => make(a.paise + b.paise)
export const subMoney = (a: Money, b: Money): Money => make(a.paise - b.paise)
export const sumMoney = (xs: readonly Money[]): Money => make(xs.reduce((t, m) => t + m.paise, 0))
export const compareMoney = (a: Money, b: Money): number => a.paise - b.paise
export const isZero = (m: Money): boolean => m.paise === 0
export const isNegative = (m: Money): boolean => m.paise < 0

/** Ratio as a plain number, for a progress bar. Not money — do not format it as money. */
export function ratio(part: Money, whole: Money): number {
  if (whole.paise === 0) return 0
  return part.paise / whole.paise
}

// ---- display — one function ---------------------------------------------------

const FULL = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const WHOLE = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: CURRENCY,
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

export interface FormatMoneyOptions {
  /** Show paise even when the amount is whole rupees. Default: only when it has paise. */
  readonly paise?: boolean
}

/**
 * The only place a Money becomes a string. Indian digit grouping, ₹ symbol, and paise
 * dropped when there are none — ₹2,500 rather than ₹2,500.00, because a column of round
 * figures reads better without them.
 */
export function formatMoney(m: Money | null | undefined, opts: FormatMoneyOptions = {}): string {
  if (m === null || m === undefined) return '—'
  const rupees = m.paise / 100
  const showPaise = opts.paise ?? m.paise % 100 !== 0
  return (showPaise ? FULL : WHOLE).format(rupees)
}
