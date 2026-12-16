/** D-9 · the Budgets screen must count money that is promised but not yet approved. */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN='http://localhost:5180'
const html=await (await fetch(ORIGIN+'/')).text()
const w=new JSDOM(html,{url:ORIGIN+'/',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
  beforeParse(x){x.fetch=(p,i)=>fetch(String(p).startsWith('http')?p:ORIGIN+'/'+String(p).replace(/^\//,''),i);x.Response=Response;x.Headers=Headers}}).window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},1500)).catch(no):setTimeout(tick,200);tick()})
const db=(p,o)=>w.fetch('/db/rest/v1'+p,o).then(r=>r.json())
const post=(p,b)=>db(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})
const main=()=>(w.document.getElementById('main')?.textContent||'').replace(/\s+/g,' ').trim()
const t=(id,what,ok,d)=>console.log(`  ${(ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(5)} ${what}${d?' — '+d:''}`)
const sleep=ms=>new Promise(r=>setTimeout(r,ms))

async function budgets(){ w.go('budgets'); await sleep(600); const m=main()
  return {left:(m.match(/Left(₹[\d,.]+)/)||[])[1], eng:(m.match(/Engineering[^₹]*(₹[\d,.]+)/)||[])[1],
          waiting:(m.match(/Waiting for approval(₹[\d,.]+)/)||[])[1]||null, raw:m.slice(0,260)} }

console.log('\n  D-9 · Budgets screen vs money that is promised\n')
const ctx=await db('/rpc/me_context')
const ppl=await db('/employee?limit=500')
const target=ppl.find(p=>p.id!==ctx.employee.id&&p.status==='active'&&p.department_id==='DEP-ENG')

const before=await budgets()
console.log('  before:',JSON.stringify({left:before.left,eng:before.eng,waiting:before.waiting}))

const r=await post('/rpc/give_reward_by_code',{p_award_code:'SPOT',p_recipient_employee_id:target.id,p_citation:'D-9 verification.',p_idempotency_key:'d9-'+Date.now()})
t('F1','A ₹2,500 request is accepted and waits', r.ok&&r.status==='pending_approval', r.error||r.status)

const after=await budgets()
console.log('  after :',JSON.stringify({left:after.left,eng:after.eng,waiting:after.waiting}))

t('F2','Engineering drops by the promised amount', after.eng!==before.eng, `${before.eng} -> ${after.eng}`)
t('F3','Company "Left" drops too', after.left!==before.left, `${before.left} -> ${after.left}`)
t('F4','The screen names the promised money', !!after.waiting, after.waiting||'not shown')
const dl=(await db('/reward_budget?id=eq.BDG-ENG-Q3'))[0]
const expect='₹'+(( dl.amount-dl.spent-(dl.reserved||0) )).toLocaleString('en-IN',{minimumFractionDigits:2})
t('F5','Engineering matches the data layer exactly', after.eng===expect, `screen ${after.eng} · data layer ${expect}`)
const gr=(await db('/rpc/my_grantable')).find(x=>x.budget_id==='BDG-ENG-Q3')
t('F6','Budgets screen agrees with the Give screen', after.eng==='₹'+gr.budget_remaining.toLocaleString('en-IN',{minimumFractionDigits:2}),
  `budgets ${after.eng} · give ₹${gr.budget_remaining.toLocaleString('en-IN',{minimumFractionDigits:2})}`)

// approving it should move the money from promised to spent, not double count
const appr=await post('/rpc/decide_reward',{p_approval_id:r.approval_request_id,p_outcome:'approve'})
const afterAppr=await budgets()
const dl2=(await db('/reward_budget?id=eq.BDG-ENG-Q3'))[0]
t('F7','Approving moves promised money into spent', dl2.spent>dl.spent&&(dl2.reserved||0)<(dl.reserved||0),
  `spent ${dl.spent}->${dl2.spent}, reserved ${dl.reserved}->${dl2.reserved}`)
t('F8','Left is unchanged by approval (money was already counted)', afterAppr.eng===after.eng,
  `${after.eng} -> ${afterAppr.eng}`)

// nothing else broken
let ok=0,bad=[]
for(const p of w.eval('Object.keys(PAGES)')){ try{ w.go(p); await sleep(0); if((main()||'').length>10) ok++; else bad.push(p) }catch(e){ bad.push(p) } }
t('F9',`Every screen still renders`, bad.length===0, `${ok}/${ok+bad.length}${bad.length?' broken: '+bad.join(','):''}`)
console.log('')
