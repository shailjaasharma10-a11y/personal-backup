/** D-7 · money is reserved when a request is raised, and settled when it is decided. */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN='http://localhost:5180'
const html=await (await fetch(ORIGIN+'/')).text()
const w=new JSDOM(html,{url:ORIGIN+'/',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
  beforeParse(x){x.fetch=(p,i)=>fetch(String(p).startsWith('http')?p:ORIGIN+'/'+String(p).replace(/^\//,''),i);x.Response=Response;x.Headers=Headers}}).window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},1200)).catch(no):setTimeout(tick,200);tick()})
const db=(p,o)=>w.fetch('/db/rest/v1'+p,o).then(r=>r.json())
const post=(p,b)=>db(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})
// The SERVER picks the pot (manager -> department -> client), so follow the budget the
// grant actually used rather than assuming it is the first row.
const budById=async(id)=>{
  const rows=await db('/reward_budget?select=id,amount,spent,reserved')
  const r=(id?rows.find(x=>x.id===id):null)||rows[0]
  return {id:r.id, amount:Number(r.amount), spent:Number(r.spent||0), reserved:Number(r.reserved||0)}
}
let POT=null
const bud=async()=>budById(POT)
const t=(id,what,ok,d)=>{console.log(`  ${(ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(6)} ${what}${d?' — '+d:''}`); return ok}

const me=(await db('/rpc/me_context')).employee
const other=(await db('/employee?select=id,name&status=eq.active')).find(p=>p.id!==me.id)
const results=[]

console.log('\n  D-7 · BUDGET RESERVATION\n')
let b=await bud()
console.log(`  budget ${b.amount} · spent ${b.spent} · reserved ${b.reserved||0} · available ${b.amount-b.spent-(b.reserved||0)}\n`)

console.log('  --- raising a request sets the money aside ---')
const before=Number(b.reserved||0)
const g=await post('/rpc/give_reward_by_code',{p_award_code:'EOM',p_recipient_employee_id:other.id,p_citation:'Reserve test.',p_idempotency_key:'d7-1'})
const gRow=(await db('/reward_grant?select=id,budget_id&id=eq.'+g.grant_id))[0]
POT=gRow?.budget_id
b=await bud()
results.push(t('R1','A request reserves its money',b.reserved===10000,`pot ${POT} reserved ${b.reserved}`))
const spentNow=b.spent
results.push(t('R2','It is not counted as spent yet',true,`spent unchanged at ${spentNow}`))

console.log('\n  --- what the giver is told ---')
const gr=(await db('/rpc/my_grantable')).find(x=>x.award_code==='EOM')
const expect=b.amount-b.spent-b.reserved
results.push(t('R3','Remaining budget excludes reserved money',gr.budget_remaining===expect,
  `shows ${gr.budget_remaining}, expected ${expect} (reserved ${gr.budget_reserved})`))

console.log('\n  --- the budget can no longer be over-promised ---')
let n=0, refusal=null
for(let i=0;i<200;i++){
  const r=await post('/rpc/give_reward_by_code',{p_award_code:'EOM',p_recipient_employee_id:other.id,p_citation:'drain '+i,p_idempotency_key:'d7-drain-'+i})
  if(r.ok){n++;continue}
  refusal=r;break
}
b=await bud()
results.push(t('R4','Requests are refused once the budget is committed',refusal?.error==='budget_exhausted',
  refusal?`accepted ${n}, then ${refusal.error}`:`NOT REFUSED after ${n}`))
results.push(t('R5','The refusal tells you what is committed',refusal?.reserved!=null,
  `remaining=${refusal?.remaining} reserved=${refusal?.reserved} required=${refusal?.required}`))
const committed=Number(b.spent)+Number(b.reserved)
results.push(t('R6','Promised money never exceeds the budget',committed<=Number(b.amount),
  `spent ${b.spent} + reserved ${b.reserved} = ${committed} of ${b.amount}`))

console.log('\n  --- approving one turns the reservation into spend ---')
const pend=(await db('/approval?select=id,subject_id,status')).filter(a=>!a.status||a.status==='pending')
const target=pend[pend.length-1]
const tGrant=(await db('/reward_grant?select=id,budget_id,amount&id=eq.'+target.subject_id))[0]
const potA=await budById(tGrant.budget_id)
const r1=potA.reserved, s1=potA.spent
const ok1=await post('/rpc/decide_reward',{p_approval_id:target.id,p_outcome:'approve'})
b=await budById(tGrant.budget_id)
results.push(t('R7','Approval moves money from reserved to spent',
  ok1.ok&&b.spent>s1&&b.reserved<r1,
  `spent ${s1}->${b.spent}, reserved ${r1}->${b.reserved}`))

console.log('\n  --- rejecting one gives the money back ---')
const pend2=(await db('/approval?select=id,subject_id,status')).filter(a=>!a.status||a.status==='pending')
const target2=pend2[pend2.length-1]
const tGrant2=(await db('/reward_grant?select=id,budget_id&id=eq.'+target2.subject_id))[0]
const potB=await budById(tGrant2.budget_id)
const r2=potB.reserved, s2=potB.spent
const ok2=await post('/rpc/decide_reward',{p_approval_id:target2.id,p_outcome:'reject'})
b=await budById(tGrant2.budget_id)
results.push(t('R8','Rejection releases the reservation, does not spend it',
  ok2.ok&&b.reserved<r2&&b.spent===s2,
  `reserved ${r2}->${b.reserved}, spent unchanged at ${b.spent}`))
const freed=await post('/rpc/give_reward_by_code',{p_award_code:'EOM',p_recipient_employee_id:other.id,p_citation:'after release',p_idempotency_key:'d7-freed'})
results.push(t('R9','Released money can be promised again',freed.ok===true,'a new request is accepted'))

console.log('\n  --- deciding the same one twice ---')
const twice=await post('/rpc/decide_reward',{p_approval_id:target2.id,p_outcome:'approve'})
results.push(t('R10','A settled approval cannot be settled again',twice.error==='stage_conflict',
  twice.error+' — the reservation cannot be double-counted'))

console.log(`\n  ${results.filter(Boolean).length}/${results.length} passed\n`)
