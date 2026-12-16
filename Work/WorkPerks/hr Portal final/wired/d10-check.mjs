/**
 * D-10 · Reports and Closing the month must move when the money moves.
 * D-11 · The "By award" report must show awards that have actually been given.
 */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN='http://localhost:5180'
const html=await (await fetch(ORIGIN+'/')).text()
const w=new JSDOM(html,{url:ORIGIN+'/',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
  beforeParse(x){x.fetch=(p,i)=>fetch(String(p).startsWith('http')?p:ORIGIN+'/'+String(p).replace(/^\//,''),i);x.Response=Response;x.Headers=Headers}}).window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},1500)).catch(no):setTimeout(tick,200);tick()})
const db=(p,o)=>w.fetch('/db/rest/v1'+p,o).then(r=>r.json())
const post=(p,b)=>db(p,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)})
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const main=()=>(w.document.getElementById('main')?.textContent||'').replace(/\s+/g,' ').trim()
const at=async(page,tab)=>{ if(tab) w.eval(`TAB.r='${tab}'`); w.go(page); await sleep(700); return main() }
const t=(id,what,ok,d)=>console.log(`  ${(ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(5)} ${what}${d?' — ':''}${d||''}`)
const rupees=s=>s?Number(String(s).replace(/[₹,]/g,'')):null

console.log('\n  D-10 / D-11 · the numbers that leave the building\n')

// --- the By award report ---
const aw=await at('reports','awards')
const counts=w.eval('DB.awardTypes.map(t=>t.code+"="+t.grants).join(" ")')
t('G1','The "By award" report is not empty', w.eval('DB.awardTypes.filter(t=>t.grants).length')>0, counts)
const grants=await db('/reward_grant?select=*&limit=1000')
const real={}; for(const g of grants) real[g.award_type_id]=(real[g.award_type_id]||0)+1
const pageCounts=w.eval('JSON.stringify(DB.awardTypes.map(t=>[t.id,t.grants]))')
const agree=JSON.parse(pageCounts).every(([id,n])=>n===(real[id]||0))
t('G2','Its counts match the actual awards given', agree, `${grants.length} grants in total`)
t('G3','The report puts those counts on screen', /Spot award/.test(aw)&&/\d/.test(aw), aw.slice(60,150))

// --- baselines before anything moves ---
const engBefore=(await db('/reward_budget?id=eq.BDG-ENG-Q3'))[0].spent
const repBefore=(await at('reports','budget')).match(/Engineering[^₹]*₹([\d,.]+)/)?.[1]
const closeBefore=(await at('monthclose')).match(/Spent\s*(₹[\d.,]+L?)/)?.[1]
const askedBefore=Number((await at('monthclose')).match(/Asked for\s*(\d+)/)?.[1])
console.log(`\n  baseline · pot ₹${engBefore.toLocaleString('en-IN')} · report ₹${repBefore} · month close ${closeBefore} · asked for ${askedBefore}\n`)

// --- move the money ---
const ctx=await db('/rpc/me_context'); const ppl=await db('/employee?limit=500')
const target=ppl.find(p=>p.id!==ctx.employee.id&&p.status==='active'&&p.department_id==='DEP-ENG')
const req=await post('/rpc/give_reward_by_code',{p_award_code:'SPOT',p_recipient_employee_id:target.id,p_citation:'D-10 verification.',p_idempotency_key:'d10-'+Date.now()})
await post('/rpc/decide_reward',{p_approval_id:req.approval_request_id,p_outcome:'approve'})
const engAfter=(await db('/reward_budget?id=eq.BDG-ENG-Q3'))[0].spent
t('G4','An approved award increases spend', engAfter>engBefore, `₹${engBefore.toLocaleString('en-IN')} -> ₹${engAfter.toLocaleString('en-IN')}`)

// --- do the reported figures follow? ---
const repAfter=(await at('reports','budget')).match(/Engineering[^₹]*₹([\d,.]+)/)?.[1]
t('G5','Reports → By budget follows the money', rupees(repAfter)===engAfter, `₹${repBefore} -> ₹${repAfter} · pot ₹${engAfter.toLocaleString('en-IN')}`)
const closeTxt=await at('monthclose')
const closeAfter=closeTxt.match(/Spent\s*(₹[\d.,]+L?)/)?.[1]
t('G6','Closing the month follows the money', closeAfter!==closeBefore, `${closeBefore} -> ${closeAfter}`)
const askedAfter=Number(closeTxt.match(/Asked for\s*(\d+)/)?.[1])
t('G7','Month close counts the new request too', askedAfter>askedBefore, `asked for ${askedBefore} -> ${askedAfter}`)
const awAfter=await at('reports','awards')
t('G8','The By award count goes up as well', w.eval("DB.awardTypes.find(t=>t.code==='SPOT').grants")===(real['AWD-SPOT']||0)+1,
  `SPOT ${real['AWD-SPOT']} -> ${w.eval("DB.awardTypes.find(t=>t.code==='SPOT').grants")}`)

// --- and the screen the earlier fix already covered still works ---
const bud=await at('budgets')
t('G9','Budgets still agrees with the pot', rupees(bud.match(/Engineering[^₹]*(₹[\d,.]+)/)?.[1])===(await db('/reward_budget?id=eq.BDG-ENG-Q3'))[0].amount-engAfter,
  bud.match(/Engineering[^₹]*(₹[\d,.]+)/)?.[1])

// --- nothing else broken by refreshing the grant list ---
let ok=0,bad=[]
for(const p of w.eval('Object.keys(PAGES)')){ try{ w.go(p); if((main()||'').length>10) ok++; else bad.push(p) }catch(e){ bad.push(p+':'+e.message) } }
t('G10','Every screen still renders', bad.length===0, `${ok}/${ok+bad.length}${bad.length?' broken: '+bad.join(','):''}`)
const hist=await at('history')
t('G11','History still lists changes', hist.length>50, hist.slice(0,55))
const certs=await at('certs')
t('G12','Certificates still render', certs.length>50, certs.slice(0,45))
console.log('')
