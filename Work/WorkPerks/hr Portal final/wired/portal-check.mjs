/* Real sign-in, stale overlay present, and a proxy that answers /health but
   fails every /ask — which is exactly the machine this is running on. */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN='http://localhost:5180'
const store={'workperks.portal.v1':JSON.stringify({'hrms.flexi_allocation':[{plan_id:'x',band_id:'BND-M3',head_id:'HED-FUEL',amount:3000000}]})}
const html=await (await fetch(ORIGIN+'/')).text()
const w=new JSDOM(html,{url:ORIGIN+'/',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
  beforeParse(x){
    x.fetch=(p,i)=>{const u=String(p)
      if(u.indexOf('/health')!==-1) return Promise.resolve(new Response(JSON.stringify({ok:true,model:'claude-opus-4-8'}),{headers:{'Content-Type':'application/json'}}))
      if(u.indexOf(':5191/ask')!==-1||u.indexOf(':5192/ask')!==-1) return Promise.resolve(new Response(JSON.stringify({kind:'error',status:500}),{headers:{'Content-Type':'application/json'}}))
      return fetch(u.startsWith('http')?u:ORIGIN+'/'+u.replace(/^\//,''),i)}
    x.Response=Response;x.Headers=Headers;x.DecompressionStream=DecompressionStream;x.Blob=Blob
    Object.defineProperty(x,'localStorage',{configurable:true,value:{
      getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=String(v)},
      removeItem:k=>{delete store[k]},clear:()=>{for(const k in store)delete store[k]}}})}}).window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},2000)).catch(no):setTimeout(tick,200);tick()})
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const t=(id,what,ok,d)=>console.log(`  ${(ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(4)} ${what}${d?' — '+d:''}`)
const main=()=>(w.document.getElementById('main')?.textContent||'').replace(/\s+/g,' ').trim()
const nav=()=>(w.document.getElementById('nav')?.textContent||'').replace(/\s+/g,' ')

console.log('\n  ALL THREE, THROUGH A REAL LOGIN, WITH STALE STORAGE\n')
const ae=w.document.getElementById('ae'); if(ae) ae.value='meera@acme.com'
w.eval("authEmail()"); await sleep(400)
const ap=w.document.getElementById('ap'); if(ap) ap.value='acme1234'
w.eval("authPw()"); await sleep(1600)
t('L1','Signed in', !!w.eval("SESSION.in"))

console.log('\n  --- 1. Flexi on the dashboard ---')
w.go('home'); await sleep(700)
const band=w.document.querySelector('.fx-band')
t('F1','The band is there', !!band)
const bt=band?band.textContent.replace(/\s+/g,' '):''
t('F2','Its numbers are right, not the stale ones', /of ₹10.65L/.test(bt)&&/81%/.test(bt), bt.match(/\d+%of ₹[\d.]+L/)?.[0])
t('F3','Flexi nav group present', /Flexi/.test(nav()))
w.go('flexiallocations'); await sleep(300)
t('F4','Allocations opens with 11 people', /Everyone 11/.test(main()), main().match(/Everyone \d+/)?.[0])
w.go('flexiclaims'); await sleep(300)
t('F5','Claims opens with buttons', /Approve/.test(main()))

console.log('\n  --- 2. Policy intake ---')
t('P1','In the nav under Home', /Policy intake/.test(nav()))
w.go('home'); await sleep(500)
t('P2','Card on the dashboard', !!w.document.querySelector('.pol-card'))
w.go('policy'); await sleep(300)
t('P3','The screen opens', /Policy intake/.test(main()))
t('P4','It has a file picker', !!w.document.getElementById('polfile'))
w.document.getElementById('polpaste').value='3.1 The Spot Award carries a value of Rs. 3,000.\n\n4.1 The Engineering department has a quarterly budget of Rs. 8,00,000 for recognition.'
w.policyPasteApply(); await sleep(400)
t('P5','Pasted policy is read', /Spot Award/.test(main())&&/₹3,000/.test(main()), main().match(/Spot Award ₹[\d,]+/)?.[0])
t('P6','And the budget', /₹8.00L/.test(main()))

console.log('\n  --- 3. The chatbot, with a proxy that fails every call ---')
w.go('ask'); await sleep(300)
t('C1','The screen opens', /A question about your people/.test(main()))
w.document.getElementById('askq').value='who has not chosen yet'
w.askSubmit(); await sleep(900)
const ans=main()
t('C2','It still answers', /have not chosen yet/.test(ans), ans.match(/\d+ of \d+ have not chosen yet/)?.[0])
const badge=(w.document.querySelector('.ask-src')?.textContent||'').trim()
t('C3','The badge stops claiming a model is answering', /router/i.test(badge)&&!/phrased by/i.test(badge), badge)
w.document.getElementById('askq').value='approve these claims'
w.askSubmit(); await sleep(700)
t('C4','It still refuses to act', /cannot approve/i.test(main()))
w.askChip('sum_money',encodeURIComponent(JSON.stringify({measure:'unallocated'}))); await sleep(300)
t('C5','Chips work without any round trip', /taxable/.test(main()), main().match(/₹[\d.,L]+ — not placed[^.]*/)?.[0])

let ok=0,bad=[]
for(const p of w.eval('Object.keys(PAGES)')){try{w.go(p);if((main()||'').length>10)ok++;else bad.push(p)}catch(e){bad.push(p)}}
t('Z1','Every screen renders', bad.length===0, `${ok}/${ok+bad.length}`)
console.log('')
