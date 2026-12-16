/** Flexi Pay — does the band say what it should, and do the five screens work? */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN='http://localhost:5180'
const html=await (await fetch(ORIGIN+'/')).text()
const w=new JSDOM(html,{url:ORIGIN+'/',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
  beforeParse(x){x.fetch=(p,i)=>fetch(String(p).startsWith('http')?p:ORIGIN+'/'+String(p).replace(/^\//,''),i);x.Response=Response;x.Headers=Headers}}).window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},1500)).catch(no):setTimeout(tick,200);tick()})
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const main=()=>(w.document.getElementById('main')?.textContent||'').replace(/\s+/g,' ').trim()
const t=(id,what,ok,d)=>console.log(`  ${(ok==='note'?'note':ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(5)} ${what}${d?' — '+d:''}`)

console.log('\n  FLEXI PAY\n')
console.log('  --- the band ---')
w.go('home'); await sleep(400)
const band=w.document.querySelector('.fx-band')
t('B1','A band is on the dashboard', !!band)
// placement: after stat-row, before home-grid
const grid=w.document.querySelector('.home-grid'), stats=w.document.querySelector('.stat-row')
const pos=band&&grid?(band.compareDocumentPosition(grid)&w.Node.DOCUMENT_POSITION_FOLLOWING):0
t('B2','It sits above the main content grid', !!pos)
const afterStats=stats&&band?(stats.compareDocumentPosition(band)&w.Node.DOCUMENT_POSITION_FOLLOWING):0
t('B3','…and below the top row of stat cards', !!afterStats)
const bt=band?band.textContent.replace(/\s+/g,' ').trim():''
t('B4','Header names the product, client and plan', /Flexi Pay/.test(bt)&&/ACME|Acme/i.test(bt), bt.slice(0,72))
t('B5','Two panes, both labelled', /ALLOCATED TO HEADS|Allocated to heads/i.test(bt)&&/USED THIS YEAR|Used this year/i.test(bt))
const panes=band?band.querySelectorAll('.fx-pane').length:0
t('B6','Exactly two panes', panes===2, `${panes}`)

// the two numbers must be different things
const F=w.FLEXI, tot=F.totals()
t('B7','Allocated and spent are different figures', tot.allocated!==tot.spent,
  `allocated ${tot.allocated} · spent ${tot.spent} paise`)
t('B8','Unallocated is shown, with the March deadline', /taxable in March/.test(bt),
  (bt.match(/[₹\d.,L]+ is taxable in March[^.]*/)||[''])[0])
t('B9','Strips are present in both panes', band?band.querySelectorAll('.fx-strip').length===2:false)
t('B10','Claims button carries a count', /Claims/.test(bt)&&!!band.querySelector('.fx-bbtn .n'),
  band.querySelector('.fx-bbtn .n')?.textContent)
t('B11','Money uses lakh grouping', /₹[\d.]+L|₹[\d,]{3,}/.test(bt), (bt.match(/₹[\d.,]+L?/g)||[]).slice(0,3).join(' '))
t('B12','Never says utilisation / pockets / pending', !/utilisation|pockets|pending/i.test(bt))

console.log('\n  --- the five screens ---')
for(const [k,label] of [['flexiplan','The plan'],['flexiallocations','Allocations'],['flexiusage','Usage'],['flexiclaims','Claims'],['flexibalances','Balances']]){
  w.go(k); await sleep(250)
  const txt=main()
  t(k.replace('flexi','F-'),`${label} renders`, txt.length>60, txt.slice(0,58))
}

console.log('\n  --- the distinction the feature rests on ---')
w.go('flexiallocations'); await sleep(300)
const alloc=main()
t('S1','All four states are named', ['Not chosen yet','Partly selected','All selected','Not opted in'].every(s=>alloc.includes(s)))
const people=F.eligible()
const newOnes=people.filter(e=>F.stateOf(e)==='new'), skipped=people.filter(e=>F.stateOf(e)==='skipped')
t('S2','"Not chosen yet" keeps the full allowance', newOnes.length>0&&newOnes.every(e=>F.unallocated(e)===0),
  `${newOnes.length} people, none at risk`)
t('S3','"Not opted in" puts all of it at risk', skipped.length>0&&skipped.every(e=>F.unallocated(e)===F.entitlement(e)),
  `${skipped.length} people, all taxable`)
t('S4','…and they are not the same state', F.STATE_COPY.new.label!==F.STATE_COPY.skipped.label)

console.log('\n  --- the ledger ---')
const before=F.store.ledger.length
const bal=F.balance('EMP-8821')
t('L1','A balance is summed, not stored', F.store.ledger.length===before&&typeof bal==='number', `${bal} paise`)
let frozen=false
try{ F.store.ledger[0].amount=1 }catch(e){ frozen=true }
t('L2','Ledger rows cannot be rewritten', frozen||F.store.ledger[0].amount!==1)
const cr=F.credited('EMP-8821'), sp=F.spent('EMP-8821')
t('L3','Balance equals credits minus debits', bal===cr-sp, `${cr} - ${sp} = ${bal}`)

console.log('\n  --- claims decide, nothing auto-approves ---')
const waiting=F.claimsWaiting()
t('C1','There are claims waiting', waiting.length>0, `${waiting.length}`)
const first=waiting[0], led0=F.store.ledger.length
const r=await F.decideClaim(first.id,'approve')
t('C2','Approving writes one ledger row', r.ok&&F.store.ledger.length===led0+1, `${led0} -> ${F.store.ledger.length}`)
const again=await F.decideClaim(first.id,'approve')
t('C3','The same claim cannot be decided twice', again.ok===false&&again.error==='stage_conflict', again.error)
const rej=F.claimsWaiting()[0]
if(rej){ const n=F.store.ledger.length; await F.decideClaim(rej.id,'reject')
  t('C4','Turning one down moves no money', F.store.ledger.length===n, 'no ledger row') }

console.log('\n  --- money is never mixed with recognition ---')
const recog=(await w.fetch('/db/rest/v1/reward_budget?select=*').then(r=>r.json())).reduce((a,b)=>a+(b.spent||0),0)
t('M1','Flexi spend is not recognition spend', F.totals().spent!==recog*100, `flexi ${F.totals().spent} · recognition ${recog*100} paise`)
w.go('home'); await sleep(400)
const homeTxt=main()
t('M2','The band does not restate a recognition figure', !homeTxt.includes('₹8,81,000.00'))

console.log('\n  --- accent + gate ---')
w.go('flexiusage'); await sleep(200)
t('A1','Flexi routes tint the body', w.document.body.classList.contains('flexi-route'))
w.go('home'); await sleep(200)
t('A2','Recognition routes do not', !w.document.body.classList.contains('flexi-route'))
t('A3','Flexi has its own nav group', /Flexi/.test(w.document.getElementById('nav').textContent))

let ok=0,bad=[]
for(const p of w.eval('Object.keys(PAGES)')){try{w.go(p);if((main()||'').length>10)ok++;else bad.push(p)}catch(e){bad.push(p+':'+e.message)}}
t('Z1','Every screen still renders', bad.length===0, `${ok}/${ok+bad.length}${bad.length?' broken: '+bad.slice(0,3).join(','):''}`)
console.log('')
