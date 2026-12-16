/**
 * D-1 · a person you add can be recognised.
 *
 * The bug: Add-a-person pushed onto the page's own array while awards were checked against
 * the data layer, so a new joiner was visibly in the People list and invisible to
 * give_reward. Both now read one list.
 */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN='http://localhost:5180'
const html=await (await fetch(ORIGIN+'/')).text()
const w=new JSDOM(html,{url:ORIGIN+'/',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
  beforeParse(x){x.fetch=(p,i)=>fetch(String(p).startsWith('http')?p:ORIGIN+'/'+String(p).replace(/^\//,''),i);x.Response=Response;x.Headers=Headers}}).window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},1500)).catch(no):setTimeout(tick,200);tick()})
const db=(p,o)=>w.fetch('/db/rest/v1'+p,o).then(r=>r.json())
const rpc=(fn,a)=>w.LIVE_BACKEND.rpc(fn,a)
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const main=()=>(w.document.getElementById('main')?.textContent||'').replace(/\s+/g,' ').trim()
const t=(id,what,ok,d)=>console.log(`  ${(ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(5)} ${what}${d?' — '+d:''}`)

console.log('\n  D-1 · add a person, then recognise them\n')

// The two lists must be the same list before we start.
const pageCount=w.eval('DB.employees.length')
const dlCount=(await db('/employee?select=id&limit=1000')).length
t('P1','The People list and the award check are the same list', pageCount===dlCount,
  `people screen ${pageCount} · award check ${dlCount}`)

// --- add somebody ---
const HRMS='ACME-D1'+Date.now().toString().slice(-5)
w.go('newperson')
w.newPersonSet('name','Priya Deshmukh'); w.newPersonSet('email','priya.d@acme.com'); w.newPersonSet('hrms',HRMS)
await w.newPersonCreate()
await sleep(300)
const made=w.eval('NEWP.created[NEWP.created.length-1]')
t('P2','The joiner is created', !!made&&made.name==='Priya Deshmukh', `${made?.id} / ${made?.hrms_employee_id}`)
t('P3','Internal id and HR system id stay separate', made.id!==made.hrms_employee_id, `${made.id} vs ${made.hrms_employee_id}`)

// --- are they in BOTH places now? ---
const inPage=w.eval(`DB.employees.some(e=>e.id==='${made.id}')`)
const inData=(await db(`/employee?id=eq.${made.id}`)).length>0
t('P4','They are in the People list', inPage)
t('P5','They are in the list awards are checked against', inData)
w.go('people'); await sleep(300)
t('P6','They appear on the People screen', main().includes('Priya'), '')

// --- THE bug: recognise them ---
const award=await rpc('give_reward_by_code',{p_award_code:'KUDOS',p_recipient_employee_id:made.id,
  p_citation:'Welcome to the team.',p_idempotency_key:'d1-'+Date.now()})
t('P7','A new joiner can be recognised', award.ok===true, award.error||`status=${award.status}`)

const money=await rpc('give_reward_by_code',{p_award_code:'SPOT',p_recipient_employee_id:made.id,
  p_citation:'A strong first week.',p_idempotency_key:'d1m-'+Date.now()})
t('P8','A money award to a new joiner works too', money.ok===true, money.error||`status=${money.status}`)

// --- the checks D-1 was blocking ---
console.log('\n  --- the three checks this bug was blocking ---')
const noReason=await rpc('give_reward_by_code',{p_award_code:'SPOT',p_recipient_employee_id:made.id,
  p_citation:'',p_idempotency_key:'d1r-'+Date.now()})
t('D3','An award with no reason is refused', noReason.error==='validation_failed',
  `${noReason.error} missing=${JSON.stringify(noReason.missing)}`)

const potBefore=(await db('/reward_budget?select=*')).reduce((a,b)=>a+(b.spent||0)+(b.reserved||0),0)
const thanks=await rpc('give_reward_by_code',{p_award_code:'KUDOS',p_recipient_employee_id:made.id,
  p_citation:'A thank-you, which should cost nothing.',p_idempotency_key:'d1t-'+Date.now()})
const potAfter=(await db('/reward_budget?select=*')).reduce((a,b)=>a+(b.spent||0)+(b.reserved||0),0)
t('D4','A thank-you moves no money', thanks.ok&&potAfter===potBefore, `committed ${potBefore} -> ${potAfter}`)

const key='d1-idem-'+Date.now()
const first=await rpc('give_reward_by_code',{p_award_code:'KUDOS',p_recipient_employee_id:made.id,
  p_citation:'Clicked twice by accident.',p_idempotency_key:key})
const second=await rpc('give_reward_by_code',{p_award_code:'KUDOS',p_recipient_employee_id:made.id,
  p_citation:'Clicked twice by accident.',p_idempotency_key:key})
// A replay answers with the stored row — `id`, plus replayed:true — where the first call
// answers `grant_id`. Same grant either way; a caller has to know to look in both places.
const secondId = second.grant_id || second.id
const rows = (await db('/reward_grant?select=id,idempotency_key&limit=1000')).filter(g => g.idempotency_key === key)
t('D5','Clicking Give twice does not award twice', first.grant_id===secondId && rows.length===1,
  `${first.grant_id} vs ${secondId} · ${rows.length} grant row with that key`)
t('D6','The replay says it is a replay', second.replayed===true, `replayed=${second.replayed}`)

// --- the duplicate guard still works ---
console.log('\n  --- adding the same person again ---')
w.go('newperson')
w.newPersonSet('name','Someone Else'); w.newPersonSet('email','else@acme.com'); w.newPersonSet('hrms',HRMS)
await w.newPersonCreate(); await sleep(300)
const err=(w.document.getElementById('newperr')?.textContent||'').replace(/\s+/g,' ').trim()
t('P9','A duplicate HR system id is refused', /already has that HR system id/i.test(err), err.slice(0,90))
t('P10','And it says which field clashed', /HR system id/.test(err), '')

// --- empty form still refused ---
w.go('newperson')
w.newPersonSet('name',''); w.newPersonSet('email',''); w.newPersonSet('hrms','')
await w.newPersonCreate(); await sleep(200)
const err2=(w.document.getElementById('newperr')?.textContent||'').replace(/\s+/g,' ').trim()
t('P11','An empty form is still refused, naming the fields', /Fill these in/i.test(err2), err2.slice(0,70))

let ok=0,bad=[]
for(const p of w.eval('Object.keys(PAGES)')){try{w.go(p);if((main()||'').length>10)ok++;else bad.push(p)}catch(e){bad.push(p)}}
t('P12','Every screen still renders', bad.length===0, `${ok}/${ok+bad.length}`)
console.log('')
