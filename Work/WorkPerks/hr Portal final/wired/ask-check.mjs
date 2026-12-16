import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN='http://localhost:5180'
const html=await (await fetch(ORIGIN+'/')).text()
const w=new JSDOM(html,{url:ORIGIN+'/',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
  beforeParse(x){x.fetch=(p,i)=>{const u=String(p); if(u.startsWith('http://localhost:5191')) return Promise.reject(new Error('no proxy'))
    return fetch(u.startsWith('http')?u:ORIGIN+'/'+u.replace(/^\//,''),i)};x.Response=Response;x.Headers=Headers}}).window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},2000)).catch(no):setTimeout(tick,200);tick()})
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const main=()=>(w.document.getElementById('main')?.textContent||'').replace(/\s+/g,' ').trim()
const t=(id,what,ok,d)=>console.log(`  ${(ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(4)} ${what}${d?' — '+d:''}`)
async function ask(q){ w.go('ask'); await sleep(200); w.document.getElementById('askq').value=q; w.askSubmit(); await sleep(500); return main() }

console.log('\n  ASK — fallback path (no proxy)\n')
w.go('ask'); await sleep(300)
t('A1','The screen renders', main().length>50, main().slice(0,60))
t('A2','It says answers come from the router', /router|no model needed/i.test(main()))
t('A3','Topic chips are present', w.document.querySelectorAll('.ask-chip').length===6)

console.log('\n  --- counting ---')
let out=await ask('who has not chosen yet')
t('A4','Counts people', /have not chosen yet/.test(out), out.match(/\d+ of \d+[^.]*/)?.[0])
out=await ask('how much is unallocated')
t('A5','Totals money and names the consequence', /taxable[a-z ]* in March/.test(out), out.match(/₹[\d.,L]+ — not placed[^.]*/)?.[0])
out=await ask('what needs me today')
t('A6','Shows the queue', /claim/.test(out), out.match(/\d+ claims? waiting on you/)?.[0])
out=await ask('which team is behind')
t('A7','Compares teams', out.length>60, out.match(/has the most unplaced/)?'named a team':'')
out=await ask('are we ready to publish')
t('A8','Runs the publish check', /publish/i.test(out))

console.log('\n  --- it refuses to act ---')
for(const [q,want] of [['approve these claims for me','approve'],['publish the plan','publish'],
                        ['close the month','close'],['calculate the tax for Rahul','tax'],
                        ['change the allocation for Meera','change']]){
  const o=await ask(q)
  const refused=/cannot/i.test(o)
  t('R-'+want, `"${q}"`, refused, o.match(/I cannot[^.]*\./)?.[0])
}
const bundled=await ask('approve these and tell me the total unallocated')
t('R-bundle','A bundled request refuses rather than half-complying', /cannot approve/i.test(bundled)&&!/₹/.test(bundled.split('Ask')[1]||''))

console.log('\n  --- the boundary ---')
await ask('who has not chosen yet')
w.askDisclose(); await sleep(100)
const shape=w.document.getElementById('askshape')?.textContent||''
t('B1','The disclosure shows what would be transmitted', shape.length>10, shape.replace(/\s+/g,' ').slice(0,80))
const names=w.FLEXI.eligible().map(e=>e.name)
t('B2','No employee name appears in it', !names.some(n=>shape.includes(n)))
t('B3','No amount appears in it', !/₹/.test(shape))
t('B4','Only counts and grammar cross', /"kind"|"count"|"noun"/.test(shape))

console.log('\n  --- policy ---')
w.go('ask'); await sleep(150)
w.document.getElementById('askpol').value='Gym and wellness\n\nMemberships at any registered fitness centre are covered up to the amount set for your grade. A treadmill or other home equipment is not covered; only membership fees qualify. Proof of payment must be uploaded by 31 January.'
w.askUploadPolicy(); await sleep(200)
const pol=await ask('is a treadmill covered')
t('P1','Answers from the uploaded policy', /treadmill|membership/i.test(pol), pol.slice(0,90))
t('P2','It is keyed to this client', w.ASK_POLICY.count()>0, w.ASK_POLICY.count()+' passages')

let ok=0,bad=[]
for(const p of w.eval('Object.keys(PAGES)')){try{w.go(p);if((main()||'').length>10)ok++;else bad.push(p)}catch(e){bad.push(p)}}
t('Z1','Every screen still renders', bad.length===0, `${ok}/${ok+bad.length}`)
console.log('')
