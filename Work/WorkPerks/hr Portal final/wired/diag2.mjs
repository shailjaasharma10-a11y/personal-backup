import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN='http://localhost:5180'
const html=await (await fetch(ORIGIN+'/')).text()
const w=new JSDOM(html,{url:ORIGIN+'/',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
  beforeParse(x){x.fetch=(p,i)=>fetch(String(p).startsWith('http')?p:ORIGIN+'/'+String(p).replace(/^\//,''),i);x.Response=Response;x.Headers=Headers}}).window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},1200)).catch(no):setTimeout(tick,200);tick()})
const db=(p,o)=>w.fetch('/db/rest/v1'+p,o).then(r=>r.json())
const post=(p,b)=>db(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})

console.log('\n  WHY THE BUDGET NEVER DRAINED\n')
const g = await db('/rpc/my_grantable')
for (const x of g) console.log(`    ${x.award_code.padEnd(6)} kind=${String(x.value_kind).padEnd(9)} amount=${String(x.value_amount).padEnd(7)} requires_approval=${x.requires_approval}`)

const bud = (await db('/reward_budget?select=id,amount,spent'))[0]
console.log(`\n    budget: ${bud.amount} total, ${bud.spent} spent, ${bud.amount - bud.spent} available`)

const grants = await db('/reward_grant?select=status,amount')
const pending = grants.filter(x => x.status === 'pending_approval')
const committed = pending.reduce((s, x) => s + Number(x.amount || 0), 0)
console.log(`\n    grants awaiting approval: ${pending.length}`)
console.log(`    money committed but not yet debited: ${committed}`)
console.log(`    available if every one of them were approved: ${bud.amount - bud.spent - committed}`)
console.log(committed > (bud.amount - bud.spent)
  ? `\n    >>> ALREADY OVER-COMMITTED by ${committed - (bud.amount - bud.spent)} rupees.`
  : `\n    within budget for now, but nothing stops it going over.`)

// Prove there is no reservation: keep requesting past the point where approvals would bust it.
let n = 0
for (let i = 0; i < 150; i++) {
  const r = await post('/rpc/give_reward_by_code', { p_award_code:'EOM', p_recipient_employee_id:'EMP-4410', p_citation:'commit '+i, p_idempotency_key:'ovc-'+i })
  if (!r.ok) break
  n++
}
const g2 = await db('/reward_grant?select=status,amount')
const p2 = g2.filter(x=>x.status==='pending_approval').reduce((s,x)=>s+Number(x.amount||0),0)
const b2 = (await db('/reward_budget?select=amount,spent'))[0]
console.log(`\n    after ${n} more requests, all accepted:`)
console.log(`      committed in pending approvals: ${p2}`)
console.log(`      budget available:               ${b2.amount - b2.spent}`)
console.log(p2 > (b2.amount - b2.spent)
  ? `      >>> pending approvals now exceed the budget by ${p2 - (b2.amount - b2.spent)} rupees\n`
  : `      still within budget\n`)
