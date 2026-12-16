#!/usr/bin/env node
/**
 * The hrms tables cannot be cloned — PostgREST does not expose that schema, by design.
 * So the clone seeds them from the prototype's own data, which is realistic and complete.
 *
 * One conversion matters: the prototype stores PAISE, the real backend stores numeric
 * RUPEES. The clone follows the BACKEND, so anything built against it stays honest when it
 * is later pointed at the real database. Money is divided by 100 exactly once, here.
 */
import { JSDOM } from '../../hr-console/node_modules/jsdom/lib/api.js'
import { writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../data')
const ORIGIN = process.env.PORTAL_ORIGIN ?? 'http://localhost:5174'

const html = await (await fetch(ORIGIN + '/')).text()
const dom = new JSDOM(html, {
  url: ORIGIN + '/',
  runScripts: 'dangerously',
  resources: 'usable',
  pretendToBeVisual: true,
  beforeParse(w) {
    w.fetch = (p, i) => fetch(String(p).startsWith('http') ? p : ORIGIN + p, i)
  },
})
const w = dom.window

await new Promise((ok, no) => {
  const t = setTimeout(() => no(new Error('page did not settle')), 25000)
  const tick = () => {
    if (w.LIVE_BACKEND?.ready) w.LIVE_BACKEND.ready.then(() => setTimeout(() => { clearTimeout(t); ok() }, 1200))
    else setTimeout(tick, 200)
  }
  tick()
})

// DB is a top-level `const`, so it is in the global lexical scope, not on window.
const DB = w.eval('JSON.parse(JSON.stringify(DB))')

/** Prototype paise -> backend rupees. numeric(14,2), so two decimals. */
const toRupees = (p) => (p === null || p === undefined ? null : Number((p / 100).toFixed(2)))

const MONEY = new Set(['amount', 'value_amount', 'spent', 'unspent', 'atRisk'])
function convert(row) {
  const out = {}
  for (const [k, v] of Object.entries(row)) {
    out[k] = MONEY.has(k) && typeof v === 'number' ? toRupees(v) : v
  }
  return out
}

const tables = {
  'hrms.employee': (DB.employees ?? []).map(convert),
  'hrms.department': (DB.departments ?? []).map(convert),
  'hrms.band': (DB.bands ?? []).map(convert),
  'hrms.award_type': (DB.awardTypes ?? []).map(convert),
  'hrms.reward_budget': (DB.budgets ?? []).map(convert),
  'hrms.reward_rule': (DB.rules ?? []).map(convert),
  'hrms.reward_grant': (DB.grants ?? []).map(convert),
  'hrms.approval': (DB.approvals ?? []).map(convert),
  'hrms.nomination': (DB.nominations ?? []).map(convert),
  'hrms.certificate': (DB.certificates ?? []).map(convert),
  'hrms.certificate_template': (DB.templates ?? []).map(convert),
}

console.log('\n  seeded hrms tables (money converted paise -> rupees)\n')
for (const [name, rows] of Object.entries(tables)) {
  writeFileSync(resolve(OUT, `${name}.json`), JSON.stringify(rows, null, 2))
  console.log(`  ${String(rows.length).padStart(4)} ${name}`)
}

// A worked example, so the conversion is checkable rather than trusted.
const spot = tables['hrms.award_type'].find((a) => a.value_kind === 'money' && a.value_amount)
if (spot) console.log(`\n  check: ${spot.label} = ${spot.value_amount} rupees (was ${spot.value_amount * 100} paise)`)
console.log()
process.exit(0)
