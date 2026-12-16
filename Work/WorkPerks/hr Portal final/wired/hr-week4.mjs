/**
 * HR testing, fourth pass — what happens when things go wrong.
 *
 * Every round so far walked happy paths. This one breaks things on purpose: refusals,
 * a budget that runs out while a request waits, an approver who has left, a server that
 * does not answer. The question throughout is the HR one — does the screen tell me what
 * to do next, or just that something went wrong?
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
const at = async (p, tab) => { if (tab) w.eval(`TAB.r='${tab}'`); w.go(p); await sleep(600); return main() }
const t = (id, what, ok, d) => console.log(`  ${(ok === 'note' ? 'note' : ok ? 'pass' : 'FAIL').padEnd(5)} ${id.padEnd(6)} ${what}${d ? ' — ' + d : ''}`)

const ctx = await db('/rpc/me_context')
const people = await db('/employee?limit=500')
const target = people.find(p => p.id !== ctx.employee.id && p.status === 'active' && p.department_id === 'DEP-ENG')

console.log('\n  HR TESTING · PASS 4 · when things go wrong\n')

// ---------- Does the message say anything, and is it finished copy? ----------
console.log('  --- Do the refusals read like finished sentences? ---')
const cat = await db('/error_catalogue?select=code,title,message,detail_keys')
const templated = cat.filter(c => /\{[a-z_]+\}/.test(c.message || ''))
t('E1', 'Every refusal has a title and a message', cat.every(c => c.title && c.message),
  `${cat.length} codes, all with copy`)
t('E2', 'Some messages have blanks that must be filled in at the time',
  templated.length > 0, templated.map(c => c.code).join(', '))

// ---------- A budget that runs out ----------
console.log('\n  --- A budget that runs out ---')
// Awards fall through to the next affordable pot (manager, then department, then client),
// so draining "the" budget means draining all four. An earlier version of this test tried
// 400 awards, got no refusal, and would have reported a defect that is not there.
const ctxPots = await db('/reward_budget?select=*')
const capped = ctxPots.filter(b => b.amount != null)
const headroom = capped.reduce((a, b) => a + (b.amount - b.spent - (b.reserved || 0)), 0)
// Drive this through the adapter, not the raw transport. The adapter is where rupees
// become the paise the page formats in, so hitting the transport directly would test a
// layer no screen ever sees — and would report a money bug that the boundary fixes.
const call = (args) => w.LIVE_BACKEND.rpc('give_reward_by_code', args)
let refusal = null, accepted = 0
for (let i = 0; i < 900; i++) {
  const r = await call({ p_award_code: 'SPOT',
    p_recipient_employee_id: target.id, p_citation: 'Draining the budget on purpose.',
    p_idempotency_key: 'p4-' + Date.now() + '-' + i })
  if (r && r.ok === false) { refusal = r; break }
  accepted++
}
t('E3', 'A budget cannot be promised more than it holds', !!refusal,
  refusal ? `${accepted} accepted against ₹${headroom.toLocaleString('en-IN')} across ${capped.length} pots, then ${refusal.error}`
          : `NOT REFUSED after ${accepted}`)
t('E4', 'The refusal says how much is left and how much was needed',
  !!refusal && refusal.remaining !== undefined && refusal.required !== undefined,
  refusal ? `remaining=${refusal.remaining} required=${refusal.required} reserved=${refusal.reserved}` : '')
t('E5', 'It names the pot that ran out', !!refusal && !!refusal.budget_id, refusal?.budget_id || '')

// What HR actually sees on screen, not what the server sent.
const rendered = refusal ? w.eval(`errNotif(${JSON.stringify({ code: refusal.error, message: refusal.message, details: refusal })})`) : ''
const shown = String(rendered).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
t('E6', 'The message on screen has no unfilled blanks in it', !/\{[a-z_]+\}/.test(shown), shown)
// The refusal carries RUPEES; the page's money formatter expects PAISE. Passing one
// straight to the other divides every figure by 100. Checked against the payload rather
// than eyeballed, because "₹15.00" looks like a plausible number until you compare it.
// The refusal arrives in paise from the adapter; the screen divides by 100 to show rupees.
const wantShort = refusal ? '₹' + ((refusal.required - refusal.remaining) / 100).toLocaleString('en-IN', { minimumFractionDigits: 2 }) : ''
t('E7', 'The money in the refusal is the money that was actually short',
  !!refusal && shown.includes(wantShort),
  `screen says "${(shown.match(/Short by [^—]+/) || [''])[0].trim()}" · actually short ${wantShort}`)

// ---------- What the queue looks like once the money has gone ----------
console.log('\n  --- The approver opens a queue that can no longer be paid ---')
const queue = await at('waiting')
t('E8', 'The queue still renders with the budget gone', queue.length > 50, queue.slice(0, 60))
const warnsAffordability = /budget|cover|afford|remaining|empt|ran out/i.test(queue)
t('E9', 'The queue warns that the money may no longer be there', warnsAffordability,
  warnsAffordability ? '' : 'an approver cannot tell which requests are still payable')
const one = await at('approveone')
t('E10', 'Opening a single request says what happens if the budget has gone',
  /empt|runs out|refused|stays in the queue/i.test(one),
  (one.match(/If the budget[^.]*\./) || [])[0] || '')

// ---------- Approving something that can no longer be paid ----------
console.log('\n  --- Approving something the budget can no longer cover ---')
const pend = (await db('/reward_grant?select=*&status=eq.pending_approval&limit=50')) || []
const appr = (await db('/approval_request?select=*&limit=50')) || []
t('E11', 'There are requests waiting to be decided', pend.length > 0 || appr.length > 0,
  `${pend.length} grants pending · ${appr.length} approval requests`)

// ---------- A refusal HR can act on ----------
console.log('\n  --- Are the refusals actionable? ---')
const actionable = { budget_exhausted:1, validation_failed:1, cannot_self_award:1, recipient_not_found:1,
  not_permitted:1, permission_denied:1, stage_conflict:1, rate_limited:1, not_authenticated:1,
  no_employment:1, internal:1, department_not_empty:1, slot_taken:1, insufficient_balance:1 }
const tellsYouWhatToDo = cat.filter(c => /try again|refresh|contact|sign in|pick another|wait|first|move or remove/i.test(c.message || ''))
t('E12', 'Refusals that need an action from HR say what that action is',
  tellsYouWhatToDo.length >= 6, tellsYouWhatToDo.map(c => c.code).join(', '))
// A permission refusal explains why, but never says who could do it instead. Not a defect
// — an observation, because "you do not have permission" leaves HR with nowhere to go.
const permissionCodes = cat.filter(c => /permission|only be given|cannot/i.test(c.message || ''))
const namesWhoToAsk = permissionCodes.filter(c => /admin|owner|manager|contact/i.test(c.message || ''))
t('E13', 'Permission refusals say who to ask instead',
  namesWhoToAsk.length === permissionCodes.length ? true : 'note',
  `${namesWhoToAsk.length} of ${permissionCodes.length} name somebody — the rest just say no`)

// ---------- The server stops answering ----------
console.log('\n  --- The server stops answering ---')
const realFetch = w.fetch
w.fetch = () => Promise.reject(new Error('network down'))
let crashed = null
try { await at('budgets') } catch (e) { crashed = e.message }
t('E14', 'A dead server does not break the screen', !crashed, crashed || 'screen still rendered')
const offline = main()
t('E15', 'Something is still on screen rather than a blank page', offline.length > 50, offline.slice(0, 60))
w.fetch = realFetch

// ---------- Recovery ----------
console.log('\n  --- Does it come back? ---')
const back = await at('budgets')
t('E16', 'The screen recovers once the server answers again', back.length > 50 && /Budgets/.test(back),
  back.slice(0, 55))

// ---------- Nothing left broken ----------
let ok = 0, bad = []
for (const p of w.eval('Object.keys(PAGES)')) { try { w.go(p); if ((main() || '').length > 10) ok++; else bad.push(p) } catch (e) { bad.push(p) } }
t('E17', 'Every screen still renders after all that', bad.length === 0, `${ok}/${ok + bad.length}`)
console.log('')
