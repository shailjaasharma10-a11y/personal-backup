/**
 * An HR admin sits down with the portal for the first time.
 * Records what actually happens at each step — including what goes wrong.
 * Local build only. The hosted deployment is not touched.
 */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN = 'http://localhost:5180'

const html = await (await fetch(ORIGIN + '/')).text()
const dom = new JSDOM(html, {
  url: ORIGIN + '/', runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
  beforeParse(w) {
    w.fetch = (p, i) => fetch(String(p).startsWith('http') ? p : ORIGIN + '/' + String(p).replace(/^\//, ''), i)
    w.Response = Response; w.Headers = Headers
  },
})
const w = dom.window
await new Promise((ok, no) => {
  const t = setTimeout(() => no(new Error('portal did not load in 25s')), 25000)
  const tick = () => w.LIVE_BACKEND?.ready
    ? w.LIVE_BACKEND.ready.then(() => setTimeout(() => { clearTimeout(t); ok() }, 1500)).catch(no)
    : setTimeout(tick, 200)
  tick()
})

const findings = []
const note = (id, area, what, verdict, detail) => {
  findings.push({ id, area, what, verdict, detail })
  const mark = verdict === 'pass' ? 'pass' : verdict === 'issue' ? 'ISSUE' : 'note'
  console.log(`  ${mark.padEnd(5)} ${id.padEnd(6)} ${what}${detail ? ' — ' + detail : ''}`)
}
const main = () => (w.document.getElementById('main')?.textContent || '').replace(/\s+/g, ' ').trim()
const db = (p, o) => w.fetch('/db/rest/v1' + p, o).then(r => r.json())

console.log('\n  HR ADMIN TEST SESSION · local build\n')
console.log('  --- Arriving ---')
const ctx = await db('/rpc/me_context')
note('A1', 'Sign-in', 'Lands straight on the portal, already signed in', 'note',
  `as ${ctx.employee?.name} (${ctx.roles[0]}) — no sign-in step is exercised`)
note('A2', 'Home', 'Home renders', main().length > 50 ? 'pass' : 'issue', main().slice(0, 60))

console.log('\n  --- Can I tell what is real? ---')
const badge = w.document.getElementById('live-badge')?.textContent || ''
note('B1', 'Trust', 'A badge says where data comes from', badge ? 'pass' : 'issue',
  badge.replace(/\s+/g, ' ').slice(0, 70))

console.log('\n  --- Adding a joiner ---')
w.go('newperson')
note('C1', 'Add person', 'Screen is reachable from the nav', main().includes('Add a person') ? 'pass' : 'issue')
w.newPersonSet('name', ''); await w.newPersonCreate()
const err1 = (w.document.getElementById('newperr')?.textContent || '').replace(/\s+/g, ' ')
note('C2', 'Add person', 'Empty form is refused with named fields', err1.includes('Fill these in') ? 'pass' : 'issue', err1.slice(0, 64))
w.newPersonSet('name', 'Aarti Deshmukh')
w.newPersonSet('email', 'aarti@acme.com')
w.newPersonSet('hrms', 'ACME-51122')
await w.newPersonCreate()
const added = w.eval('DB.employees[DB.employees.length-1]')
note('C3', 'Add person', 'Person created', added.name === 'Aarti Deshmukh' ? 'pass' : 'issue',
  `${added.id} / ${added.hrms_employee_id}`)
note('C4', 'Add person', 'Internal id and HR system id are separate', added.id !== added.hrms_employee_id ? 'pass' : 'issue')

// Does the new joiner appear where HR would look for them?
w.go('people')
const inPeople = main().includes('Aarti')
note('C5', 'People', 'New joiner appears in the People list', inPeople ? 'pass' : 'issue',
  inPeople ? '' : 'added on one screen, absent on another')

console.log('\n  --- Recognising someone ---')
w.go('give')
const giveText = main()
note('D1', 'Give', 'Give screen renders', giveText.length > 50 ? 'pass' : 'issue', giveText.slice(0, 60))
const grantable = await db('/rpc/my_grantable')
note('D2', 'Give', 'Awards offered come from the server', grantable.length > 0 ? 'pass' : 'issue',
  grantable.map(g => `${g.award_code}(${g.value_kind})`).join(' '))

const noCitation = await db('/rpc/give_reward_by_code', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ p_award_code: 'SPOT', p_recipient_employee_id: added.id, p_citation: '', p_idempotency_key: 'hr-1' }),
})
note('D3', 'Give', 'Award with no reason is refused', noCitation.error === 'validation_failed' ? 'pass' : 'issue',
  noCitation.error + ' missing=' + JSON.stringify(noCitation.missing))

const self = await db('/rpc/give_reward_by_code', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ p_award_code: 'SPOT', p_recipient_employee_id: ctx.employee.id, p_citation: 'me', p_idempotency_key: 'hr-2' }),
})
note('D4', 'Give', 'Awarding yourself is refused', self.error === 'cannot_self_award' ? 'pass' : 'issue', self.error)

const thanks = await db('/rpc/give_reward_by_code', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ p_award_code: 'KUDOS', p_recipient_employee_id: added.id, p_citation: 'Covered the on-call handover.', p_idempotency_key: 'hr-3' }),
})
const budBefore = (await db('/reward_budget?select=spent'))[0]?.spent
note('D5', 'Give', 'A thank-you costs no budget', thanks.ok && thanks.amount === null ? 'pass' : 'issue',
  `status=${thanks.status} amount=${thanks.amount} budget spent=${budBefore}`)

const spot = await db('/rpc/give_reward_by_code', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ p_award_code: 'SPOT', p_recipient_employee_id: added.id, p_citation: 'Shipped the migration a week early.', p_idempotency_key: 'hr-4' }),
})
note('D6', 'Give', 'A money award routes correctly', spot.ok ? 'pass' : 'issue',
  `status=${spot.status}${spot.approval_request_id ? ' approval=' + spot.approval_request_id : ''}`)

const again = await db('/rpc/give_reward_by_code', {
  method: 'POST', headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ p_award_code: 'SPOT', p_recipient_employee_id: added.id, p_citation: 'Shipped the migration a week early.', p_idempotency_key: 'hr-4' }),
})
note('D7', 'Give', 'Clicking twice does not award twice', again.replayed === true ? 'pass' : 'issue',
  'replayed=' + again.replayed)

console.log('\n  --- Money on screen ---')
const fmt = (v) => { w.__v = v; return w.eval('fmt(__v)') }
const m = w.LIVE_BACKEND.rupeesToPaise
note('E1', 'Money', '₹2,500 award shows as ₹2,500', fmt(m({ amount: 2500 }).amount) === '₹2,500.00' ? 'pass' : 'issue',
  fmt(m({ amount: 2500 }).amount))
note('E2', 'Money', 'An uncapped budget does not read as zero', fmt(m({ amount: null }).amount) === '—' ? 'pass' : 'issue',
  fmt(m({ amount: null }).amount))

console.log('\n  --- Approvals ---')
w.go('waiting')
const q = main()
note('F1', 'Approvals', 'Queue screen renders', q.length > 30 ? 'pass' : 'issue', q.slice(0, 70))
const inbox = await db('/approval?select=id,summary')
note('F2', 'Approvals', 'The award I just sent appears in a queue',
  Array.isArray(inbox) && inbox.length > 0 ? 'pass' : 'issue', `${inbox.length ?? 0} items`)

console.log('\n  --- Reports and exports ---')
w.go('reports')
note('G1', 'Reports', 'Reports screen renders', main().length > 50 ? 'pass' : 'issue', main().slice(0, 60))

console.log('\n  --- Anything broken across the app? ---')
const screens = w.eval('Object.keys(PAGES)')
const broken = []
for (const k of screens) { try { w.go(k); if (main().length < 20) broken.push(k) } catch (e) { broken.push(k + '!') } }
note('H1', 'Whole app', `${screens.length - broken.length}/${screens.length} screens render`,
  broken.length === 0 ? 'pass' : 'issue', broken.join(', ') || 'none broken')

const pass = findings.filter(f => f.verdict === 'pass').length
const issues = findings.filter(f => f.verdict === 'issue')
console.log(`\n  ${pass} passed · ${issues.length} issues · ${findings.filter(f=>f.verdict==='note').length} notes`)
if (issues.length) { console.log('\n  ISSUES:'); issues.forEach(f => console.log(`    ${f.id} ${f.area}: ${f.what} — ${f.detail}`)) }
console.log()
