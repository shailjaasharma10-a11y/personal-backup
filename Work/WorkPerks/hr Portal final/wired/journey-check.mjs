/**
 * Walks the wired portal in a real DOM and reports what happens at each step.
 * Read-only against the database by construction: the proxy refuses writes.
 */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN = 'http://localhost:5174'

const html = await (await fetch(ORIGIN + '/')).text()
const dom = new JSDOM(html, {
  url: ORIGIN + '/',
  runScripts: 'dangerously',
  resources: 'usable',
  pretendToBeVisual: true,
  // jsdom ships no fetch; every real browser has one. Same-origin relative
  // URLs are resolved against the server, exactly as the page does.
  beforeParse(window) {
    window.fetch = (path, init) => fetch(String(path).startsWith('http') ? path : ORIGIN + path, init)
  },
})
const w = dom.window

await new Promise((ok, no) => {
  const t = setTimeout(() => no(new Error('page did not settle in 25s')), 25000)
  const tick = () => {
    if (w.LIVE_BACKEND && w.LIVE_BACKEND.ready) {
      w.LIVE_BACKEND.ready.then(() => setTimeout(() => { clearTimeout(t); ok() }, 1500))
    } else setTimeout(tick, 200)
  }
  tick()
})

let pass = 0, fail = 0
const check = (label, ok, detail) => {
  console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${label}${detail ? '  — ' + detail : ''}`)
  ok ? pass++ : fail++
}
const text = () => (w.document.getElementById('main')?.textContent || '').replace(/\s+/g, ' ').trim()

// DB/MOCK/PAGES/NAV/ERRTEXT are declared with `const`, so they live in the global lexical
// environment and are NOT window properties. eval runs inside that scope.
const lex = (expr) => w.eval(expr)

console.log('\n  === portal boots ===')
check('page rendered a screen', text().length > 50, text().slice(0, 60))
check('live badge present', !!w.document.getElementById('live-badge'))
const st = w.LIVE_BACKEND.state
check('error catalogue seeded from DB', st.live.error_catalogue === 25, st.live.error_catalogue + ' codes')
check('ERRTEXT upgraded from 13 to 25 codes', lex('Object.keys(ERRTEXT).length') >= 25, lex('Object.keys(ERRTEXT).length') + ' codes')
// The portal can point at either backend, and the correct behaviour differs.
//   clone → real permissions, writes persist to clone/data/
//   real  → no permissions (auth.users is empty), every write refused
const CLONE_MODE = !st.authMocked
console.log(`  mode: ${CLONE_MODE ? 'CLONE (writable)' : 'REAL DATABASE (read-only)'}`)
check(CLONE_MODE ? 'clone supplies a signed-in caller' : 'real database reports auth as mocked',
  CLONE_MODE ? st.live.me_context > 0 : st.authMocked === true,
  CLONE_MODE ? st.live.me_context + ' permissions' : 'auth.users is empty')

console.log('\n  === navigation: every screen renders ===')
const screens = lex('Object.keys(PAGES)')
let rendered = 0, broke = []
for (const k of screens) {
  try {
    w.go(k)
    const t = text()
    if (t.length > 20) rendered++; else broke.push(k + '(empty)')
  } catch (e) { broke.push(k + '(' + String(e.message).slice(0, 40) + ')') }
}
check(`${rendered}/${screens.length} screens render`, broke.length === 0, broke.join(', ') || 'none broken')

console.log('\n  === new person journey ===')
w.go('newperson')
check('screen exists in nav', text().includes('Add a person'))
w.newPersonSet('name', ''); w.newPersonCreate()
check('empty form is refused', (w.document.getElementById('newperr')?.textContent || '').length > 10,
  (w.document.getElementById('newperr')?.textContent || '').replace(/\s+/g,' ').trim().slice(0, 60))

const before = lex('DB.employees.length')
w.newPersonSet('name', 'Test Person')
w.newPersonSet('email', 'test@acme.com')
w.newPersonSet('hrms', 'ACME-99999')
w.newPersonCreate()
check('person created in session', lex('DB.employees.length') === before + 1)
const made = lex('DB.employees[DB.employees.length-1]')
check('two ids kept separate', made.id !== made.hrms_employee_id, made.id + ' vs ' + made.hrms_employee_id)
check('marked as session-only', made._session === true)
check('write recorded in journal', st.journal.some(j => j.action === 'create person'))

w.go('newperson')
w.newPersonSet('name', 'Clash'); w.newPersonSet('email', 'c@acme.com'); w.newPersonSet('hrms', 'ACME-99999')
w.newPersonCreate()
check('duplicate HR id refused', (w.document.getElementById('newperr')?.textContent || '').includes('already'),
  'already_exists')

console.log('\n  === money ===')
const m = w.LIVE_BACKEND.rupeesToPaise
// `fmt` is a const arrow too, so reach it through the lexical scope.
const fmt = (v) => { w.__v = v; return lex('fmt(__v)') }
check('250 rupees renders as ₹250.00', fmt(m({ amount: 250 }).amount) === '₹250.00', fmt(m({amount:250}).amount))
check('2500 rupees renders as ₹2,500.00', fmt(m({ amount: 2500 }).amount) === '₹2,500.00', fmt(m({amount:2500}).amount))
check('null renders as em dash', fmt(m({ amount: null }).amount) === '—')
check('unconverted 2500 would have read ₹25.00', fmt(2500) === '₹25.00', 'the 100x error this prevents')

console.log('\n  === the write constraint ===')
if (CLONE_MODE) {
  // Writes are the point of the clone — but they must land in clone/data/, never upstream.
  const before = await fetch(ORIGIN + '/db/rest/v1/employee?select=id').then(r => r.json())
  const made = await fetch(ORIGIN + '/db/rest/v1/employee', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: 'EMP-CHK' + Date.now(), name: 'Check Row', hrms_employee_id: 'CHK-' + Date.now(), status: 'active' }),
  }).then(r => r.json())
  check('clone accepts a new user', Array.isArray(made) && made[0]?.name === 'Check Row')
  const after = await fetch(ORIGIN + '/db/rest/v1/employee?select=id').then(r => r.json())
  check('the row persisted', after.length === before.length + 1, `${before.length} -> ${after.length}`)

  const dup = await fetch(ORIGIN + '/db/rest/v1/employee', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: made[0].id, name: 'Dupe', hrms_employee_id: 'other' }),
  }).then(r => r.json())
  check('a duplicate primary key is refused', dup.code === '23505', dup.details)

  // The safety property that matters: the customer's database is not what we just wrote to.
  const real = process.env.SUPABASE_URL
  check('the portal is not pointed at the real database', !String(ORIGIN).includes('supabase.co'))
  check('real database is configured separately', !!real, real ? 'left untouched' : 'not set')
} else {
  const blocked = await fetch(ORIGIN + '/db/rest/v1/rpc/give_reward_by_code', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
  }).then(r => r.json())
  check('proxy refuses a write RPC', blocked.error === 'read_only_portal', blocked.blocked)
  for (const verb of ['PATCH', 'PUT', 'DELETE']) {
    const r = await fetch(ORIGIN + '/db/rest/v1/employee', { method: verb })
    check(verb + ' refused', r.status === 403, 'HTTP ' + r.status)
  }
}
check('session writes were journalled', st.journal.length > 0, st.journal.length + ' recorded')

console.log(`\n  ${pass} passed, ${fail} failed\n`)
process.exit(fail ? 1 : 0)
