/**
 * D-12 · money in a refusal must be the money that was actually short.
 *
 * The backend counts rupees; the page's formatter divides by 100 expecting paise. Every
 * figure a refusal carries has to cross that boundary, or the screen shows a hundredth of
 * the truth — and "short by ₹15.00" reads as a small budget, not as a bug.
 */
import { JSDOM } from '../hr-console/node_modules/jsdom/lib/api.js'
const ORIGIN='http://localhost:5180'
const html=await (await fetch(ORIGIN+'/')).text()
const w=new JSDOM(html,{url:ORIGIN+'/',runScripts:'dangerously',resources:'usable',pretendToBeVisual:true,
  beforeParse(x){x.fetch=(p,i)=>fetch(String(p).startsWith('http')?p:ORIGIN+'/'+String(p).replace(/^\//,''),i);x.Response=Response;x.Headers=Headers}}).window
await new Promise((ok,no)=>{const t=setTimeout(()=>no(new Error('load')),25000);const tick=()=>w.LIVE_BACKEND?.ready?w.LIVE_BACKEND.ready.then(()=>setTimeout(()=>{clearTimeout(t);ok()},1500)).catch(no):setTimeout(tick,200);tick()})
const db=(p,o)=>w.fetch('/db/rest/v1'+p,o).then(r=>r.json())
const rpc=(fn,args)=>w.LIVE_BACKEND.rpc(fn,args)
const strip=h=>String(h).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
const t=(id,what,ok,d)=>console.log(`  ${(ok?'pass':'FAIL').padEnd(5)} ${id.padEnd(5)} ${what}${d?' — '+d:''}`)

console.log('\n  D-12 · the money in a refusal\n')

const ctx=await db('/rpc/me_context'); const ppl=await db('/employee?limit=500')
const target=ppl.find(p=>p.id!==ctx.employee.id&&p.status==='active'&&p.department_id==='DEP-ENG')
const pots=(await db('/reward_budget?select=*')).filter(b=>b.amount!=null)
const headroom=pots.reduce((a,b)=>a+(b.amount-b.spent-(b.reserved||0)),0)

// Drain through the adapter, the way the page will once awards are wired through.
let refusal=null,accepted=0
for(let i=0;i<900;i++){
  const r=await rpc('give_reward_by_code',{p_award_code:'SPOT',p_recipient_employee_id:target.id,
    p_citation:'D-12 drain.',p_idempotency_key:'d12-'+Date.now()+'-'+i})
  if(r&&r.ok===false){refusal=r;break}
  accepted++
}
t('M1','The budget refuses once it is committed',!!refusal&&refusal.error==='budget_exhausted',
  refusal?`${accepted} accepted against ₹${headroom.toLocaleString('en-IN')}, then ${refusal.error}`:'NOT REFUSED')

// The page works in paise, so the adapter must have multiplied by 100 on the way through.
const potNow=(await db('/reward_budget?id=eq.'+refusal.budget_id))[0]
const trueRemaining=potNow.amount-potNow.spent-(potNow.reserved||0)
t('M2','The refusal reaches the page in the units the page uses',
  refusal.remaining===trueRemaining*100,
  `refusal ${refusal.remaining} paise · pot ₹${trueRemaining.toLocaleString('en-IN')}`)

// What HR actually reads.
const shown=strip(w.eval(`errNotif(${JSON.stringify({code:refusal.error,message:refusal.message,details:refusal})})`))
console.log(`\n  on screen:  ${shown}\n`)
const fmtR=n=>'₹'+Number(n).toLocaleString('en-IN',{minimumFractionDigits:2})
t('M3','"left" is the money actually left',shown.includes(fmtR(trueRemaining)),`expected ${fmtR(trueRemaining)}`)
t('M4','"needed" is the money the award actually costs',shown.includes(fmtR(refusal.required/100)),`expected ${fmtR(refusal.required/100)}`)
t('M5','"short by" is the real shortfall',shown.includes(fmtR((refusal.required-refusal.remaining)/100)),
  `expected ${fmtR((refusal.required-refusal.remaining)/100)}`)
t('M6','No unfilled blanks in the message',!/\{[a-z_]+\}/.test(shown),'')

// A non-money refusal must be untouched by any of this.
const self=await rpc('give_reward_by_code',{p_award_code:'SPOT',p_recipient_employee_id:ctx.employee.id,
  p_citation:'self',p_idempotency_key:'d12-self-'+Date.now()})
t('M7','A refusal with no money in it still works',self.ok===false&&self.error==='cannot_self_award',self.error)

// And a success still carries what it carried.
const ppl2=ppl.find(p=>p.id!==ctx.employee.id&&p.status==='active'&&p.department_id!=='DEP-ENG')
const okr=await rpc('give_reward_by_code',{p_award_code:'KUDOS',p_recipient_employee_id:ppl2.id,
  p_citation:'A thank-you, which costs nothing.',p_idempotency_key:'d12-ok-'+Date.now()})
t('M8','A symbolic award is unaffected',okr.ok===true,`status=${okr.status}`)

let ok=0,bad=[]
for(const p of w.eval('Object.keys(PAGES)')){try{w.go(p);if((w.document.getElementById('main')?.textContent||'').length>10)ok++;else bad.push(p)}catch(e){bad.push(p)}}
t('M9','Every screen still renders',bad.length===0,`${ok}/${ok+bad.length}`)
console.log('')
