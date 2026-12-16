/** Verifies: nobody who has left receives anything of value. A thank-you still works. */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN='http://localhost:5180'
const html=await (await fetch(ORIGIN+'/')).text()
const w=new JSDOM(html,{url:ORIGIN+'/',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
  beforeParse(x){x.fetch=(p,i)=>fetch(String(p).startsWith('http')?p:ORIGIN+'/'+String(p).replace(/^\//,''),i);x.Response=Response;x.Headers=Headers}}).window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},1200)).catch(no):setTimeout(tick,200);tick()})
const db=(p,o)=>w.fetch('/db/rest/v1'+p,o).then(r=>r.json())
const post=(p,b)=>db(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})
const t=(id,what,ok,d)=>console.log(`  ${(ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(5)} ${what}${d?' — '+d:''}`)

const LEAVER='EMP-LEFT'+Date.now().toString().slice(-4)
await post('/employee',{id:LEAVER,hrms_employee_id:'ACME-L'+Date.now().toString().slice(-5),name:'Priya Nair',status:'exited'})
const me=(await db('/rpc/me_context')).employee
// Must not be the signed-in user, or this tests cannot_self_award instead.
const ACTIVE=(await db('/employee?select=id,name&status=eq.active')).find(p=>p.id!==me.id)

console.log('\n  D-6 · nobody who has left receives anything of value\n')
const money=await post('/rpc/give_reward_by_code',{p_award_code:'SPOT',p_recipient_employee_id:LEAVER,p_citation:'Great work.',p_idempotency_key:'lv-1'})
t('L1','A money award to a leaver is refused',money.error==='recipient_has_left',money.error+' — '+(money.message||''))
const points=await post('/rpc/give_reward_by_code',{p_award_code:'STAR',p_recipient_employee_id:LEAVER,p_citation:'Great work.',p_idempotency_key:'lv-2'})
t('L2','A points award to a leaver is refused',points.error==='recipient_has_left','points count as value, not sentiment')
const thanks=await post('/rpc/give_reward_by_code',{p_award_code:'KUDOS',p_recipient_employee_id:LEAVER,p_citation:'Thank you for everything.',p_idempotency_key:'lv-3'})
t('L3','A thank-you on their last day still works',thanks.ok===true&&thanks.amount===null,'costs nothing, funds nothing')
const ok=await post('/rpc/give_reward_by_code',{p_award_code:'SPOT',p_recipient_employee_id:ACTIVE.id,p_citation:'Shipped early.',p_idempotency_key:'lv-4'})
t('L4','Somebody still employed is unaffected',ok.ok===true,
  ok.ok ? 'status='+ok.status+' to '+ACTIVE.name : 'refused: '+ok.error)
console.log()
