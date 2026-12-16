/**
 * Walks the access journey through the real page, in a real DOM:
 *   locked out -> ask -> owner allows -> lands on the portal.
 * Everything persists to the clone; the real database is not involved.
 */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN = 'http://localhost:5174'
const DB = ORIGIN + '/db/rest/v1'

const as = (id) => fetch(DB + '/auth/as', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ employee_id: id }),
})

// A brand new joiner, created fresh for this run.
const NEW = 'EMP-J' + Date.now().toString().slice(-6)
await fetch(DB + '/employee', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    id: NEW, hrms_employee_id: 'ACME-J' + Date.now().toString().slice(-6),
    name: 'Priya Nair', email: 'priya.nair@acme.com', band_id: 'BND-M2',
    department_id: 'DEP-ENG', manager_employee_id: 'EMP-4410', status: 'active',
  }),
})

async function open() {
  const html = await (await fetch(ORIGIN + '/')).text()
  const dom = new JSDOM(html, {
    url: ORIGIN + '/', runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
    beforeParse(w) { w.fetch = (p, i) => fetch(String(p).startsWith('http') ? p : ORIGIN + p, i) },
  })
  const w = dom.window
  await new Promise((ok, no) => {
    const t = setTimeout(() => no(new Error('did not settle')), 25000)
    const tick = () => w.LIVE_BACKEND?.ready
      ? w.LIVE_BACKEND.ready.then(() => setTimeout(() => { clearTimeout(t); ok() }, 1200))
      : setTimeout(tick, 200)
    tick()
  })
  return w
}

let pass = 0, fail = 0
const check = (l, ok, d) => { console.log(`  ${ok ? 'ok  ' : 'FAIL'}  ${l}${d ? '  — ' + d : ''}`); ok ? pass++ : fail++ }
const gateText = (w) => (w.document.getElementById('access-gate')?.textContent || '').replace(/\s+/g, ' ').trim()

console.log('\n  === the new joiner opens the portal ===')
await as(NEW)
let w = await open()
check('they do not reach the portal', !!w.document.getElementById('access-gate'))
check('the screen explains why', gateText(w).includes('do not have access yet'), gateText(w).slice(0, 78))
check('it names them', gateText(w).includes('Priya Nair'))
check('nothing is grantable to them', (await (await fetch(DB + '/rpc/my_grantable')).json()).length === 0)

console.log('\n  === they ask ===')
w.document.getElementById('acr').value = 'Joined the Platform team this week.'
w.accessAsk()
await new Promise((r) => setTimeout(r, 1200))
check('the screen changes to waiting', gateText(w).includes('Waiting on an owner'), gateText(w).slice(0, 60))
const reqs = await (await fetch(DB + '/rpc/my_access_requests')).json()
check('the request is on the owner queue', reqs.some((r) => r.employee_id === NEW), reqs.length + ' waiting')

console.log('\n  === asking twice does not queue twice ===')
w.accessAsk()
await new Promise((r) => setTimeout(r, 800))
const again = await (await fetch(DB + '/rpc/my_access_requests')).json()
check('still one request', again.filter((r) => r.employee_id === NEW).length === 1)

console.log('\n  === the owner lets them in ===')
await as('EMP-8821')
const w2 = await open()
check('owner reaches the portal', !w2.document.getElementById('access-gate'))
w2.go('access')
const q = (w2.document.getElementById('main')?.textContent || '').replace(/\s+/g, ' ')
check('the queue shows them', q.includes('Priya Nair'), 'with their reason')
const mine = again.find((r) => r.employee_id === NEW)
w2.accessDecide(mine.id, 'allow', 'manager')
await new Promise((r) => setTimeout(r, 1200))

console.log('\n  === they land on the portal ===')
await as(NEW)
const w3 = await open()
check('no locked-out screen now', !w3.document.getElementById('access-gate'))
const main = (w3.document.getElementById('main')?.textContent || '').replace(/\s+/g, ' ').trim()
check('the portal rendered', main.length > 50, main.slice(0, 60))
const ctx = await (await fetch(DB + '/rpc/me_context')).json()
check('they have a role and permissions', ctx.roles.length > 0 && ctx.permissions.length > 0,
  ctx.roles[0] + ' · ' + ctx.permissions.length + ' permissions')
const g = await (await fetch(DB + '/rpc/my_grantable')).json()
check('they can now give awards', g.length > 0, g.map((x) => x.award_code).join(', '))

console.log(`\n  ${pass} passed, ${fail} failed\n`)
process.exit(fail ? 1 : 0)
