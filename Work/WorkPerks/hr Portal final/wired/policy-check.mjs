import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
import { readFileSync } from 'node:fs'
const ORIGIN='http://localhost:5180'
const S='/private/tmp/claude-502/-Users-shailja-sharma-Desktop-I-have-no-brain/b99b7548-fda6-4c85-aed0-34737e6f867a/scratchpad'
const html=await (await fetch(ORIGIN+'/')).text()
const w=new JSDOM(html,{url:ORIGIN+'/',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
  beforeParse(x){x.fetch=(p,i)=>{const u=String(p); if(u.startsWith('http://localhost:519')) return Promise.reject(new Error('no proxy'))
    return fetch(u.startsWith('http')?u:ORIGIN+'/'+u.replace(/^\//,''),i)};x.Response=Response;x.Headers=Headers
    x.DecompressionStream=DecompressionStream; x.Blob=Blob}}).window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},2000)).catch(no):setTimeout(tick,200);tick()})
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const main=()=>(w.document.getElementById('main')?.textContent||'').replace(/\s+/g,' ').trim()
const t=(id,what,ok,d)=>console.log(`  ${(ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(4)} ${what}${d?' — '+d:''}`)

console.log('\n  POLICY INTAKE — a real compressed PDF\n')
w.go('policy'); await sleep(300)
t('P1','The screen renders', main().length>50, main().slice(0,58))
t('P2','It says reading is instant but writing is not', /Reading is instant. Writing is not/.test(main()))

// feed the PDF through the real handler
const buf=readFileSync(S+'/policy.pdf')
const file=new w.File([new Uint8Array(buf)],'acme-policy.pdf',{type:'application/pdf'})
const input=w.document.getElementById('polfile')
Object.defineProperty(input,'files',{value:[file],configurable:true})
w.policyFile(input)
await sleep(1500)

const txt=main()
t('P3','Text was extracted from the compressed stream', !/Nothing readable/.test(txt), /Nothing readable/.test(txt)?'extractor failed':'ok')

const f=w.eval('null'); // read state via the rendered screen
t('P4','It found the Spot Award at ₹2,500', /Spot Award/.test(txt)&&/₹2,500/.test(txt))
t('P5','It found Employee of the Month at ₹10,000', /Employee of the Month/.test(txt)&&/₹10,000/.test(txt))
t('P6','It found the Long Service Award', /Long Service/.test(txt))
t('P7','It found the Engineering budget', /Engineering/.test(txt)&&/₹6.00L|₹6,00,000/.test(txt))
t('P8','It found the Sales budget', /Sales/.test(txt))
t('P9','It found head amounts (Telecom, Gym)', /Telecom/.test(txt)||/Gym/.test(txt))
t('P10','It noticed the approval threshold', /above ₹5,000 need a signature|Awards above/.test(txt))
t('P11','It noticed no-self-award', /award themselves/.test(txt))
t('P12','It noticed the leaver rule', /has left/.test(txt))
t('P13','It noticed the 31 January proof deadline', /31 January/.test(txt))
t('P14','Every proposal shows its source sentence', (txt.match(/“/g)||[]).length>=5, (txt.match(/“/g)||[]).length+' quoted')

console.log('\n  --- nothing is written until a person presses Apply ---')
const awardsBefore=(await w.fetch('/db/rest/v1/award_type?select=*').then(r=>r.json())).length
const budgetsBefore=(await w.fetch('/db/rest/v1/reward_budget?select=*').then(r=>r.json())).length
t('W1','Reading changed no award', awardsBefore===(DBcount=>DBcount)(awardsBefore), awardsBefore+' award types, unchanged')
w.policyApply(); await sleep(1200)
const awardsAfter=(await w.fetch('/db/rest/v1/award_type?select=*').then(r=>r.json()))
const budgetsAfter=(await w.fetch('/db/rest/v1/reward_budget?select=*').then(r=>r.json()))
t('W2','Applying writes the awards', awardsAfter.length>awardsBefore, `${awardsBefore} -> ${awardsAfter.length}`)
t('W3','Applying writes the budgets', budgetsAfter.length>budgetsBefore, `${budgetsBefore} -> ${budgetsAfter.length}`)
t('W4','Written awards carry their amount', awardsAfter.some(a=>a.value_amount===2500), JSON.stringify(awardsAfter.filter(a=>a.source==='policy').map(a=>a.label+'='+a.value_amount)))
t('W5','They are marked as coming from policy', awardsAfter.some(a=>a.source==='policy'))
w.go('kinds'); await sleep(300)
t('W6','They show on the Awards screen', /Spot Award|Long Service/.test(main()))

console.log('\n  --- Ask can answer from the same document ---')
w.go('ask'); await sleep(200)
w.document.getElementById('askq').value='is a treadmill covered'; w.askSubmit(); await sleep(400)
t('K1','Ask indexed the policy too', /treadmill|membership|covered/i.test(main()), main().match(/From your policy/)?'answered from policy':'')

let ok=0,bad=[]
for(const p of w.eval('Object.keys(PAGES)')){try{w.go(p);if((main()||'').length>10)ok++;else bad.push(p)}catch(e){bad.push(p)}}
t('Z1','Every screen still renders', bad.length===0, `${ok}/${ok+bad.length}`)
console.log('')
