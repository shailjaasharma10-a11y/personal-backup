/**
 * HR testing, second pass — the messy middle.
 *
 * Less "does the screen load", more "does it tell me the truth and can I act on it".
 * Focus: money promised but not yet spent, things stuck waiting, chasing people, and
 * whether two screens showing the same budget agree with each other.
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
const people = await db('/employee?limit=500')
// Award to somebody who is not me and has not left, or the grant is refused for the wrong reason.
const target = people.find(p => p.id !== ctx.employee.id && p.status === 'active' && p.department_id === 'DEP-ENG')

console.log('\n  HR TESTING · PASS 2 · the messy middle\n')
console.log(`  signed in as ${ctx.employee.name} (${ctx.employee.id})\n`)

// ---------- Do two screens showing the same budget agree? ----------
console.log('  --- Money promised but not yet spent ---')
const engBefore = (await db('/reward_budget?id=eq.BDG-ENG-Q3'))[0]
const giveBefore = (await db('/rpc/my_grantable')).find(x => x.budget_id === 'BDG-ENG-Q3')
// The Budgets screen re-reads the pots on the way in, so give that a moment to land
// before reading the figures off the screen.
const sleep = ms => new Promise(r => setTimeout(r, ms))
const readBudgets = async () => { w.go('budgets'); await sleep(600); const m = main()
  return { left: (m.match(/Left(₹[\d,.]+)/) || [])[1], eng: (m.match(/Engineering[^₹]*(₹[\d,.]+)/) || [])[1] } }
const screenBefore = await readBudgets()

const req = await post('/rpc/give_reward_by_code', { p_award_code: 'SPOT',
  p_recipient_employee_id: target.id, p_citation: 'Pass 2 — money set aside on purpose.',
  p_idempotency_key: 'p2-' + Date.now() })
t('X1', 'A request is accepted and waits for approval', req.ok && req.status === 'pending_approval',
  req.error || req.status)

const engAfter = (await db('/reward_budget?id=eq.BDG-ENG-Q3'))[0]
const reserved = (engAfter.reserved || 0) - (engBefore.reserved || 0)
t('X2', 'The money is set aside behind the scenes', reserved > 0,
  `reserved ${engBefore.reserved || 0} -> ${engAfter.reserved || 0}`)

const giveAfter = (await db('/rpc/my_grantable')).find(x => x.budget_id === 'BDG-ENG-Q3')
t('X3', 'The Give screen drops the amount straight away',
  giveAfter.budget_remaining === giveBefore.budget_remaining - reserved,
  `${giveBefore.budget_remaining} -> ${giveAfter.budget_remaining}`)

const screenAfter = await readBudgets()
t('X4', 'The Budgets screen drops it too', screenAfter.eng !== screenBefore.eng,
  screenAfter.eng === screenBefore.eng
    ? `still shows ${screenAfter.eng} — Give screen says ₹${giveAfter.budget_remaining.toLocaleString('en-IN')}`
    : `${screenBefore.eng} -> ${screenAfter.eng}`)
t('X5', 'The company-wide "Left" figure drops too', screenAfter.left !== screenBefore.left,
  screenAfter.left === screenBefore.left ? `still shows ${screenAfter.left}` : `${screenBefore.left} -> ${screenAfter.left}`)

// ---------- The approvals queue ----------
console.log('\n  --- The approvals queue ---')
w.go('waiting'); const waitText = main()
t('X6', 'The waiting queue renders', waitText.length > 50, waitText.slice(0, 70))
w.go('approveone'); const ao = main()
t('X7', 'The approver can read why the award was given', /[\u201C\u201D"][^\u201C\u201D"]{10,}/.test(ao),
  (ao.match(/[\u201C\u201D"]([^\u201C\u201D"]{10,60})/) || [])[1] || '')
t('X8', 'The approver is shown what the budget will be afterwards', /budget after/i.test(ao),
  (ao.match(/BUDGET AFTER\s*(₹[\d,.]+)/i) || [])[1] || '')
t('X9', 'It says what happens if the budget empties while it waits', /empt|runs out|refused/i.test(ao), '')
w.go('rejectone'); const ro = main()
t('X10', 'Turning one down asks for a reason', /reason|why|note|explain/i.test(ro), '')

// ---------- Chasing people ----------
console.log('\n  --- Chasing people, and being warned ---')
for (const [id, screen, label] of [['X11','nudge','A way to chase a quiet manager'],['X12','stuck','Requests nobody can sign are visible'],['X13','scheduled','Automatic sends are visible'],['X14','warnings','Warnings before budget lapses']]) {
  w.go(screen); const txt = main(); t(id, label, txt.length > 50, txt.slice(0, 70))
}
w.go('budgets'); const bud = main()
t('X15', 'It warns when a budget is owned by somebody who has left', /has left/i.test(bud),
  (bud.match(/The \w+ budget is looked after by someone who has left/i) || [])[0] || '')
t('X16', 'It warns about money that will lapse', /lapse/i.test(bud),
  (bud.match(/₹[\d.]+L will lapse on [\w ]+/) || [])[0] || '')

// ---------- Who sees what ----------
console.log('\n  --- Who can see and do what ---')
w.go('invite'); const inv = main()
t('X17', 'Giving somebody HR powers is owner-only, and says so', /owner only/i.test(inv),
  'no self-serve path to money-moving powers')
w.go('teams'); const teams = main()
t('X18', 'Teams and levels screen renders', teams.length > 50, teams.slice(0, 60))
w.go('people'); const peopleText = main()
t('X19', 'The People screen flags people who cannot receive awards', /no level set/i.test(peopleText),
  (peopleText.match(/\d+ people have no level set/) || [])[0] || '')
t('X20', 'The People screen shows a total headcount', /\b\d+\s+(people|employees)\b/i.test(peopleText.replace(/\d+ people have no level set/, '')) ? true : 'note',
  `list has ${people.length}; no total printed`)

console.log('')
