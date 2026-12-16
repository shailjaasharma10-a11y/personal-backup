/** Flexi through the data layer: does the UI still work, and does it persist? */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN='http://localhost:5180'
const store={}
function makeWindow(){
  return fetch(ORIGIN+'/').then(r=>r.text()).then(html=>{
    const w=new JSDOM(html,{url:ORIGIN+'/',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
      beforeParse(x){
        x.fetch=(p,i)=>fetch(String(p).startsWith('http')?p:ORIGIN+'/'+String(p).replace(/^\//,''),i)
        x.Response=Response;x.Headers=Headers
        // one shared localStorage across reloads, so persistence is testable
        Object.defineProperty(x,'localStorage',{configurable:true,value:{
          getItem:k=>(k in store?store[k]:null),setItem:(k,v)=>{store[k]=String(v)},
          removeItem:k=>{delete store[k]},clear:()=>{for(const k in store)delete store[k]}}})
      }}).window
    return new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000)
      const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok(w)},2000)).catch(no):setTimeout(tick,200);tick()})
  })
}
const t=(id,what,ok,d)=>console.log(`  ${(ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(4)} ${what}${d?' — '+d:''}`)
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const main=w=>(w.document.getElementById('main')?.textContent||'').replace(/\s+/g,' ').trim()

console.log('\n  FLEXI, WIRED THROUGH THE DATA LAYER\n')
let w=await makeWindow()
const F=w.FLEXI
t('W1','Rows come from the data layer, not the page', F.store.ledger.length>0&&F.store.allocations.length===36,
  `${F.store.ledger.length} ledger · ${F.store.allocations.length} allocations`)
const tot=F.totals()
t('W2','Money is in paise above the data layer', tot.entitlement===106460000, `entitlement ${tot.entitlement}`)
t('W3','…and rupees inside it', (await w.fetch('/db/rest/v1/flexi_allocation?band_id=eq.BND-M3&head_id=eq.HED-FUEL').then(r=>r.json()))[0].amount===30000)
w.go('home'); await sleep(500)
const band=w.document.querySelector('.fx-band')
t('W4','The band still renders from live rows', !!band&&/taxable in March/.test(band.textContent))
// Assert consistency, not a remembered constant: spend must equal the debits in
// the ledger, and every person's spend must be covered by their credit.
const debits=F.store.ledger.filter(r=>r.type==='debit').reduce((a,r)=>a+r.amount,0)
t('W5','Reported spend equals the ledger debits', tot.spent===debits, `${tot.spent} vs ${debits}`)
const overdrawn=F.eligible().filter(e=>F.balance(e.id)<0)
t('W5b','Nobody has spent more than they were credited', overdrawn.length===0, overdrawn.map(e=>e.name).join(',')||'none')

console.log('\n  --- a decision survives a reload ---')
const waiting=F.claimsWaiting()
t('W6','Claims are waiting', waiting.length===3, `${waiting.length}`)
const before=F.store.ledger.length
await w.flexiDecide(waiting[0].id,'approve'); await sleep(400)
t('W7','Approving writes one ledger row', F.store.ledger.length===before+1, `${before} -> ${F.store.ledger.length}`)
const persistedLedger=F.store.ledger.length, persistedWaiting=F.claimsWaiting().length

w=await makeWindow()   // fresh page, same storage
const F2=w.FLEXI
t('W8','It survived the reload', F2.store.ledger.length===persistedLedger, `${persistedLedger} rows after reload: ${F2.store.ledger.length}`)
t('W9','The claim is still decided', F2.claimsWaiting().length===persistedWaiting, `${F2.claimsWaiting().length} waiting`)

console.log('\n  --- the ledger cannot be rewritten ---')
const r=await w.fetch('/db/rest/v1/flexi_ledger?id=eq.FLD-0001',{method:'PATCH',headers:{'Content-Type':'application/json'},body:'{"amount":1}'})
t('W10','PATCH is refused by the data layer', r.status===403, `HTTP ${r.status}`)
t('W11','Mirror rows are frozen too', Object.isFrozen(F2.store.ledger[0]))
t('W12','Balance is summed, not stored', F2.balance('EMP-8821')===F2.credited('EMP-8821')-F2.spent('EMP-8821'))

console.log('\n  --- every screen still works ---')
let ok=0,bad=[]
for(const p of w.eval('Object.keys(PAGES)')){try{w.go(p);if((main(w)||'').length>10)ok++;else bad.push(p)}catch(e){bad.push(p)}}
t('W13','All screens render', bad.length===0, `${ok}/${ok+bad.length}`)
console.log('')
