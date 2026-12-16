/**
 * SCENARIO 2 — approvals, budgets and two people acting at once.
 *
 * The failure modes that strand real money: a request nobody can sign, a budget that drains
 * while something waits, and two approvers clicking at the same moment.
 *
 * Local build only. Nothing touches the hosted deployment or Supabase.
 */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN = 'http://localhost:5180'
const html = await (await fetch(ORIGIN + '/')).text()
const dom = new JSDOM(html, { url: ORIGIN + '/', runScripts: 'dangerously', resources: 'usable', pretendToBeVisual: true,
  beforeParse(w) { w.fetch = (p,i)=>fetch(String(p).startsWith('http')?p:ORIGIN+'/'+String(p).replace(/^\//,''),i); w.Response=Response; w.Headers=Headers } })
const w = dom.window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},1200)).catch(no):setTimeout(tick,200);tick()})

const db = (p,o)=>w.fetch('/db/rest/v1'+p,o).then(r=>r.json())
const post = (p,b)=>db(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})
const as = (id)=>db('/auth/as',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({employee_id:id})})

const out=[]; const t=(id,what,ok,detail)=>{out.push({id,what,ok,detail});console.log(`  ${(ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(6)} ${what}${detail?' — '+detail:''}`)}
const note=(id,what,detail)=>{out.push({id,what,ok:true,detail,isNote:true});console.log(`  note  ${id.padEnd(6)} ${what}${detail?' — '+detail:''}`)}

console.log('\n  SCENARIO 2 · APPROVALS, BUDGETS, TWO PEOPLE AT ONCE\n')

const people = await db('/employee?select=id,name,status&status=eq.active')
const me = (await db('/rpc/me_context')).employee
const other = people.find(p => p.id !== me.id)

console.log('  --- a money award that needs a signature ---')
const budBefore = (await db('/reward_budget?select=id,amount,spent'))[0]
const g1 = await post('/rpc/give_reward_by_code', {
  p_award_code: 'SPOT', p_recipient_employee_id: other.id,
  p_citation: 'Rebuilt the deploy process and halved release time.', p_idempotency_key: 'ap-1',
})
t('S2-1', 'A money award routes to approval rather than issuing', g1.status === 'pending_approval',
  'status=' + g1.status + (g1.approval_request_id ? ' approval=' + g1.approval_request_id : ''))

const budAfter = (await db('/reward_budget?select=id,amount,spent'))[0]
t('S2-2', 'The budget is NOT debited while it waits', budAfter.spent === budBefore.spent,
  `spent ${budBefore.spent} -> ${budAfter.spent} (money moves on approval, not on request)`)

console.log('\n  --- a thank-you needs nobody ---')
const g2 = await post('/rpc/give_reward_by_code', {
  p_award_code: 'KUDOS', p_recipient_employee_id: other.id, p_citation: 'Steady hand all quarter.', p_idempotency_key: 'ap-2',
})
t('S2-3', 'A symbolic award issues immediately, no signature', g2.status === 'issued' && g2.amount === null,
  'status=' + g2.status + ' amount=' + g2.amount)

console.log('\n  --- two people decide the same thing at once ---')
// The access queue is the decision chain the build actually implements end to end.
const joiner = 'EMP-RACE' + Date.now().toString().slice(-4)
await post('/employee', { id: joiner, hrms_employee_id: 'ACME-R' + Date.now().toString().slice(-5), name: 'Race Condition', status: 'active' })
await as(joiner)
await post('/rpc/request_access', { p_role: 'manager', p_reason: 'Joined this week.' })
await as(me.id)
const pending = await db('/rpc/my_access_requests')
const req = pending.find(r => r.employee_id === joiner)
t('S2-4', 'The request reaches an approver queue', !!req, req ? req.id : 'not queued')

const first = await post('/rpc/decide_access', { p_request_id: req.id, p_outcome: 'allow', p_role: 'manager' })
const second = await post('/rpc/decide_access', { p_request_id: req.id, p_outcome: 'refuse' })
t('S2-5', 'The first decision wins', first.ok === true, 'status=' + first.status)
t('S2-6', 'The second approver is told, not silently overruled', second.error === 'stage_conflict',
  second.error + (second.current_stage ? ' current_stage=' + second.current_stage : ''))

console.log('\n  --- who is allowed to decide ---')
await as(joiner)
const notMine = await post('/rpc/decide_access', { p_request_id: req.id, p_outcome: 'allow' })
t('S2-7', 'Somebody without the permission cannot decide', notMine.error === 'permission_denied',
  notMine.error + ' permission=' + notMine.permission)
await as(me.id)

console.log('\n  --- draining the budget ---')
const bud = (await db('/reward_budget?select=id,amount,spent'))[0]
const headroom = Number(bud.amount) - Number(bud.spent)
note('S2-8', 'Budget headroom before the drain', `${headroom} rupees of ${bud.amount}`)
// An award falls through to the next affordable pot — manager, then department, then
// client — so draining "the" budget means draining every capped pot. 60 EOM awards is
// ₹6,00,000 against roughly ₹15,00,000 of headroom, which is why this test used to report
// "NOT REFUSED" and look like a defect. It was the test that was short, not the check.
const allPots = await db('/reward_budget?select=*')
const cappedPots = allPots.filter(b => b.amount != null)
const totalHeadroom = cappedPots.reduce((a, b) => a + (b.amount - b.spent - (b.reserved || 0)), 0)
const enough = Math.ceil(totalHeadroom / 10000) + 20
let issued = 0, refusal = null
for (let i = 0; i < enough; i++) {
  const r = await post('/rpc/give_reward_by_code', {
    p_award_code: 'EOM', p_recipient_employee_id: other.id,
    p_citation: 'Drain test ' + i, p_idempotency_key: 'drain-' + i,
  })
  if (r.ok) { issued++; continue }
  refusal = r; break
}
t('S2-9', 'A budget cannot be overspent', !!refusal && refusal.error === 'budget_exhausted',
  refusal ? `refused after ${issued} awards, against ₹${totalHeadroom.toLocaleString('en-IN')} across ${cappedPots.length} pots: ${refusal.error}`
          : `NOT REFUSED after ${issued} awards`)
if (refusal?.error === 'budget_exhausted') {
  t('S2-10', 'The refusal says how short you are', refusal.remaining != null && refusal.required != null,
    `remaining=${refusal.remaining} required=${refusal.required}`)
}
const bud2 = (await db('/reward_budget?select=amount,spent'))[0]
t('S2-11', 'Spend never exceeds the budget', Number(bud2.spent) <= Number(bud2.amount),
  `spent ${bud2.spent} of ${bud2.amount}`)

const real = out.filter(x=>!x.isNote)
console.log(`\n  ${real.filter(x=>x.ok).length}/${real.length} passed\n`)
