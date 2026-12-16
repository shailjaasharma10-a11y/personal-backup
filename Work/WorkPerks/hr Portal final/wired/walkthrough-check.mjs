/** The one-click walkthrough: a brand-new person lets themselves in and lands on the portal. */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN = 'http://localhost:5174', DB = ORIGIN + '/db/rest/v1'
const as = (id) => fetch(DB + '/auth/as', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ employee_id: id }) })

const NEW = 'EMP-W' + Date.now().toString().slice(-6)
await fetch(DB + '/employee', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ id: NEW, hrms_employee_id: 'ACME-W' + Date.now().toString().slice(-6),
    name: 'Dummy User', email: 'dummy@acme.com', band_id: 'BND-M2',
    department_id: 'DEP-ENG', manager_employee_id: 'EMP-4410', status: 'active' }),
})
await as(NEW)

const html = await (await fetch(ORIGIN + '/')).text()
const w = new JSDOM(html, { url: ORIGIN + '/', runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
  beforeParse(win) { win.fetch = (p, i) => fetch(String(p).startsWith('http') ? p : ORIGIN + p, i) } }).window
await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('no settle')), 25000)
  const tick = () => w.LIVE_BACKEND?.ready ? w.LIVE_BACKEND.ready.then(() => setTimeout(() => { clearTimeout(t); ok() }, 1200)) : setTimeout(tick, 200); tick() })

let pass = 0, fail = 0
const check = (l, ok, d) => { console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${l}${d ? '  — ' + d : ''}`); ok ? pass++ : fail++ }

check('lands locked out', !!w.document.getElementById('access-gate'))
check('the walkthrough button is there', (w.document.getElementById('access-gate').textContent || '').includes('Allow me in now'))
check('and says it is a walkthrough', (w.document.getElementById('access-gate').textContent || '').includes('Nothing is emailed to anybody'))

console.log('\n  clicking "Allow me in now" …')
w.accessSelfApprove()
await new Promise((r) => setTimeout(r, 4000))

check('the locked-out screen is gone', !w.document.getElementById('access-gate'))
const main = (w.document.getElementById('main')?.textContent || '').replace(/\s+/g, ' ').trim()
check('the portal rendered', main.length > 50, main.slice(0, 56))

const ctx = await (await fetch(DB + '/rpc/me_context')).json()
check('signed back in as the new person', ctx.employee?.id === NEW, ctx.employee?.name)
check('they have permissions now', (ctx.permissions || []).length > 0, ctx.roles[0] + ' · ' + ctx.permissions.length)
const g = await (await fetch(DB + '/rpc/my_grantable')).json()
check('they can give awards', g.length > 0, g.map((x) => x.award_code).join(', '))

console.log(`\n  ${pass} passed, ${fail} failed\n`)
process.exit(fail ? 1 : 0)
