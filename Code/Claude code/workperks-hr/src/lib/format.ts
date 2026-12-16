/* Money crosses the API boundary as integer paise. Every rupee string in the
   UI goes through here, so there is exactly one place the conversion happens. */

export const paiseToRupees = (paise: number) => paise / 100
export const rupeesToPaise = (rupees: number) => Math.round(rupees * 100)

/** ₹1,23,456 — Indian digit grouping, no decimals. */
export function inr(paise: number | null | undefined, opts: { decimals?: boolean } = {}) {
  if (paise === null || paise === undefined) return '—'
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: opts.decimals ? 2 : 0,
    maximumFractionDigits: opts.decimals ? 2 : 0,
  }).format(paise / 100)
}

/** Compact form for dense tiles: ₹7.6L, ₹1.2Cr. */
export function inrCompact(paise: number | null | undefined) {
  if (paise === null || paise === undefined) return '—'
  const r = paise / 100
  if (Math.abs(r) >= 1e7) return `₹${(r / 1e7).toFixed(r % 1e7 === 0 ? 0 : 2)}Cr`
  if (Math.abs(r) >= 1e5) return `₹${(r / 1e5).toFixed(r % 1e5 === 0 ? 0 : 1)}L`
  if (Math.abs(r) >= 1e3) return `₹${(r / 1e3).toFixed(r % 1e3 === 0 ? 0 : 1)}k`
  return `₹${r.toFixed(0)}`
}

export const num = (n: number) => new Intl.NumberFormat('en-IN').format(n)

export function shortDate(iso: string | null | undefined) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function dateTime(iso: string | null | undefined) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', {
    day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
  })
}

/** "3 days ago" — approval inboxes are sorted stalest-first, so age matters. */
export function relative(iso: string) {
  const diff = Date.parse('2026-08-21T12:00:00Z') - Date.parse(iso)
  const mins = Math.round(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.round(hrs / 24)
  return `${days}d ago`
}

export const initials = (name: string) =>
  name.split(/\s+/).slice(0, 2).map((p) => p[0]?.toUpperCase() ?? '').join('')

export const pct = (n: number) => `${Math.round(n * 10) / 10}%`
