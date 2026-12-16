/**
 * An HR admin's first week, screen by screen.
 *
 * Covers the HR-facing screens the earlier session never opened — bulk upload, roles and
 * permissions, month close, payroll handoff, certificates, history. Records what an HR
 * person would actually see and whether they could act on it.
 *
 * Local build only. The hosted deployment is not touched.
 */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN = 'http://localhost:5180'
const html = await (await fetch(ORIGIN + '/')).text()
const w = new JSDOM(html, { url: ORIGIN + '/', runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
  beforeParse(x) { x.fetch = (p, i) => fetch(String(p).startsWith('http') ? p : ORIGIN + '/' + String(p).replace(/^\//, ''), i); x.Response = Response; x.Headers = Headers } }).window
await new Promise((ok, no) => { const t = setTimeout(() => no(new Error('load')), 25000)
  const tick = () => w.LIVE_BACKEND?.ready ? w.LIVE_BACKEND.ready.then(() => setTimeout(() => { clearTimeout(t); ok() }, 1500)).catch(no) : setTimeout(tick, 200); tick() })

const db = (p, o) => w.fetch('/db/rest/v1' + p, o).then(r => r.json())
const post = (p, b) => db(p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })
const main = () => (w.document.getElementById('main')?.textContent || '').replace(/\s+/g, ' ').trim()
const t = (id, what, ok, d) => console.log(`  ${(ok === 'note' ? 'note' : ok ? 'pass' : 'FAIL').padEnd(5)} ${id.padEnd(6)} ${what}${d ? ' — ' + d : ''}`)

const ctx = await db('/rpc/me_context')
console.log('\n  HR FIRST WEEK · local build\n')
console.log(`  signed in as ${ctx.employee?.name} · role ${ctx.roles?.join(', ')}\n`)

// ---- Monday: get everybody in ----
console.log('  --- Monday · getting people into the system ---')
w.go('uploadpeople')
const up = main()
t('W1', 'A bulk upload screen exists', up.length > 50, up.slice(0, 90))
t('W2', 'It says what the file should contain', /csv|column|template|header/i.test(up), /csv|column|template/i.test(up) ? '' : 'no format stated — HR would guess')
t('W3', 'It says what happens to bad rows', /error|skip|reject|fail|invalid/i.test(up), '')

// ---- Who is allowed to do what ----
console.log('\n  --- Setting up who can do what ---')
w.go('roles')
const roles = main()
t('W4', 'Roles screen renders', roles.length > 50, roles.slice(0, 90))
w.go('whocan')
const whocan = main()
t('W5', 'You can look up who can do a given thing', whocan.length > 50, whocan.slice(0, 90))
w.go('delegate')
const deleg = main()
t('W6', 'Cover for somebody on leave (delegation)', deleg.length > 50, deleg.slice(0, 80))

// ---- The numbers have to agree ----
console.log('\n  --- Do the numbers agree across screens? ---')
const grantable = await db('/rpc/my_grantable')
const pots = [...new Map(grantable.filter(g => g.budget_id).map(g => [g.budget_id, g])).values()]
for (const p of pots) {
  const row = (await db(`/reward_budget?id=eq.${p.budget_id}`))[0]
  if (!row) continue
  const shown = p.budget_remaining
  const real = row.amount - (row.spent || 0) - (row.reserved || 0)
  t('W7', `Budget on screen matches the pot (${p.budget_id})`, shown === real, `screen ${shown} · pot ${real}`)
}

// ---- Quarter end ----
console.log('\n  --- Quarter end ---')
for (const [id, screen, label] of [['W8','monthclose','Closing the month'],['W9','payroll','Handing taxable awards to payroll'],['W10','writeoff','Writing off what was never claimed'],['W11','reverse','Reversing an award given in error']]) {
  w.go(screen); const txt = main()
  t(id, label, txt.length > 50, txt.slice(0, 85))
}

// ---- Proof, for an audit ----
console.log('\n  --- Can HR prove what happened? ---')
w.go('history'); const hist = main()
t('W12', 'A history of what was given exists', hist.length > 50, hist.slice(0, 85))
w.go('certs'); const certs = main()
t('W13', 'Certificates screen renders', certs.length > 50, certs.slice(0, 70))
const grants = await db('/my_reward_grants?limit=200')
const withWho = Array.isArray(grants) && grants.filter(g => g.granted_by).length
t('W14', 'Every award records who gave it', Array.isArray(grants) && withWho === grants.length,
  Array.isArray(grants) ? `${withWho}/${grants.length} name a giver` : 'no grants readable')

// ---- The thing HR will hit on day one ----
console.log('\n  --- The onboarding journey, end to end ---')
w.go('newperson')
w.newPersonSet('name', 'Week Test'); w.newPersonSet('email', 'week@acme.com'); w.newPersonSet('hrms', 'ACME-WK' + Date.now().toString().slice(-5))
await w.newPersonCreate()
const made = w.eval('DB.employees[DB.employees.length-1]')
const award = await post('/rpc/give_reward_by_code', { p_award_code: 'KUDOS', p_recipient_employee_id: made.id, p_citation: 'Great first week.', p_idempotency_key: 'wk-' + Date.now() })
t('W15', 'Add a person, then recognise them', !award.error, award.error ? `refused: ${award.error} (D-1)` : 'worked')

console.log('')
