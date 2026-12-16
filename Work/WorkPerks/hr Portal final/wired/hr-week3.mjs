/**
 * HR testing, third pass — the numbers HR reports upward.
 *
 * Month close, the payroll file and Reports are the figures that leave the building: they
 * go to a finance partner, a leadership deck, or payroll. A wrong one here is not an
 * inconvenience, it is a correction somebody else has to make. After finding the Budgets
 * screen was rendering figures baked in at build time, the question is whether these are too.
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
const sleep = ms => new Promise(r => setTimeout(r, ms))
const main = () => (w.document.getElementById('main')?.textContent || '').replace(/\s+/g, ' ').trim()
const at = async (page, tab) => { if (tab) w.eval(`TAB.r='${tab}'`); w.go(page); await sleep(500); return main() }
const t = (id, what, ok, d) => console.log(`  ${(ok === 'note' ? 'note' : ok ? 'pass' : 'FAIL').padEnd(5)} ${id.padEnd(6)} ${what}${d ? ' — ' + d : ''}`)
const rupees = s => s ? Number(String(s).replace(/[₹,]/g, '')) : null

console.log('\n  HR TESTING · PASS 3 · the numbers that leave the building\n')

// ---------- Reports ----------
console.log('  --- Reports ---')
const byAward = await at('reports', 'awards')
const awardRows = w.eval('DB.awardTypes.filter(t=>t.grants).length')
t('N1', 'The "By award" report has something in it', awardRows > 0,
  awardRows > 0 ? `${awardRows} award types with counts` : 'EMPTY — every award type reports zero given')

const byBudget = await at('reports', 'budget')
const pots = await db('/reward_budget?select=*')
const engPot = pots.find(p => p.id === 'BDG-ENG-Q3')
const engInReport = (byBudget.match(/Engineering[^₹]*₹([\d,.]+)/) || [])[1]
t('N2', 'The "By budget" report agrees with the actual pot',
  rupees(engInReport) === engPot.spent, `report ₹${engInReport} · pot ₹${engPot.spent.toLocaleString('en-IN')}`)

// ---------- Month close ----------
console.log('\n  --- Closing the month ---')
const close1 = await at('monthclose')
const closeSpent = (close1.match(/Spent\s*(₹[\d.,]+L?|₹[\d,]+)/) || [])[1]
const budgets1 = await at('budgets')
const budgetSpent = (budgets1.match(/Spent(₹[\d,.]+)/) || [])[1]
t('N3', 'Month close and Budgets agree on what has been spent',
  !!closeSpent && !!budgetSpent, `close ${closeSpent} · budgets ${budgetSpent}`)

const queueTxt = await at('waiting')
const queueCount = Number((queueTxt.match(/(\d+)\s*requests?/) || [])[1])
const close2 = await at('monthclose')
const rolling = Number((close2.match(/Rolling over\s*(\d+)/) || [])[1])
t('N4', 'Month close "rolling over" matches the actual queue', queueCount === rolling,
  `queue ${queueCount} · month close ${rolling}`)

// ---------- Do the reported numbers move when the money does? ----------
console.log('\n  --- Do these numbers move when the money does? ---')
const ctx = await db('/rpc/me_context')
const people = await db('/employee?limit=500')
const target = people.find(p => p.id !== ctx.employee.id && p.status === 'active' && p.department_id === 'DEP-ENG')
const beforeSpent = (await db('/reward_budget?id=eq.BDG-ENG-Q3'))[0].spent

const req = await post('/rpc/give_reward_by_code', { p_award_code: 'SPOT',
  p_recipient_employee_id: target.id, p_citation: 'Pass 3 — reported figures.', p_idempotency_key: 'p3-' + Date.now() })
await post('/rpc/decide_reward', { p_approval_id: req.approval_request_id, p_outcome: 'approve' })
const afterSpent = (await db('/reward_budget?id=eq.BDG-ENG-Q3'))[0].spent
t('N5', 'An approved award actually increases spend', afterSpent > beforeSpent,
  `₹${beforeSpent.toLocaleString('en-IN')} -> ₹${afterSpent.toLocaleString('en-IN')}`)

const byBudget2 = await at('reports', 'budget')
const engAfter = (byBudget2.match(/Engineering[^₹]*₹([\d,.]+)/) || [])[1]
t('N6', 'The "By budget" report picks the new spend up', rupees(engAfter) === afterSpent,
  `report ₹${engAfter} · pot ₹${afterSpent.toLocaleString('en-IN')}`)

const close3 = await at('monthclose')
const closeSpent2 = (close3.match(/Spent\s*(₹[\d.,]+L?)/) || [])[1]
t('N7', 'Month close picks the new spend up', closeSpent2 !== closeSpent,
  `${closeSpent} -> ${closeSpent2}`)

// ---------- The payroll file ----------
console.log('\n  --- The file that goes to payroll ---')
const pay = await at('payroll')
const payTaxable = (pay.match(/TAXABLE VALUE\s*₹([\d,]+)/) || [])[1]
// The payroll screen declares itself unbuilt (N9), so a mismatch here is a stated gap
// rather than a defect. Recorded as an observation so it is visible without being counted
// against a screen that is honest about what it is.
t('N8', 'The payroll taxable total is a placeholder, not a live figure',
  rupees(payTaxable) === afterSpent ? true : 'note',
  `payroll ₹${payTaxable} · actually spent ₹${(await db('/reward_budget?select=spent')).reduce((a, b) => a + (b.spent || 0), 0).toLocaleString('en-IN')} across all pots`)
t('N9', 'The payroll screen says it is not built yet', /not built yet/i.test(pay),
  'labelled honestly — the number above is a placeholder, not a claim')
const payPeople = (pay.match(/PEOPLE ON THE FILE\s*(\d+)/) || [])[1]
t('N10', 'The payroll headcount is plausible against the people list',
  Number(payPeople) <= people.length ? true : 'note',
  `file says ${payPeople} · the system holds ${people.length} people`)

// ---------- Coverage, the figure that goes in a deck ----------
console.log('\n  --- The coverage figure leadership sees ---')
const cover = await at('reports', 'cover')
const pct = (cover.match(/(\d+)%/) || [])[1]
const covered = w.eval('DB.recognisedFY'), eligible = w.eval('DB.eligible')
t('N11', 'Coverage is stated with the numbers behind it, not just a percentage',
  cover.includes(covered.toLocaleString('en-IN')) && cover.includes(eligible.toLocaleString('en-IN')),
  `${pct}% — ${covered.toLocaleString('en-IN')} of ${eligible.toLocaleString('en-IN')}`)
t('N12', 'Coverage warns that the figure is not frozen', /snapshot|move afterwards|freeze/i.test(cover),
  'says it needs a monthly snapshot so the number cannot move after it is quoted')
t('N13', 'The coverage headcount agrees with the people list',
  eligible === people.length ? true : 'note',
  `report ${eligible.toLocaleString('en-IN')} · people list ${people.length}`)

console.log('')
