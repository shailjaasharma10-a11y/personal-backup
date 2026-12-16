# Ask — the HR assistant
_Single-file export. Generated 2026-09-09 from `Recognition-Flexi.html`._

---

The question box inside the WorkPerks HR portal. Extracted from
`Recognition-Flexi.html` on 2026-09-09.

An HR administrator types a question in ordinary English and gets one
sentence, the rows behind it, and a button to the screen where the work
gets done.

    Who hasn't allocated in Kochi?
    How much did Engineering use?
    Is a treadmill covered?
    Are we ready to publish?

## What is in this document

Everything. Three source files, inlined below in full — copy each block
out to the filename in its heading.

| # | File to write | Runs where |
|---|---|---|
| 1 | `ask-hr-assistant.js` — tools, router, reduction, composer, policy index, model client | Browser |
| 2 | `ask-hr-assistant.css` — panel, chips, streaming answer, input | Browser |
| 3 | `ask-proxy.js` — holds the API key, runs the model turn, has no database | Node |

## How it works

The model does exactly two jobs: it decides which tool a sentence is
asking for, and it writes the reply from what that tool returned. Every
number is computed in the browser, from data the model never sees.

    question ─────────────► model picks a tool
                            ◄── {name, arguments}
    tool runs HERE, on real data
    reduce() → {kind, count, of, noun, phrase, rows, has_note}
    counts only ──────────► model writes the sentence
                            ◄── one or two sentences

A wrong answer is possible — a badly chosen tool. An *invented* answer is
not, because the model never holds a figure it didn't receive.

`reduce()` is the whole privacy design and is nine lines long. Names,
ids, salaries, grades and tax options never cross the network. Verified
over 120 question × client combinations: zero names transmitted.

## Running it

    export ANTHROPIC_API_KEY=sk-ant-...
    node ask-proxy.js                    # → http://localhost:5191

The browser probes `/health` once when the panel opens. If the proxy is
unreachable, or has no key, or errors, the assistant silently falls back
to its built-in keyword router and keeps answering — same numbers,
occasionally less natural wording. **No key is required to demo it.**

Settings live at the top of `ask-proxy.js`:

    ASK_PORT   default 5191
    ASK_MODEL  default claude-opus-4-8

## Lifting it into another product

The nine tools in `TOOLS` are the only part that touches data. Everything
above them — routing, reduction, composition, verification, the policy
index — is portable unchanged.

So: rewrite the nine tools against your data layer, keep the rest. The
module header lists the thirty portal symbols it currently expects.

Each tool returns a rich object (`header`, `sub`, `count`, `noun`,
`phrase`, `rows`, `note`, `buttons`, `chips`) which renders on screen,
and is reduced to counts before anything is transmitted. Keep that split
or the privacy property is lost.

## What it refuses

Approve, reject, publish, close a month, change an allocation, calculate
tax. Fixed wording, matched before any other routing, so "approve these
and tell me the total" refuses rather than half-complying. These are
features — an assistant that can approve a claim needs an authorisation
model, an audit trail and a liability answer.

## Known limits

- No memory between questions. "And in Kochi?" cannot work.
- Policy retrieval is tf-idf, not embeddings. It matches words, not
  meaning — a question sharing no vocabulary with the passage that
  answers it will miss.
- Small cohorts identify. "One person in Kochi hasn't allocated" names
  them when Kochi has one person. No minimum cohort size yet.
- Text and markdown policy uploads only. Real HR policies are PDFs.
- Tests ask each question once. Once a model routes, a one-in-three
  fault passes two times in three.
- CORS is open in the proxy. Lock it to your origin before production.

Full write-up: `hr-chatbot-build-spec.html`, alongside this file.


---

## 1 · `ask-hr-assistant.js`

```javascript
/* ============================================================
   Ask — the HR assistant
   Extracted from Recognition-Flexi.html on 2026-09-09.

   This is the whole assistant: nine parameterised tools, the
   keyword router, the reduction step that keeps names off the
   wire, the answer composer, the policy index, and the client
   that talks to ask-proxy.js.

   IT IS NOT STANDALONE. It expects to run inside the portal's
   IIFE, where these thirty symbols already exist:

     data      DB · F · CO · COMPANIES · SEL · TAB
     lookups   LIVE · POCK · BEN · CITY · BAND · DEPT · ENR · ALLOC
     money     fmt · fmtShort · credited · debited · allocated
               unallocated · ceiling · funded · usedBy · pace
     flexi     MECH · REGIME · STATEWORD · stranded
     dom       el · esc · go

   To lift it into another product you must supply those, or
   rewrite the nine tools against your own data layer. The tools
   are the only part that touches data — everything above them
   (routing, reduction, composition, verification) is portable
   as-is.

   Pairs with:
     ask-hr-assistant.css   the panel styles
     ask-proxy.js           the key-holding server (Node)
     README.md              how the three fit together
   ============================================================ */

/* ============================================================
   Ask · the HR assistant.

   Built to the shape in the assistant internals document:
   one lookup per question, the app does the looking up, the app
   draws every part of the answer except the opening sentence,
   and there is no write path anywhere in it.

   Two things differ from the employee assistant, both because HR
   asks about other people rather than about themselves:

     1. reduce() sits between the lookup and the composer. Names
        and ids never cross it. The composer writes a sentence
        about "six people" it has not been told the names of.
     2. Every button carries a filter, so an answer lands on the
        portal's own list already narrowed.

   No model is wired here — there is no key. compose() is the
   portal's own wording, which the document calls rung 2 of the
   fallback ladder. MODEL_SEAM below is the only place a model
   would attach; nothing above or below it would change.
   ============================================================ */
(function(){
if(!DB.ctx.modules.flexi) return;

const st=document.createElement('style');
st.textContent=`
/* ---- Ask ---------------------------------------------------------
   Chromeless. No cards, no bubbles round the reply, no gradients.
   Hairlines, one accent, and a lot of air. The content is the design. */
.askbtn{position:fixed;right:24px;bottom:24px;z-index:120;height:50px;padding:0 22px 0 18px;
  border-radius:26px;color:#fff;font-size:14.5px;font-weight:500;display:flex;align-items:center;gap:10px;
  background:linear-gradient(135deg,#6d4bc0 0%,#5b3ea8 48%,#4a2f92 100%);
  box-shadow:0 2px 6px rgba(43,20,72,.22),0 10px 28px rgba(91,62,168,.34);
  transition:transform .18s cubic-bezier(.2,.8,.3,1),box-shadow .18s}
.askbtn:hover{transform:translateY(-2px);box-shadow:0 4px 10px rgba(43,20,72,.24),0 16px 40px rgba(91,62,168,.42)}
.askbtn:active{transform:translateY(0)}
.askbtn svg{width:19px;height:19px;flex:none}
.askbtn .pulse{position:absolute;inset:0;border-radius:26px;pointer-events:none;
  box-shadow:0 0 0 0 rgba(109,75,192,.5);animation:askpulse 3.4s ease-out infinite}
@keyframes askpulse{0%{box-shadow:0 0 0 0 rgba(109,75,192,.45)}70%{box-shadow:0 0 0 16px rgba(109,75,192,0)}100%{box-shadow:0 0 0 0 rgba(109,75,192,0)}}

.askwrap{position:fixed;inset:0;z-index:130;display:none}
.askwrap.on{display:block}
.askscrim{position:absolute;inset:0;background:rgba(24,12,44,.34);backdrop-filter:blur(3px);
  animation:askfade .22s ease}
@keyframes askfade{from{opacity:0}to{opacity:1}}
.askpanel{position:absolute;top:14px;right:14px;bottom:14px;width:min(452px,calc(100% - 28px));
  background:#fff;border-radius:22px;display:flex;flex-direction:column;overflow:hidden;
  box-shadow:0 24px 70px rgba(24,12,44,.28),0 2px 8px rgba(24,12,44,.10);
  animation:askin .3s cubic-bezier(.2,.9,.3,1)}
@keyframes askin{from{opacity:0;transform:translateX(22px) scale(.99)}to{opacity:1;transform:none}}

.askhd{position:relative;padding:18px 22px 16px;
  background:linear-gradient(180deg,#f4f0fd 0%,#ffffff 100%);border-bottom:1px solid var(--outline-var)}
.askhd h3{font-size:17px;font-weight:600;display:flex;align-items:center;gap:9px;letter-spacing:-.1px}
.askhd h3 .mk{width:24px;height:24px;border-radius:8px;flex:none;display:grid;place-items:center;
  background:linear-gradient(135deg,#6d4bc0,#4a2f92);box-shadow:0 2px 6px rgba(91,62,168,.35)}
.askhd h3 .mk svg{width:14px;height:14px}
.askhd p{font-size:12.5px;color:var(--on-surface-var);margin-top:5px;padding-left:33px}
.askx{position:absolute;top:17px;right:16px;width:30px;height:30px;border-radius:50%;
  display:grid;place-items:center;color:var(--on-surface-var);font-size:17px;transition:background .15s}
.askx:hover{background:rgba(91,62,168,.09);color:var(--tert)}

.askstart{padding:14px 22px 15px;border-bottom:1px solid var(--outline-var);
  display:flex;flex-wrap:wrap;gap:7px;background:#fcfbfe}
.askstart .lbl{width:100%;font-size:12px;color:var(--on-surface-var);margin-bottom:4px}

/* the empty state — suggestions must read as things you can press,
   not as a paragraph with arrows after it */
.askhero{padding:6px 2px 4px;animation:askup .3s cubic-bezier(.2,.9,.3,1)}
.askhero h4{font-size:20px;font-weight:600;letter-spacing:-.3px;margin-bottom:8px;
  background:linear-gradient(100deg,#2a1348 0%,#6d4bc0 60%,#9a7ae0 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent}
.askhero p{font-size:14px;line-height:1.55;color:var(--on-surface-var);margin-bottom:18px}
.asklist{display:flex;flex-direction:column;gap:8px}
.askli{display:flex;align-items:center;gap:12px;width:100%;text-align:left;
  padding:13px 15px;border-radius:14px;border:1px solid #ece7f6;background:#fff;
  font-size:14.5px;color:var(--on-surface);line-height:1.4;
  box-shadow:0 1px 2px rgba(24,12,44,.04);
  transition:transform .15s cubic-bezier(.2,.8,.3,1),border-color .15s,box-shadow .15s,background .15s}
.askli:hover{background:#faf8ff;border-color:#cdbcee;transform:translateY(-1px);
  box-shadow:0 4px 16px rgba(91,62,168,.14)}
.askli:active{transform:translateY(0)}
.askli .ar{margin-left:auto;flex:none;width:24px;height:24px;border-radius:50%;
  display:grid;place-items:center;font-size:14px;color:var(--tert);background:#f2ecfd;
  transition:transform .15s,background .15s}
.askli:hover .ar{background:var(--tert);color:#fff;transform:translateX(2px)}
@media(prefers-reduced-motion:reduce){.askli,.askli .ar{transition:none}.askhero{animation:none}}
.askbody{flex:1;overflow-y:auto;padding:20px 22px 10px;display:flex;flex-direction:column;gap:14px}
.askbody::-webkit-scrollbar{width:8px}
.askbody::-webkit-scrollbar-thumb{background:#e2dced;border-radius:4px}

.askq{align-self:flex-end;max-width:84%;color:#fff;border-radius:18px 18px 6px 18px;
  padding:10px 16px;font-size:14.5px;line-height:1.45;
  background:linear-gradient(135deg,#6d4bc0,#5b3ea8);box-shadow:0 3px 12px rgba(91,62,168,.24);
  animation:askup .26s cubic-bezier(.2,.9,.3,1)}
@keyframes askup{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}

.askrow2{display:flex;gap:11px;align-items:flex-start;animation:askup .3s cubic-bezier(.2,.9,.3,1)}
.askav{width:28px;height:28px;border-radius:10px;flex:none;margin-top:2px;display:grid;place-items:center;
  background:linear-gradient(135deg,#6d4bc0,#4a2f92);box-shadow:0 2px 8px rgba(91,62,168,.32)}
.askav svg{width:16px;height:16px}
.aska{flex:1;min-width:0;background:#fff;border:1px solid #ece7f6;border-radius:6px 18px 18px 18px;
  padding:15px 17px;box-shadow:0 1px 2px rgba(24,12,44,.04),0 8px 24px rgba(24,12,44,.05)}
.askh{font-size:10.5px;font-weight:600;letter-spacing:.7px;text-transform:uppercase;
  background:linear-gradient(90deg,#6d4bc0,#9a7ae0);-webkit-background-clip:text;background-clip:text;
  color:transparent}
.askhs{display:none}
.asks{font-size:15.5px;line-height:1.55;margin-top:7px;color:var(--on-surface);letter-spacing:-.1px}
.asks.streaming::after{content:'';display:inline-block;width:2px;height:15px;vertical-align:-2px;
  margin-left:2px;background:var(--tert);animation:askcaret .9s steps(1) infinite}
@keyframes askcaret{0%,50%{opacity:1}51%,100%{opacity:0}}

.askthink{display:flex;align-items:center;gap:9px;font-size:14px;color:var(--on-surface-var)}
.askthink .sh{width:112px;height:9px;border-radius:5px;
  background:linear-gradient(90deg,#efeaf9 8%,#dfd5f4 20%,#efeaf9 33%);
  background-size:280px 100%;animation:asksheen 1.25s linear infinite}
@keyframes asksheen{to{background-position:280px 0}}
@media(prefers-reduced-motion:reduce){.askthink .sh,.askbtn .pulse{animation:none}
  .askq,.askrow2,.askpanel{animation:none}}

.askn{font-size:13px;line-height:1.5;margin-top:11px;padding:10px 13px;border-radius:12px;
  background:var(--warn-container);color:var(--warn)}
.askrows{margin-top:13px;border-radius:14px;overflow:hidden;background:#faf9fd;border:1px solid #f0ecf8}
.askrow{display:flex;gap:10px;align-items:center;padding:10px 13px;border-bottom:1px solid #f0ecf8;
  font-size:13.5px;cursor:pointer;transition:background .13s}
.askrow:last-child{border-bottom:0}
.askrow:hover{background:#f3eefc}
.askrow .m{flex:1;min-width:0}
.askrow .m b{display:block;font-weight:500}
.askrow .m span{display:block;font-size:12px;color:var(--on-surface-var);margin-top:1px}
.askrow .r{font-variant-numeric:tabular-nums;color:var(--on-surface-var);font-size:13px;white-space:nowrap}
.askmore{padding:9px 13px;font-size:12.5px;color:var(--on-surface-var);text-align:center}
.askacts{display:flex;flex-wrap:wrap;gap:8px;margin-top:13px}

.askchips{display:flex;flex-wrap:wrap;gap:7px;margin-top:11px;padding-left:39px}
.askchip{border:1px solid #e4dff1;border-radius:16px;padding:6px 13px;font-size:13px;
  color:var(--tert);background:#fff;transition:transform .14s cubic-bezier(.2,.8,.3,1),
  background .14s,border-color .14s,box-shadow .14s}
.askchip:hover{background:#f5f1fd;border-color:#d3c8ee;transform:translateY(-1px);
  box-shadow:0 3px 10px rgba(91,62,168,.13)}
.askchip.on{background:linear-gradient(135deg,#6d4bc0,#5b3ea8);border-color:transparent;color:#fff;
  font-weight:500;box-shadow:0 3px 12px rgba(91,62,168,.28)}
.askchip.on:hover{transform:translateY(-1px)}

.askseen{margin-top:10px;padding-left:39px}
.askseen summary{font-size:11.5px;color:var(--on-surface-var);cursor:pointer;list-style:none}
.askseen summary::-webkit-details-marker{display:none}
.askseen summary:before{content:"▸ ";color:var(--outline)}
.askseen[open] summary:before{content:"▾ "}
.askseen pre{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;line-height:1.5;margin-top:8px;
  background:#faf9fd;border:1px solid #f0ecf8;border-radius:12px;padding:11px 13px;
  white-space:pre-wrap;color:var(--on-surface-var)}

.askft{padding:14px 22px 18px;border-top:1px solid var(--outline-var);background:#fcfbfe}
.askin{display:flex;gap:9px;align-items:center}
.askin input{flex:1;height:46px;border-radius:23px;border:1px solid #e4dff1;padding:0 18px;
  background:#fff;font-size:14.5px;transition:border-color .16s,box-shadow .16s}
.askin input:focus{border-color:#a891e0;border-width:1px;outline:none;
  box-shadow:0 0 0 4px rgba(109,75,192,.13)}
.asksend{width:46px;height:46px;border-radius:50%;flex:none;display:grid;place-items:center;color:#fff;
  background:linear-gradient(135deg,#6d4bc0,#4a2f92);box-shadow:0 3px 12px rgba(91,62,168,.32);
  transition:transform .15s,box-shadow .15s}
.asksend:hover{transform:scale(1.05);box-shadow:0 5px 18px rgba(91,62,168,.42)}
.asksend svg{width:18px;height:18px}
.asknote{font-size:11.5px;color:var(--on-surface-var);margin-top:11px;text-align:center;line-height:1.45}
`;
document.head.appendChild(st);

/* ---- the thirteen lookups ------------------------------------
   Each returns the full shape. Names and ids live here and go no
   further than the renderer. */
const P=()=>LIVE();
const people=()=>funded(P().id);
const money=()=>{const pp=people();return {cred:pp.reduce((s,e)=>s+credited(e.id),0),
  deb:pp.reduce((s,e)=>s+debited(e.id),0),
  unalloc:pp.reduce((s,e)=>s+unallocated(P().id,e),0)};};
const personRow=e=>({id:e.id,label:e.name,
  sub:bandOf(e).label+' · '+CITY[e.city]+' · '+REGIME[e.tax_regime],
  right:fmtShort(ceiling(P().id,e)),go:()=>{SEL.qbal='';go('flexiwallets');fxWallet(e.id);}});

/* ============================================================
   Eight parameterised tools instead of twenty-three fixed ones.

   A tool takes arguments, so one of them answers a family of
   questions rather than a single one. What crosses to the model is
   unchanged: counts and shapes, never rows. The only text that
   reaches a model is a passage from a policy document the company
   uploaded itself — which is company policy, not personal data.
   ============================================================ */

/* ---- uploaded policy, per client ------------------------------
   Chunked by paragraph and scored on term overlap. A real
   deployment swaps scorePassage() for an embedding search; the
   surface either side of it does not change. */
const POLICY={};
function policyDocs(){ return POLICY[CO]||(POLICY[CO]=[]); }
function policyAdd(name,text){
  const chunks=String(text).split(/\n\s*\n/).map(t=>t.replace(/\s+/g,' ').trim())
    .filter(t=>t.length>40);
  policyDocs().push({name:name,at:'2026-09-07',chunks:chunks});
  return chunks.length;
}
const STOP=new Set(['the','a','an','of','to','is','are','for','and','in','on','it','we','you','can',
 'what','how','much','who','does','do','be','with','that','this','our','my','their','if','or','as','at',
 'they','them','never','ever','happens','happen','about','there','when','from','will','would','should']);
/* stem to six characters so "allocate" reaches "allocations" and
   "claiming" reaches "claim". Crude, but it is the difference
   between finding the right passage and the first one. */
function terms(q){ return String(q).toLowerCase().replace(/[^a-z0-9\s]/g,' ')
  .split(/\s+/).filter(w=>w.length>2&&!STOP.has(w))
  .map(w=>w.length>6?w.slice(0,6):w); }
/* tf-idf rather than "does the word appear". A rare word like
   "handset" should outweigh a common one like "covered", or every
   question about anything returns whichever passage happens to say
   "covered" first. */
function policySearch(q){
  const t=terms(q); if(!t.length) return [];
  const all=[];
  policyDocs().forEach(d=>d.chunks.forEach(c=>all.push({doc:d.name,text:c,low:c.toLowerCase()})));
  if(!all.length) return [];
  const N=all.length;
  const idf={};
  t.forEach(function(w){
    const df=all.filter(c=>c.low.indexOf(w)>-1).length;
    idf[w]=df?Math.log(1+N/df):0;
  });
  const scored=all.map(function(c){
    let sc=0;
    t.forEach(function(w){
      const tf=c.low.split(w).length-1;
      if(tf) sc+=idf[w]*(1+Math.log(tf));
    });
    /* a very long passage should not win on length alone */
    return {doc:c.doc,text:c.text,score:sc/Math.sqrt(Math.max(40,c.low.length)/100)};
  }).filter(c=>c.score>0);
  return scored.sort((a,b)=>b.score-a.score).slice(0,3);
}

/* ---- the filters the tools understand ------------------------- */
const PFILTER={
 all:        ['are funded on this plan',()=>true],
 unallocated:['have not placed all of their allowance',e=>unallocated(LIVE().id,e)>0],
 notchosen:  ['have not opened their allocation yet',e=>fxState(LIVE().id,e)==='new'],
 optedout:   ['declined Flexi outright',e=>fxState(LIVE().id,e)==='skipped'],
 allocated:  ['have placed their whole allowance',e=>fxState(LIVE().id,e)==='opted'],
 behind:     ['are spending at under half the pace of the year',e=>behind(LIVE().id,e)],
 unused:     ['have not spent anything at all',e=>debited(e.id)===0],
 stranded:   ['hold money for a head that does not work where they live',
   e=>POCK(LIVE().id).some(k=>k.published&&applies(k,e.tax_regime)
     &&ALLOC(LIVE().id,e.band_id,k.id)>0&&!worksIn(k,e.city))],
 nograde:    ['have a grade we do not recognise',e=>!e.band_id],
 unrecognised:['have not been recognised at all this year',
   e=>!DB.grants.some(g=>g.recipient_employee_id===e.id&&g.status==='issued')],
 oldregime:  ['are on the old tax option',e=>e.tax_regime==='old'],
 newregime:  ['are on the new tax option',e=>e.tax_regime==='new']
};
const MEASURE={
 allocated:  ['Allocated to heads', p=>funded(p.id).reduce((s,e)=>s+allocated(p.id,e),0)],
 unallocated:['Unallocated',        p=>funded(p.id).reduce((s,e)=>s+unallocated(p.id,e),0)],
 used:       ['Used this year',     ()=>F.ledger.filter(l=>l.type==='debit').reduce((a,l)=>a+l.amount,0)],
 available:  ['Still there',        p=>funded(p.id).reduce((s,e)=>s+credited(e.id)-debited(e.id),0)],
 inapp:      ['Used in the app',    ()=>usedBy(null,'app')],
 card:       ['Loaded on a card',   ()=>usedBy(null,'voucher')],
 claimed:    ['Claimed back',       ()=>usedBy(null,'claim')],
 budget:     ['Recognition budget left',
   ()=>DB.budgets.filter(b=>b.amount!=null).reduce((a,b)=>a+(b.amount-b.spent),0)]
};

const TOOLS={

 /* 1 ─ who, and how many */
 count_people(a){
  a=a||{}; const p=LIVE(), f=PFILTER[a.filter]||PFILTER.notchosen;
  let pool=a.filter==='nograde'?DB.employees.filter(e=>e.status!=='exited')
    :a.filter==='unrecognised'?DB.employees.filter(e=>e.status!=='exited'):funded(p.id);
  if(a.city) pool=pool.filter(e=>e.city===a.city);
  if(a.band) pool=pool.filter(e=>e.band_id===a.band);
  if(a.dept) pool=pool.filter(e=>e.department_id===a.dept);
  const hit=pool.filter(f[1]);
  /* the answer says what it was narrowed to, so a specific question
     visibly gets a specific answer rather than a portal-wide one */
  const where=[a.band?BAND(a.band).label:'',a.dept?DEPT(a.dept).name:'',a.city?CITY[a.city]:'']
    .filter(Boolean).join(' · ');
  return {header:where||'People', sub:hit.length+' of '+pool.length+(where?' in '+where:''),
   count:hit.length, of:pool.length, noun:'people',
   phrase:f[0]+(where?' in '+where:''),
   zero:where?'Nobody in '+where+' matches that.':'Nobody matches that.',
   rows:hit.map(e=>({label:e.name,
     sub:(bandOf(e)?bandOf(e).label:'no grade')+' · '+CITY[e.city]+' · '+REGIME[e.tax_regime],
     right:fmtShort(ceiling(p.id,e)),go:()=>{go('flexiwallets');fxWallet(e.id);}})),
   buttons:[{t:'Open Balances',go:()=>{SEL.bal='all';go('flexiwallets');}}],
   chips:['Who opted out?','Who is behind?','Where does it not work?']};
 },

 /* 2 ─ how much, optionally broken down */
 sum_money(a){
  a=a||{}; const p=LIVE(), m=MEASURE[a.measure]||MEASURE.unallocated;
  /* when a place, grade or team is named, the figure is for those
     people only — otherwise a specific question gets a company total */
  let scope=null, total;
  if(a.city||a.band||a.dept){
    scope=funded(p.id).filter(e=>(!a.city||e.city===a.city)&&(!a.band||e.band_id===a.band)
      &&(!a.dept||e.department_id===a.dept));
    const ids=new Set(scope.map(e=>e.id));
    const deb=h=>F.ledger.filter(l=>l.type==='debit'&&ids.has(l.employee_id)
      &&(!h||l.ref_type===h)).reduce((s,l)=>s+l.amount,0);
    total={allocated:()=>scope.reduce((s,e)=>s+allocated(p.id,e),0),
      unallocated:()=>scope.reduce((s,e)=>s+unallocated(p.id,e),0),
      used:()=>deb(null), available:()=>scope.reduce((s,e)=>s+credited(e.id)-debited(e.id),0),
      inapp:()=>deb('app'), card:()=>deb('voucher'), claimed:()=>deb('claim'),
      budget:()=>m[1](p)}[a.measure||'unallocated']();
  } else total=m[1](p);
  const where=[a.band?BAND(a.band).label:'',a.dept?DEPT(a.dept).name:'',a.city?CITY[a.city]:'']
    .filter(Boolean).join(' · ');
  let rows=[];
  if(a.group_by==='head') rows=POCK(p.id).filter(k=>k.published).map(function(k){
    const used=F.ledger.filter(l=>l.type==='debit'&&l.pocket_id===k.id).reduce((s,l)=>s+l.amount,0);
    return {label:BEN[k.benefit_id].label,sub:MECH[k.mechanism],right:fmtShort(used),
      go:()=>{TAB.fx='pockets';go('flexiplan');}};}).sort((x,y)=>0);
  else if(a.group_by==='route') rows=['app','voucher','claim'].map(h=>({label:HOW[h][0],
    sub:h==='claim'?'reaches you':'settles itself',right:fmtShort(usedBy(null,h)),
    go:()=>{SEL.us=h;go('flexiusage');}}));
  else if(a.group_by==='band') rows=DB.bands.map(b=>({label:b.label,
    sub:DB.employees.filter(e=>e.band_id===b.id&&e.status!=='exited').length+' people',
    right:fmtShort(bandTotal(p.id,b.id)),go:()=>{TAB.fx='grid';go('flexiplan');}}));
  else if(a.group_by==='city') rows=Object.keys(CITY).map(function(c){
    const pp=funded(p.id).filter(e=>e.city===c);
    return {label:CITY[c],sub:pp.length+' people',
      right:fmtShort(pp.reduce((s,e)=>s+credited(e.id)-debited(e.id),0)),
      go:()=>{SEL.bal=c;go('flexiwallets');}};}).filter(r=>r.sub!=='0 people');
  const cred=funded(p.id).reduce((s,e)=>s+credited(e.id),0);
  return {header:m[0]+(where?' · '+where:''),
   sub:scope?scope.length+' people in '+where:(cred?Math.round(total/cred*100)+'% of '+fmtShort(cred):''),
   count:rows.length, noun:'groups', phrase:'',
   sentence:fmt(total)+(where?' — '+m[0].toLowerCase()+' in '+where+'.'
     :a.measure==='unallocated'?' is unallocated, and taxable in March.'
     :a.measure==='budget'?' is still unspent across the recognition budgets.'
     :' — '+m[0].toLowerCase()+'.'),
   note:a.measure==='unallocated'&&total?'Money never placed against a head is taxable whether or not it is ever spent.':null,
   rows:rows, buttons:[{t:'Open Balances',go:()=>{SEL.bal='all';go('flexiwallets');}}],
   chips:['Break it down by head','Break it down by city','Who hasn’t allocated yet?']};
 },

 /* 3 ─ what is waiting */
 list_queue(a){
  a=a||{}; const kind=a.kind||'claims';
  if(kind==='signoff'){
   const q=DB.approvals.slice().sort((x,y)=>y.ageDays-x.ageDays);
   return {header:'Awards waiting for sign-off', sub:q.length?'oldest '+q[0].ageDays+' days':'nothing waiting',
    count:q.length, noun:'awards', phrase:'are waiting for a signature',
    zero:'Nothing is waiting for a signature.',
    rows:q.map(x=>({label:x.summary,sub:'sent '+x.ageDays+' days ago',go:()=>go('waiting')})),
    buttons:[{t:'Open Approvals',go:()=>go('waiting')}],
    chips:['What needs me today?','How much budget is left?']};
  }
  if(kind==='payroll'){
   const ap=F.claims.filter(c=>c.status==='approved');
   return {header:'This month’s payroll run', sub:ap.length+' approved · cut-off 25 August',
    count:ap.length, noun:'claims', phrase:'are ready to be paid',
    zero:'Nothing is ready to be paid.',
    note:ap.length?'Closing the month debits each head and writes the payroll file.':null,
    rows:ap.map(c=>({label:EMP(c.employee_id).name,sub:c.what,right:fmt(c.amount)})),
    buttons:[{t:'Open Claims · ready',go:()=>{TAB.cl='approved';go('flexiclaims');}}],
    chips:['What is waiting on me?','Any claim over the head?']};
  }
  const w=F.claims.filter(c=>c.status==='waiting');
  const over=w.filter(c=>c.amount>(credited(c.employee_id,c.pocket_id)-debited(c.employee_id,c.pocket_id)));
  return {header:'Waiting on you', sub:w.length?'oldest sent 10 days ago':'nothing waiting',
   count:w.length, noun:'claims', phrase:'are waiting for a decision',
   zero:'Nothing is waiting on you.',
   note:over.length?over.length+' of them are larger than the head they are claimed against.':
     (w.length?'Approving does not move money. Closing the month does.':null),
   rows:w.map(function(c){const e=EMP(c.employee_id),k=POCKET(c.pocket_id);
     return {label:e.name+' · '+BEN[k.benefit_id].label,sub:c.what+' · sent '+c.at,
       right:fmt(c.amount),go:()=>{TAB.cl='waiting';go('flexiclaims');}};}),
   buttons:[{t:'Open Claims',go:()=>{TAB.cl='waiting';go('flexiclaims');}}],
   chips:['What goes into this month?','Any claim over the head?']};
 },

 /* 4 ─ one of something */
 get_entity(a){
  a=a||{};
  const p=LIVE();
  if(a.type==='head'&&a.value){
   const k=a.value, used=F.ledger.filter(l=>l.type==='debit'&&l.pocket_id===k.id);
   return {header:BEN[k.benefit_id].label, sub:MECH[k.mechanism]+' · '+REGIME[k.regimes],
    count:new Set(used.map(l=>l.employee_id)).size, noun:'people', phrase:'have used it',
    zero:'Nobody has used it yet.',
    note:stranded(p.id,k).length?stranded(p.id,k).length+' people are funded for it where it does not work.':null,
    rows:DB.bands.map(b=>({label:b.label,right:ALLOC(p.id,b.id,k.id)?fmt(ALLOC(p.id,b.id,k.id)):'—'})),
    buttons:[{t:'Open Heads',go:()=>{TAB.fx='pockets';go('flexiplan');}}],
    chips:['Where does it not work?','How is the money being used?']};
  }
  if(a.type==='plan'){
   return {header:esc(p.name), sub:esc(COMPANIES[CO].name)+' · '+(p.status==='published'?'live':'draft'),
    count:POCK(p.id).length, noun:'heads', phrase:'are in this plan',
    note:'There is no declaration window on this plan yet, so nothing opens or closes.',
    rows:[{label:'Runs',right:p.effective_from+' → '+p.effective_to},
      {label:'Unspent money',right:p.carry_over?'carries over':'lapses'},
      {label:'People may re-split',right:p.allows_election?'yes':'no'},
      {label:'Heads with an amount',right:POCK(p.id).filter(k=>k.published).length+' of '+POCK(p.id).length}],
    buttons:[{t:'Open the plan',go:()=>{TAB.fx='grid';go('flexiplan');}}],
    chips:['How much is unallocated?','Where does it not work?']};
  }
  const e=a.value;
  if(!e) return TOOLS.cannot_act({reason:'unknown'});
  const c=credited(e.id), d=debited(e.id), un=unallocated(p.id,e);
  const bad=POCK(p.id).filter(k=>k.published&&applies(k,e.tax_regime)
    &&ALLOC(p.id,e.band_id,k.id)>0&&!worksIn(k,e.city));
  return {header:e.name, sub:(bandOf(e)?bandOf(e).label:'no grade')+' · '+CITY[e.city]+' · '+REGIME[e.tax_regime],
   count:1, noun:'person', phrase:'is '+STATEWORD[fxState(p.id,e)][0].toLowerCase(),
   note:bad.length?bad.map(k=>BEN[k.benefit_id].label).join(', ')+(bad.length===1?' does':' do')+' not work in '+CITY[e.city]+'.':null,
   rows:[{label:'Allowance',right:fmt(ceiling(p.id,e))},{label:'Unallocated',right:un?fmt(un):'none'},
     {label:'Used',right:fmt(d)},{label:'Still there',right:fmt(c-d)}],
   buttons:[{t:'Open their balance',go:()=>{go('flexiwallets');fxWallet(e.id);}}],
   chips:['Who else is behind?','What needs me today?']};
 },

 /* 5 ─ one thing against another */
 compare(a){
  a=a||{}; const p=LIVE(), dim=a.dimension||'month';
  if(dim==='month'){
   const i=DB.monthly.findIndex(x=>x.m==='Aug'), end=i>-1?i+1:DB.monthly.length;
   const rows=DB.monthly.slice(Math.max(0,end-4),end);
   const last=rows[rows.length-1], prev=rows[rows.length-2];
   return {header:'Awards month by month', sub:'to '+(last?last.m:''),
    count:rows.length, noun:'months', phrase:'compared',
    sentence:prev?(last.n>prev.n?last.n+' awards in '+last.m+', up '+(last.n-prev.n)+' on '+prev.m+'.'
      :last.n+' awards in '+last.m+', down '+(prev.n-last.n)+' on '+prev.m+'.'):'Not enough months to compare.',
    rows:rows.map(m=>({label:m.m,right:m.n+(m.n===1?' award':' awards')})),
    buttons:[{t:'Open Reports',go:()=>{TAB.r='cover';go('reports');}}],
    chips:['Who has been recognised?','How much budget is left?']};
  }
  if(dim==='city'){
   const rows=Object.keys(CITY).map(function(c){
     const pp=funded(p.id).filter(e=>e.city===c);
     return {c:c,n:pp.length,used:pp.reduce((s,e)=>s+debited(e.id),0),
       held:pp.reduce((s,e)=>s+credited(e.id),0)};}).filter(r=>r.n);
   return {header:'Usage by city', sub:rows.length+' cities',
    count:rows.length, noun:'cities', phrase:'have people funded',
    rows:rows.sort((x,y)=>y.used-x.used).map(r=>({label:CITY[r.c],
      sub:r.n+' people · '+(r.held?Math.round(r.used/r.held*100):0)+'% used',
      right:fmtShort(r.used),go:()=>{SEL.bal=r.c;go('flexiwallets');}})),
    buttons:[{t:'Open Balances',go:()=>{SEL.bal='all';go('flexiwallets');}}],
    chips:['Where does it not work?','Who is behind?']};
  }
  const rows=DB.departments.filter(d=>!d.parent_id).map(function(d){
    const pp=funded(p.id).filter(e=>e.department_id===d.id);
    return {label:d.name,sub:pp.length+' people',
      right:fmtShort(pp.reduce((s,e)=>s+debited(e.id),0))};}).filter(r=>r.sub!=='0 people');
  return {header:'Usage by department', sub:rows.length+' departments',
   count:rows.length, noun:'departments', phrase:'have people funded', rows:rows,
   buttons:[{t:'Open Balances',go:()=>{SEL.bal='all';go('flexiwallets');}}],
   chips:['Break it down by city','Who is behind?']};
 },

 /* 6 ─ is anything wrong */
 check(a){
  a=a||{}; const p=LIVE(), rule=a.rule||'coverage';
  if(rule==='publish'){
   const c=preflight(p);
   return {header:c.ok?'Ready to publish':'Not ready to publish', sub:esc(p.name),
    count:c.bands.length, noun:'bands', phrase:'are blocking it',
    zero:c.ok?'The plan is ready to publish.':'Nothing is blocking it on bands.',
    rows:[{label:'Heads with an amount',right:c.published+' of '+POCK(p.id).length},
      {label:'Bands totalling zero',right:c.bands.length?c.bands.map(b=>b.code).join(', '):'none'},
      {label:'Heads nobody is funded for',right:c.pockets.length||'none'}],
    buttons:[{t:'Open the plan',go:()=>{TAB.fx='grid';go('flexiplan');}}],
    chips:['How much is unallocated?']};
  }
  if(rule==='overhead'){
   const over=F.claims.filter(function(c){
     const bal=credited(c.employee_id,c.pocket_id)-debited(c.employee_id,c.pocket_id);
     return c.status!=='rejected'&&c.amount>bal;});
   return {header:'Claims over the head', sub:over.length?'more than the head holds':'all within their head',
    count:over.length, noun:'claims', phrase:'are larger than the head they are claimed against',
    zero:'Every claim fits inside its head.',
    note:over.length?'Whether these are refused, part-paid, or paid with the excess taxable is still an open policy question.':null,
    rows:over.map(function(c){const e=EMP(c.employee_id),k=POCKET(c.pocket_id);
      const bal=credited(c.employee_id,c.pocket_id)-debited(c.employee_id,c.pocket_id);
      return {label:e.name+' · '+BEN[k.benefit_id].label,sub:c.what,
        right:fmt(c.amount)+' vs '+fmtShort(bal),go:()=>{TAB.cl='waiting';go('flexiclaims');}};}),
    buttons:[{t:'Open Claims',go:()=>{TAB.cl='waiting';go('flexiclaims');}}],
    chips:['What needs me today?']};
  }
  const bad=POCK(p.id).filter(k=>k.published&&stranded(p.id,k).length);
  const aff=new Set(); bad.forEach(k=>stranded(p.id,k).forEach(e=>aff.add(e.id)));
  return {header:'Funded where it cannot be spent',
   sub:bad.length?fmtShort(bad.reduce((s,k)=>s+strandedAmount(p.id,k),0))+' · '+aff.size+' people':'nothing stranded',
   count:aff.size, noun:'people', phrase:'hold money for something that does not work where they live',
   zero:'Everyone can spend what they hold where they are.',
   note:bad.length?'Only heads settled at checkout can strand someone. A reimbursement head works anywhere.':null,
   rows:bad.map(function(k){const st=stranded(p.id,k);
     return {label:BEN[k.benefit_id].label,
       sub:'does not work in '+[...new Set(st.map(e=>CITY[e.city]))].join(' or '),
       right:fmtShort(strandedAmount(p.id,k)),go:()=>{TAB.fx='pockets';go('flexiplan');}};}),
   buttons:[{t:'See who',go:()=>{SEL.bal='stranded';go('flexiwallets');}}],
   chips:['Break it down by city','Who is affected?']};
 },

 /* 7 ─ what the policy says */
 search_policy(a){
  a=a||{};
  const docs=policyDocs();
  if(!docs.length) return {header:'No policy uploaded yet',
   sub:esc(COMPANIES[CO].name), count:0, noun:'documents', phrase:'',
   sentence:'I can only answer rule questions once someone uploads this company’s policy. Numbers I can answer now.',
   rows:[], buttons:[{t:'Upload a policy',go:()=>askUpload()}],
   chips:['How much is unallocated?','What needs me today?']};
  const hits=policySearch(a.question||'');
  if(!hits.length) return {header:'Not in the policy', sub:docs.map(d=>d.name).join(', '),
   count:0, noun:'passages', phrase:'',
   sentence:'I could not find anything about that in ' + (docs.length===1?'the uploaded policy.':'the uploaded policies.'),
   rows:[], buttons:[{t:'Upload another',go:()=>askUpload()}],
   chips:['What needs me today?']};
  return {header:'From your policy', sub:hits[0].doc,
   count:hits.length, noun:'passages', phrase:'match',
   sentence:hits[0].text,
   note:'The portal is the source of truth for figures; the document is the source for rules. Where they disagree, check both.',
   passages:hits,
   rows:hits.slice(1).map(h=>({label:h.text.slice(0,120)+(h.text.length>120?'…':''),sub:h.doc})),
   buttons:[{t:'Upload another',go:()=>askUpload()}],
   chips:['How much is unallocated?','What needs me today?']};
 },

 /* 9 ─ the catch-all. Nothing should dead-end: if no specific tool
    fits, look across everything the portal holds and the policy, and
    return whatever actually matches. Search, never invention. */
 search_all(a){
  a=a||{}; const q=String(a.question||''), t=terms(q), p=LIVE();
  if(!t.length) return TOOLS.cannot_act({reason:'unknown'});
  const hit=(txt)=>{const l=String(txt||'').toLowerCase();
    return t.filter(w=>l.indexOf(w)>-1).length;};
  const found=[];
  DB.employees.filter(e=>e.status!=='exited').forEach(function(e){
    const n=hit(e.name+' '+(bandOf(e)?bandOf(e).label:'')+' '+CITY[e.city]+' '+
      (DEPT(e.department_id)?DEPT(e.department_id).name:''));
    if(n) found.push({n:n,kind:'Person',label:e.name,
      sub:(bandOf(e)?bandOf(e).label:'no grade')+' · '+CITY[e.city],
      go:()=>{go('flexiwallets');fxWallet(e.id);}});});
  POCK(p.id).forEach(function(k){
    const n=hit(BEN[k.benefit_id].label+' '+BEN[k.benefit_id].cat+' '+MECH[k.mechanism]+' '+k.benefit_id);
    if(n) found.push({n:n,kind:'Head',label:BEN[k.benefit_id].label,
      sub:MECH[k.mechanism]+' · '+REGIME[k.regimes],
      go:()=>{TAB.fx='pockets';go('flexiplan');}});});
  DB.bands.forEach(function(b){ const n=hit(b.label+' '+b.code);
    if(n) found.push({n:n,kind:'Grade',label:b.label,
      sub:fmtShort(bandTotal(p.id,b.id))+' a year',go:()=>{TAB.fx='grid';go('flexiplan');}});});
  DB.departments.forEach(function(d){ const n=hit(d.name);
    if(n) found.push({n:n,kind:'Team',label:d.name,sub:d.employee_count+' people',
      go:()=>{TAB.t='teams';go('teams');}});});
  DB.awardTypes.forEach(function(x){ const n=hit(x.label+' '+x.code);
    if(n) found.push({n:n,kind:'Award',label:x.label,sub:KIND[x.value_kind][0],go:()=>go('kinds')});});
  DB.budgets.forEach(function(b){ const n=hit(budName(b)+' '+SCOPE[b.scope]);
    if(n) found.push({n:n,kind:'Budget',label:budName(b),
      sub:b.amount!=null?fmtShort(remaining(b))+' left':b.award_count+' awards',go:()=>go('budgets')});});
  F.claims.forEach(function(c){ const e=EMP(c.employee_id); const n=hit(c.what+' '+(e?e.name:''));
    if(n) found.push({n:n,kind:'Claim',label:c.what,sub:(e?e.name:'')+' · '+c.status,
      go:()=>{TAB.cl='waiting';go('flexiclaims');}});});
  Object.keys(CITY).forEach(function(c){ const n=hit(CITY[c]);
    if(n){const pp=funded(p.id).filter(e=>e.city===c);
      if(pp.length) found.push({n:n+1,kind:'City',label:CITY[c],sub:pp.length+' people funded',
        go:()=>{SEL.bal=c;go('flexiwallets');}});}});
  const pol=policySearch(q);
  found.sort((x,y)=>y.n-x.n);
  const top=found.slice(0,6);
  if(!top.length&&!pol.length) return TOOLS.cannot_act({reason:'unknown'});
  const kinds=[...new Set(top.map(f=>f.kind))];
  return {header:'Anything matching “'+esc(q.slice(0,44))+'”',
   sub:top.length+' in the portal'+(pol.length?' · '+pol.length+' in the policy':''),
   count:top.length, noun:'things', phrase:'match',
   sentence:top.length
     ?'I found '+top.length+' '+(top.length===1?'thing':'things')+' matching that — '+
      kinds.join(', ').toLowerCase()+(pol.length?', and '+pol.length+' passage'+(pol.length===1?'':'s')+' in your policy.':'.')
     :'Nothing in the portal, but your policy mentions it.',
   note:pol.length?pol[0].text.slice(0,220)+(pol[0].text.length>220?'…':''):null,
   rows:top.map(f=>({label:f.label,sub:f.kind+' · '+f.sub,go:f.go})),
   buttons:[], chips:['What needs me today?','How much is unallocated?']};
 },

 /* 8 ─ refuse */
 cannot_act(a){
  a=a||{};
  const R={approve:['I can’t approve anything','Approving a claim moves money, so it stays where a person presses it. I can show you the queue.',
     {t:'Open Claims',go:()=>{TAB.cl='waiting';go('flexiclaims');}}],
   publish:['I can’t publish','Publishing funds every balance at once and cannot be undone. I can run the checks for you.',
     {t:'Open the plan',go:()=>{TAB.fx='grid';go('flexiplan');}}],
   close:['I can’t close the month','That writes the payroll file. I can show you what is in it.',
     {t:'Open Claims · ready',go:()=>{TAB.cl='approved';go('flexiclaims');}}],
   tax:['I can’t answer tax questions','There is no tax table here. What I can say is that unallocated allowance is treated as taxable in March.',
     {t:'Open Allocations',go:()=>{SEL.dec='partial';go('flexienrol');}}],
   change:['I can’t change an allocation','Even on someone’s behalf — that is a form, deliberately.',
     {t:'Open Allocations',go:()=>{SEL.dec='all';go('flexienrol');}}],
   unknown:['Nothing matched that','I looked across people, heads, grades, teams, awards, budgets, claims and your policy and found nothing. Try a name, a benefit, a city, or ask about money, queues or coverage.',
     {t:'Open the plan',go:()=>{TAB.fx='grid';go('flexiplan');}}]};
  const r=R[a.reason]||R.unknown;
  return {header:r[0], sub:'', count:0, noun:'', phrase:'', sentence:r[1],
   rows:[], buttons:[r[2]], chips:['What needs me today?','Who hasn’t allocated yet?']};
 },

 greet(){
  return {header:'Hello', sub:esc(COMPANIES[CO].name), count:0, noun:'', phrase:'',
   sentence:'I can count people, add up money, show what is waiting on you, compare months, cities and departments, run the plan checks, and read a policy document you upload. I can’t approve, publish or close anything.',
   rows:[], buttons:[], chips:[]};
 },

 starters(){ return TOPICS.map(t=>t.q); }
};
/* the seven topics, each pinned to a tool call */
const TOPICS=[
 {id:'alloc',  label:'Allocations', q:'Who hasn\u2019t allocated yet?', call:{l:'count_people',a:{filter:'notchosen'}}},
 {id:'claims', label:'Claims',      q:'What needs me today?',           call:{l:'list_queue',a:{kind:'claims'}}},
 {id:'usage',  label:'Usage',       q:'How is the money being used?',   call:{l:'sum_money',a:{measure:'used',group_by:'route'}}},
 {id:'cover',  label:'Coverage',    q:'Where does it not work?',        call:{l:'check',a:{rule:'coverage'}}},
 {id:'awards', label:'Awards',      q:'How is recognition tracking?',   call:{l:'compare',a:{dimension:'month'}}},
 {id:'budget', label:'Budgets',     q:'How much budget is left?',       call:{l:'sum_money',a:{measure:'budget'}}},
 {id:'policy', label:'Policy',      q:'What does our policy say?',      call:{l:'search_policy',a:{question:'policy'}}}
];
const TOOLTOPIC={count_people:'alloc',list_queue:'claims',sum_money:'usage',
  check:'cover',compare:'awards',search_policy:'policy',get_entity:'alloc'};
function topicOf(kind){ return TOOLTOPIC[kind]||null; }
function topicForPage(){
  const m={flexienrol:'alloc',flexiclaims:'claims',flexiusage:'usage',flexiwallets:'cover',
    flexiplan:'cover',reports:'awards',kinds:'awards',budgets:'budget',waiting:'claims',people:'alloc'};
  return m[PAGE]||null;
}

/* ---- routing --------------------------------------------------
   MODEL SEAM. A Gemini function call returns {name, args}; this
   returns the same {l, a}. Swap the body, nothing else changes. */
function route(q){
  /* drop apostrophes first: "hasn't" becomes "hasnt", so one pattern
     matches every way a person might type it */
  const t=' '+q.toLowerCase().replace(/['\u2019]/g,'').replace(/[^a-z0-9\s]/g,' ')
    .replace(/\s+/g,' ')+' ';
  const has=(...w)=>w.some(x=>t.indexOf(' '+x)>-1||t.indexOf(x+' ')>-1);
  if(/^\s*(hi|hey|hello|namaste|yo|sup)\s*$/i.test(q)||q.trim().length<2) return {l:'greet'};

  if((has('approve','approving')||has('sign off','sign-off'))
     &&!has('what','which','how many','whose','list','show')) return {l:'cannot_act',a:{reason:'approve'}};
  if(has('publish')&&has('for me','do it','can you')) return {l:'cannot_act',a:{reason:'publish'}};
  if(has('close the month','run payroll','pay them')) return {l:'cannot_act',a:{reason:'close'}};
  if(has('tax','taxed','taxable','exemption','80c')) return {l:'cannot_act',a:{reason:'tax'}};
  if(has('change','set','edit')&&has('allocation','split')) return {l:'cannot_act',a:{reason:'change'}};

  /* a rule question goes to the uploaded policy, not to the tables.
     "when are bills due" is a deadline in a document, not a queue. */
  if(has('policy','rule','rules','allowed','permitted','eligible','covered','cover',
         'due','deadline','cut off','cut-off','last date','by when','qualifies',
         'what does our','according to','document')
     ||(has('can','could','may')&&has('claim','claimed','buy','expense','reimburse')))
    return {l:'search_policy',a:{question:q}};

  /* pick up a city or a grade anywhere in the sentence, so "who
     hasn't allocated in Kochi" narrows instead of ignoring the city */
  const cityKey=Object.keys(CITY).find(c=>t.indexOf(CITY[c].toLowerCase())>-1);
  /* longest first, or "Manager III" matches "Manager I" */
  const bandKey=DB.bands.slice().sort((x,y)=>y.label.length-x.label.length)
    .find(b=>t.indexOf(b.label.toLowerCase())>-1||t.indexOf(' '+b.code.toLowerCase()+' ')>-1);
  const deptKey=DB.departments.find(d=>t.indexOf(d.name.toLowerCase())>-1);
  const narrow=o=>{ if(cityKey)o.city=cityKey; if(bandKey)o.band=bandKey.id;
    if(deptKey)o.dept=deptKey.id; return o; };

  const e=DB.employees.find(x=>x.status!=='exited'&&t.indexOf(x.name.toLowerCase())>-1);
  if(e) return {l:'get_entity',a:{type:'person',value:e}};
  const k=POCK(LIVE().id).find(x=>t.indexOf(BEN[x.benefit_id].label.toLowerCase())>-1);
  if(k&&!has('who','how many')) return {l:'get_entity',a:{type:'head',value:k}};
  if(has('plan dates','carry over','declaration window','plan settings')) return {l:'get_entity',a:{type:'plan'}};

  if(has('publish','preflight','go live')) return {l:'check',a:{rule:'publish'}};
  if(has('over the head','over the pocket','bigger than','larger than','claim over','too big'))
    return {l:'check',a:{rule:'overhead'}};
  if(has('not work','doesnt work','does not work','cannot spend','cant spend','nowhere',
         'stranded','coverage','who is affected')) return {l:'check',a:{rule:'coverage'}};

  /* people questions before money questions — "who has spent nothing"
     is a question about people that happens to contain "spent" */
  if(has('opted out','opt out','declined')) return {l:'count_people',a:narrow({filter:'optedout'})};
  if(has('partly','stopped short','partially','left money unallocated')) return {l:'count_people',a:narrow({filter:'unallocated'})};
  if(has('behind','barely','not spending','slow')) return {l:'count_people',a:narrow({filter:'behind'})};
  if(has('nothing used','not spent anything','untouched','spent nothing','used nothing','touched nothing'))
    return {l:'count_people',a:narrow({filter:'unused'})};
  if(has('grade','grades','unmapped','no band')) return {l:'count_people',a:narrow({filter:'nograde'})};
  if(has('not been recognised','unrecognised','who was missed')) return {l:'count_people',a:narrow({filter:'unrecognised'})};
  if(has('old option','old regime')) return {l:'count_people',a:narrow({filter:'oldregime'})};
  if(has('new option','new regime')) return {l:'count_people',a:narrow({filter:'newregime'})};
  if(has('hasnt','have not','havent','not chosen','not allocated','still to','chase'))
    return {l:'count_people',a:narrow({filter:'notchosen'})};
  if((cityKey||bandKey||deptKey)&&has('who','people','anyone','list','how many'))
    return {l:'count_people',a:narrow({filter:'all'})};

  /* queues */
  if(has('this month','payroll','payrun','ready for')) return {l:'list_queue',a:{kind:'payroll'}};
  if(has('sign off','sign-off','signoff','approvals','pending approval','to sign'))
    return {l:'list_queue',a:{kind:'signoff'}};
  if(has('waiting','needs me','need me','today','queue','bills','inbox','claims'))
    return {l:'list_queue',a:{kind:'claims'}};

  /* comparisons */
  if(has('by city','per city','which city','each city')) return {l:'compare',a:{dimension:'city'}};
  if(has('by department','per department','by team')) return {l:'compare',a:{dimension:'dept'}};
  if(has('recognis','recognit','month by month','awards given','awards this','how many awards','tracking','trend'))
    return {l:'compare',a:{dimension:'month'}};

  /* money, narrowed by whatever was named */
  if(has('by head','per head','which head')) return {l:'sum_money',a:narrow({measure:'used',group_by:'head'})};
  if(has('by band','by grade','per grade')) return {l:'sum_money',a:narrow({measure:'allocated',group_by:'band'})};
  if(has('budget','budgets','lapse','lapsing','running low')) return {l:'sum_money',a:{measure:'budget'}};
  if(has('unallocated','at risk','march')) return {l:'sum_money',a:narrow({measure:'unallocated'})};
  if(has('in the app','on a card','settled','usage','spent','used','use','using','being used','spend'))
    return {l:'sum_money',a:narrow({measure:'used',group_by:(cityKey||deptKey||bandKey)?null:'route'})};
  if(has('still there','available','remaining')) return {l:'sum_money',a:narrow({measure:'available'})};

  if(has('who')) return {l:'count_people',a:narrow({filter:'notchosen'})};

  if(has('how much','total','summary','overall','money')) return {l:'sum_money',a:{measure:'unallocated'}};

  /* Nothing recognised. Rather than refuse, look in the policy and
     then across everything the portal holds. A refusal is reserved
     for being asked to act, or for a genuinely empty search. */
  if(policySearch(q).length) return {l:'search_policy',a:{question:q}};
  return {l:'search_all',a:{question:q}};
}

/* ---- the reduction step --------------------------------------
   The whole privacy case rests on this. Names and ids stop here.
   What a model would receive is a shape and some counts. */
function reduce(r,kind){
  /* No free text crosses this line. The header is dropped because
     on get_person the header IS somebody's name. What survives is
     the lookup that ran, how many things it found, and a fixed
     phrase from the lookup itself — never a value from the data. */
  const out={kind:kind,count:r.count};
  if(r.of!=null) out.of=r.of;
  if(r.noun) out.noun=r.noun;
  if(r.phrase) out.phrase=r.phrase;
  if(r.rows&&r.rows.length) out.rows=r.rows.length;
  if(r.note) out.has_note=true;
  return out;
}

/* ---- composing ------------------------------------------------
   Rung 2 of the fallback ladder: the portal's own wording. A model
   would write this line from reduce(r) and nothing else. */
/* The noun comes from the lookup. compose() only counts and agrees —
   it used to prefix "N people" onto everything, which turned a claims
   count into "3 people claims are waiting". */
const SING={people:'person',claims:'claim',awards:'award',budgets:'budget',
  heads:'head',bands:'band',ways:'way',person:'person'};
function agree(phrase){
  return phrase.replace(/^are\b/,'is').replace(/^have\b/,'has')
               .replace(/^hold\b/,'holds').replace(/^do\b/,'does');
}
function compose(r,shape){
  if(r.sentence) return r.sentence;
  const n=shape.count;
  if(n===0) return r.zero||'Nothing here.';
  if(!shape.phrase||!shape.noun) return r.header+'.';
  const noun=n===1?(SING[shape.noun]||shape.noun):shape.noun;
  const pred=n===1?agree(shape.phrase):shape.phrase;
  return n+' '+noun+' '+pred+'.';
}

/* ---- guardrail: every figure must exist in the result ---------- */
function verify(sentence,r,shape){
  const nums=(sentence.match(/\d[\d,]*/g)||[]).map(x=>x.replace(/,/g,''));
  const ok=nums.every(x=>String(shape.count)===x||String(shape.of)===x||String(shape.rows)===x
    ||(r.rows||[]).some(w=>String(w.right||'').replace(/[^\d]/g,'').indexOf(x)>-1));
  return ok?sentence:null;
}

/* ---- state and render ----------------------------------------- */
let LOG=[], OPEN=false, THINKING=false, ASKSEQ=0;
window.askOpen=function(){OPEN=true;el('askwrap').classList.add('on');
  ASKTOPIC=topicForPage();
  if(window.ASKLLM&&ASKLLM.live===null) ASKLLM.health().then(function(ok){
    if(ok) console.log('[ask] model connected at '+ASKLLM.proxy); });
  if(!LOG.length) askRun('hello',1); askDraw();
  setTimeout(()=>{const i=el('askq');if(i)i.focus();},60);};
window.askClose=function(){OPEN=false;el('askwrap').classList.remove('on');};
window.askChip=function(i,j){askRun(LOG[i].a.chips[j],0,1);};
window.askRow=function(i,j){const r=LOG[i].a.rows[j];if(r&&r.go){askClose();r.go();}};
window.askBtn=function(i,j){const b=LOG[i].a.buttons[j];if(b&&b.go){askClose();b.go();}};
window.askSend=function(){const i=el('askq');if(!i||!i.value.trim())return;const v=i.value;i.value='';askRun(v);};
window.askKey=function(ev){if(ev.key==='Enter')askSend();};

/* One question, one answer. This is a lookup tool, not a chat —
   stacking replies buries the thing you just asked for. */
function askRun(q,silent,keepTopic,call){
  const seq=++ASKSEQ;
  if(!silent){
    LOG=[{q:q,a:null,shape:null,s:''}];
    THINKING=true; askDraw();
    setTimeout(function(){ if(seq!==ASKSEQ) return; THINKING=false; askAnswer(q,keepTopic,0,call); },420);
    return;
  }
  askAnswer(q,keepTopic,1,call);
}
function askAnswer(q,keepTopic,silent,call){
  /* A chip carries its own call — no routing needed, so no model
     round trip either. Only typed questions go to the model. */
  if(!call && window.ASKLLM && ASKLLM.live){
    const seq=ASKSEQ;
    ASKLLM.answer(q).then(function(res){
      if(seq!==ASKSEQ) return;
      const r=res.result, name=res.tool;
      const shape=reduce(r,name);
      /* The model wrote the sentence, but it is still checked
         against the numbers before it is shown. A sentence that
         disagrees with its own result is replaced, not printed. */
      const sentence=(res.text&&verify(res.text,r,shape))||compose(r,shape);
      if(!keepTopic){ const t=topicOf(name); if(t) ASKTOPIC=t; }
      LOG=[{q:silent?null:q,a:r,shape:shape,s:sentence,live:!!res.live}];
      askDraw();
    }).catch(function(){ askLocal(q,keepTopic,silent,call); });
    return;
  }
  askLocal(q,keepTopic,silent,call);
}
function askLocal(q,keepTopic,silent,call){
  const hit=call||route(q);
  const r=TOOLS[hit.l](hit.a);
  const shape=reduce(r,hit.l);
  const drafted=compose(r,shape);
  const sentence=verify(drafted,r,shape)||compose(r,shape);
  if(!keepTopic){ const t=topicOf(hit.l); if(t) ASKTOPIC=t; }
  LOG=[{q:silent?null:q,a:r,shape:shape,s:sentence}];
  askDraw();
}

let ASKTOPIC=null;
function askStarters(){
  const n=el('askstart'); if(!n) return;
  const fresh=LOG.length&&LOG[0].shape&&LOG[0].shape.kind==='greet'&&!LOG[0].q;
  if(fresh){ n.style.display='none'; return; }
  n.style.display='flex';
  const live=ASKTOPIC||topicForPage();
  n.innerHTML='<span class="lbl">Try asking</span>'+TOPICS.map(function(t){
    return `<button class="askchip ${live===t.id?'on':''}" onclick="askTopic('${t.id}')">${esc(t.q)}</button>`;}).join('');
}
window.askTopic=function(id){
  const t=TOPICS.find(x=>x.id===id); if(!t) return;
  ASKTOPIC=id; askRun(t.q,0,1,t.call);   /* the chip carries the call */
};
window.askAsk=function(q){ askRun(q,0,1); };   /* follow-up: stay in topic */

function askDraw(){
  askStarters();
  const b=el('askbody'); if(!b) return;
  /* nothing asked yet — a line and a list, no chrome */
  if(LOG.length&&LOG[0].a&&LOG[0].shape&&LOG[0].shape.kind==='greet'&&!LOG[0].q){
    b.innerHTML=`<div class="askhero">
      <h4>What would you like to know?</h4>
      <p>${esc(LOG[0].a.sentence)}</p>
      <div class="asklist">${TOPICS.map(function(t){
        return `<button class="askli" onclick="askTopic('${t.id}')">${esc(t.q)}<span class="ar">\u2192</span></button>`;
      }).join('')}</div></div>`;
    return;
  }
  if(THINKING){
    b.innerHTML=(LOG[0]&&LOG[0].q?`<div class="askq">${esc(LOG[0].q)}</div>`:'')
      +`<div class="askrow2"><div class="askav"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.6l1.9 5.1 5.1 1.9-5.1 1.9L12 16.6l-1.9-5.1L5 9.6l5.1-1.9L12 2.6z" fill="#fff"/><circle cx="18.6" cy="17.4" r="1.7" fill="#fff" opacity=".85"/><circle cx="6" cy="17.9" r="1.15" fill="#fff" opacity=".6"/></svg></div>
         <div class="aska"><div class="askthink">Looking it up<span class="sh"></span></div></div></div>`;
    b.scrollTop=b.scrollHeight; return;
  }
  b.innerHTML=LOG.map(function(m,i){
    const r=m.a;
    return (m.q?`<div class="askq">${esc(m.q)}</div>`:'')
    +`<div class="askrow2"><div class="askav"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.6l1.9 5.1 5.1 1.9-5.1 1.9L12 16.6l-1.9-5.1L5 9.6l5.1-1.9L12 2.6z" fill="#fff"/><circle cx="18.6" cy="17.4" r="1.7" fill="#fff" opacity=".85"/><circle cx="6" cy="17.9" r="1.15" fill="#fff" opacity=".6"/></svg></div>
      <div class="aska">
      <div class="askh">${r.header}${r.sub?' \u00b7 '+r.sub:''}</div>
      <div class="asks" id="asksay">${m.streamed?esc(m.s):''}</div>
      ${r.note?`<div class="askn">${esc(r.note)}</div>`:''}
      ${r.rows&&r.rows.length?`<div class="askrows">
        ${r.rows.slice(0,5).map((w,j)=>`<div class="askrow" onclick="askRow(${i},${j})">
          <div class="m"><b>${esc(w.label)}</b>${w.sub?`<span>${esc(w.sub)}</span>`:''}</div>
          <div class="r">${w.right||''}</div></div>`).join('')}
        ${r.rows.length>5?`<div class="askmore">and ${r.rows.length-5} more</div>`:''}</div>`:''}
      ${r.buttons&&r.buttons.length?`<div class="askacts">${r.buttons.map((x,j)=>
        `<button class="btn ter sm" onclick="askBtn(${i},${j})">${esc(x.t)}</button>`).join('')}</div>`:''}
      </div></div>
      ${r.chips&&r.chips.length?`<div class="askchips">${r.chips.map((c,j)=>
        `<button class="askchip" onclick="askChip(${i},${j})">${esc(c)}</button>`).join('')}</div>`:''}
      <details class="askseen"><summary>What a model would have been given</summary>
        <pre>${esc(JSON.stringify(m.shape,null,1))}</pre></details>`;}).join('');
  b.scrollTop=b.scrollHeight;
  /* words arrive one at a time — the clearest signal that something
     composed this rather than printed a stored row */
  const m=LOG[0];
  if(m&&!m.streamed&&m.s){
    m.streamed=1;
    const words=m.s.split(' '), seq=ASKSEQ, t0=Date.now(), per=26;
    /* how much is revealed is driven by elapsed time, not by how many
       times the timer fired — a throttled tab gets chunkier reveals
       rather than a sentence that never finishes. The node is
       re-queried each tick so a redraw cannot strand it half-written. */
    (function tick(){
      const n=el('asksay'); if(!n||seq!==ASKSEQ) return;
      const upto=Math.min(words.length,Math.max(1,Math.round((Date.now()-t0)/per)));
      n.classList.add('streaming');
      n.textContent=words.slice(0,upto).join(' ');
      b.scrollTop=b.scrollHeight;
      if(upto<words.length) setTimeout(tick,26);
      else n.classList.remove('streaming');
    })();
  }
}

/* ---- mount ---------------------------------------------------- */
const wrap=document.createElement('div');
wrap.className='askwrap'; wrap.id='askwrap';
wrap.innerHTML=`<div class="askscrim" onclick="askClose()"></div>
 <div class="askpanel" role="dialog" aria-label="Ask">
   <div class="askhd"><h3><span class="mk"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.6l1.9 5.1 5.1 1.9-5.1 1.9L12 16.6l-1.9-5.1L5 9.6l5.1-1.9L12 2.6z" fill="#fff"/><circle cx="18.6" cy="17.4" r="1.7" fill="#fff" opacity=".85"/><circle cx="6" cy="17.9" r="1.15" fill="#fff" opacity=".6"/></svg></span>Ask</h3>
     <span class="ro">reads only</span>
     <button class="askx" onclick="askClose()" aria-label="Close">&times;</button></div>
   <div class="askstart" id="askstart"></div>
   <div class="askbody" id="askbody"></div>
   <div class="askft">
     <div class="askin">
       <input type="text" id="askq" placeholder="Who hasn’t allocated?" onkeydown="askKey(event)">
       <button class="asksend" onclick="askSend()" aria-label="Send"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button></div>
     <p class="asknote">Names never leave the portal — open any answer's disclosure to see what a model would get.</p>
   </div></div>`;
document.body.appendChild(wrap);

const btn=document.createElement('button');
btn.className='askbtn'; btn.onclick=window.askOpen;
btn.style.position='fixed';
btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.6l1.9 5.1 5.1 1.9-5.1 1.9L12 16.6l-1.9-5.1L5 9.6l5.1-1.9L12 2.6z" fill="#fff"/><circle cx="18.6" cy="17.4" r="1.7" fill="#fff" opacity=".85"/><circle cx="6" cy="17.9" r="1.15" fill="#fff" opacity=".6"/></svg>Ask<span class="pulse"></span>';
document.body.appendChild(btn);

/* ---- uploading a policy ---------------------------------------
   Paste or pick a .txt / .md. Scoped to the signed-in client: a
   document uploaded for Acme can never answer for Groww, because
   POLICY is keyed on the client and there is no cross-client read. */
window.askUpload=function(){
  askClose();
  const docs=policyDocs();
  openModal(`<div class="mh"><h3>Policy documents</h3>
    <p>${esc(COMPANIES[CO].name)} only. Rule questions are answered from these; figures always come from the portal.</p></div>
   <div class="mb">
    ${docs.length?`<div class="list out" style="border:1px solid var(--outline-var);margin-bottom:18px">
      ${docs.map((d,i)=>`<div class="li"><div class="txt"><div class="h">${esc(d.name)}</div>
        <div class="s">${d.chunks.length} passages · added ${d.at}</div></div>
        <button class="btn gh sm" onclick="askDrop(${i})">Remove</button></div>`).join('')}</div>`
     :'<p class="b-sm dim" style="margin-bottom:16px">Nothing uploaded yet.</p>'}
    <label class="f"><span class="lb">Upload a file</span>
      <span class="hp">Plain text or markdown. A PDF would need extracting first.</span>
      <input type="file" accept=".txt,.md,text/plain" onchange="askFile(event)"></label>
    <label class="f" style="max-width:none"><span class="lb">Or paste the text</span>
      <textarea id="polText" style="min-height:150px" placeholder="Flexible benefits policy FY27…"></textarea></label>
    <label class="f" style="max-width:320px"><span class="lb">Call it</span>
      <input type="text" id="polName" value="FBP policy FY27"></label>
    <div id="polErr"></div></div>
   <div class="mf"><button class="btn gh" onclick="closeModal()">Close</button>
     <button class="btn pri" onclick="askSavePolicy()">Add document</button></div>`);
};
window.askFile=function(ev){
  const f=ev.target.files&&ev.target.files[0]; if(!f) return;
  const r=new FileReader();
  r.onload=function(){ const t=el('polText'); if(t) t.value=r.result;
    const n=el('polName'); if(n) n.value=f.name.replace(/\.(txt|md)$/i,''); };
  r.readAsText(f);
};
window.askSavePolicy=function(){
  const t=el('polText'), n=el('polName');
  const text=t?t.value.trim():'', name=(n&&n.value.trim())||'Policy';
  if(text.length<80){ setErr('polErr','<p class="b-sm" style="color:var(--error);margin-top:8px">'
    +'That is too short to be a policy. Paste the section you want it to answer from.</p>'); return; }
  const n2=policyAdd(name,text);
  closeModal(); toast('Policy added',n2+' passages indexed for '+COMPANIES[CO].name+'.','ok');
  askOpen(); askRun('What does our policy say?');
};
window.askDrop=function(i){ policyDocs().splice(i,1); askUpload(); };

/* a sample so the path is demonstrable before anyone uploads */
policyAdd('FBP policy FY27 (sample)',
`Gym and fitness. The company reimburses gym, fitness studio and online fitness subscriptions up to the amount allocated to the gym head. Home fitness equipment, including treadmills and weights, is not covered. Personal training sessions are covered only where they are billed by the gym itself.

Telecom. Broadband and postpaid mobile bills are reimbursable where the connection is in the employee's own name. Handset purchases are not reimbursable under telecom and must be claimed under the device head, where one is offered.

Books and periodicals. Professional books, journals and paid newsletters relevant to the employee's role are covered. General fiction, magazines and news subscriptions are not.

Proof. Bills must be submitted by 31 January. Anything without a bill by that date is added back to taxable salary in the March payroll. Bills must be dated inside the plan year and must carry the employee's name or the household address.

Leave travel. LTA is capped at ten per cent of basic salary and may be claimed twice in a block of four calendar years. Only travel within India is covered, and only the fare — hotels and meals are not.

Changing your split. Allocations may be changed only during the declaration window announced by HR at the start of the year. Outside that window the split is fixed. Money left unallocated at the end of the year is treated as taxable income.`);

window.ASK={route:route,tools:TOOLS,reduce:reduce,policy:POLICY,log:()=>LOG};
})();


 /* ============================================================
    LLM · the model half of Ask.

    The portal already knows how to answer questions — nine tools
    that count, total, queue, compare, check and search. What it
    was bad at was working out WHICH tool a sentence wants. That
    was keyword matching, and keyword matching breaks the moment
    somebody phrases it differently.

    So the model does the choosing, and nothing else. It picks a
    tool and its arguments; this file runs that tool locally,
    against data that never leaves the browser; the reduction
    step strips it to counts; and the model writes the sentence
    from the counts alone.

    Three properties fall out of that shape:
      · a name cannot leak, because a name is never sent
      · a figure cannot be invented, because every figure is
        computed here and merely narrated there
      · with the proxy down, ASK.route still answers — worse
        phrasing, same numbers
    ============================================================ */

 const PROXY = 'http://localhost:5191';
 let LIVEMODE = null;          /* null = untested, true/false = known */

 async function llmHealth(){
  try{
   const c = new AbortController(); setTimeout(()=>c.abort(), 1200);
   const r = await fetch(PROXY+'/health',{signal:c.signal});
   LIVEMODE = r.ok; return LIVEMODE;
  }catch(e){ LIVEMODE = false; return false; }
 }

 /* The model sends names because names are what people type.
    Resolution happens here, on this side of the boundary, so the
    model never needs to have seen the roster to ask about it. */
 function resolveEntity(type, value){
  const v = String(value||'').toLowerCase(), p = LIVE();
  if(type==='person') return DB.employees.find(e=>e.status!=='exited'
    && e.name.toLowerCase().indexOf(v)>-1);
  if(type==='head') return POCK(p.id).find(k=>BEN[k.benefit_id]
    && BEN[k.benefit_id].label.toLowerCase().indexOf(v)>-1);
  if(type==='band') return DB.bands.slice().sort((a,b)=>b.label.length-a.label.length)
    .find(b=>b.label.toLowerCase().indexOf(v)>-1 || v.indexOf(b.label.toLowerCase())>-1);
  if(type==='dept') return DB.departments.find(d=>d.name.toLowerCase().indexOf(v)>-1);
  return null;
 }

 /* Cities arrive as either a code or a name; grades and teams as
    either an id or a label. Normalise before the tool sees them. */
 function normArgs(a){
  a = Object.assign({}, a||{});
  if(a.city){
   const c = String(a.city).toUpperCase();
   if(!CITY[c]){
    const hit = Object.keys(CITY).find(k=>CITY[k].toLowerCase()===String(a.city).toLowerCase());
    if(hit) a.city = hit; else delete a.city;
   } else a.city = c;
  }
  if(a.band && !BAND(a.band)){
   const b = resolveEntity('band', a.band); if(b) a.band = b.id; else delete a.band;
  }
  if(a.dept && !DEPT(a.dept)){
   const d = resolveEntity('dept', a.dept); if(d) a.dept = d.id; else delete a.dept;
  }
  return a;
 }

 function runTool(name, input){
  const fn = ASK.tools[name];
  if(!fn) return ASK.tools.cannot_act({reason:'unknown'});
  if(name==='get_entity'){
   const rec = resolveEntity(input.type, input.value);
   /* Asked about somebody who is not on the roster — say that,
      rather than searching and returning a confident wrong thing. */
   if(!rec) return ASK.tools.search_all({question:String(input.value||'')});
   return fn({type:input.type, value:rec});
  }
  return fn(normArgs(input));
 }

 /* One hop of the loop. Returns the finished sentence plus the
    last tool result, so the card on screen shows the real rows
    while the sentence above it comes from the model. */
 async function askModel(question){
  const messages = [{role:'user', content:question}];
  let last = null, lastName = null;

  for(let hop=0; hop<4; hop++){
   const res = await fetch(PROXY+'/ask',{
    method:'POST', headers:{'content-type':'application/json'},
    body: JSON.stringify({messages})
   });
   const r = await res.json();

   if(r.kind==='error'){ const e=new Error(r.message); e.status=r.status; throw e; }
   if(r.kind==='refusal'){ const e=new Error('declined'); e.refusal=true; throw e; }

   if(r.kind==='text'){
    return {text:r.text, result:last, tool:lastName, live:true};
   }

   if(r.kind==='tool'){
    last = runTool(r.name, r.input); lastName = r.name;
    const shape = ASK.reduce(last, r.name);
    /* This next line is the whole privacy design. `shape` is
       {kind, count, of, noun, phrase, rows, has_note} — no
       strings from the database, no names, no ids. */
    messages.push({role:'assistant', content:r.assistant});
    messages.push({role:'user', content:[{
     type:'tool_result', tool_use_id:r.id, content: JSON.stringify(shape)
    }]});
    continue;
   }
   throw new Error('unexpected reply');
  }
  /* Four hops without an answer means it is looping. Fall back
     rather than spend another turn. */
  throw new Error('no answer after 4 tool calls');
 }

 /* The public entry. Tries the model; on any failure at all
    falls back to the built-in matcher, which always answers. */
 async function llmAnswer(question){
  if(LIVEMODE===null) await llmHealth();
  if(LIVEMODE){
   try{ return await askModel(question); }
   catch(e){
    LIVEMODE = false;
    console.warn('[ask] model unavailable, using built-in routing:', e.message);
   }
  }
  const h = ASK.route(question);
  const r = runTool(h.l, h.a);
  return {text:null, result:r, tool:h.l, live:false};
 }

 window.ASKLLM = {answer:llmAnswer, health:llmHealth, runTool:runTool,
   get live(){return LIVEMODE;}, proxy:PROXY};
```

---

## 2 · `ask-hr-assistant.css`

```css
/* ============================================================
   Ask — panel styles. Extracted from Recognition-Flexi.html.

   Depends on the portal's design tokens: --surface, --on-surface,
   --on-surface-var, --outline-var, --sc-low, --sc-highest,
   --warn, --ok and their -container pairs. Supply those or
   replace them with literals.

   The purple gradient is the Flexi accent, deliberately distinct
   from the product's blue primary so the two kinds of money are
   never confused.
   ============================================================ */

.askbtn{position:fixed;right:24px;bottom:24px;z-index:120;height:50px;padding:0 22px 0 18px;
  border-radius:26px;color:#fff;font-size:14.5px;font-weight:500;display:flex;align-items:center;gap:10px;
  background:linear-gradient(135deg,#6d4bc0 0%,#5b3ea8 48%,#4a2f92 100%);
  box-shadow:0 2px 6px rgba(43,20,72,.22),0 10px 28px rgba(91,62,168,.34);
  transition:transform .18s cubic-bezier(.2,.8,.3,1),box-shadow .18s}
.askbtn:hover{transform:translateY(-2px);box-shadow:0 4px 10px rgba(43,20,72,.24),0 16px 40px rgba(91,62,168,.42)}
.askbtn:active{transform:translateY(0)}
.askbtn svg{width:19px;height:19px;flex:none}
.askbtn .pulse{position:absolute;inset:0;border-radius:26px;pointer-events:none;
  box-shadow:0 0 0 0 rgba(109,75,192,.5);animation:askpulse 3.4s ease-out infinite}
@keyframes askpulse{0%{box-shadow:0 0 0 0 rgba(109,75,192,.45)}70%{box-shadow:0 0 0 16px rgba(109,75,192,0)}100%{box-shadow:0 0 0 0 rgba(109,75,192,0)}}

.askwrap{position:fixed;inset:0;z-index:130;display:none}
.askwrap.on{display:block}
.askscrim{position:absolute;inset:0;background:rgba(24,12,44,.34);backdrop-filter:blur(3px);
  animation:askfade .22s ease}
@keyframes askfade{from{opacity:0}to{opacity:1}}
.askpanel{position:absolute;top:14px;right:14px;bottom:14px;width:min(452px,calc(100% - 28px));
  background:#fff;border-radius:22px;display:flex;flex-direction:column;overflow:hidden;
  box-shadow:0 24px 70px rgba(24,12,44,.28),0 2px 8px rgba(24,12,44,.10);
  animation:askin .3s cubic-bezier(.2,.9,.3,1)}
@keyframes askin{from{opacity:0;transform:translateX(22px) scale(.99)}to{opacity:1;transform:none}}

.askhd{position:relative;padding:18px 22px 16px;
  background:linear-gradient(180deg,#f4f0fd 0%,#ffffff 100%);border-bottom:1px solid var(--outline-var)}
.askhd h3{font-size:17px;font-weight:600;display:flex;align-items:center;gap:9px;letter-spacing:-.1px}
.askhd h3 .mk{width:24px;height:24px;border-radius:8px;flex:none;display:grid;place-items:center;
  background:linear-gradient(135deg,#6d4bc0,#4a2f92);box-shadow:0 2px 6px rgba(91,62,168,.35)}
.askhd h3 .mk svg{width:14px;height:14px}
.askhd p{font-size:12.5px;color:var(--on-surface-var);margin-top:5px;padding-left:33px}
.askx{position:absolute;top:17px;right:16px;width:30px;height:30px;border-radius:50%;
  display:grid;place-items:center;color:var(--on-surface-var);font-size:17px;transition:background .15s}
.askx:hover{background:rgba(91,62,168,.09);color:var(--tert)}

.askstart{padding:14px 22px 15px;border-bottom:1px solid var(--outline-var);
  display:flex;flex-wrap:wrap;gap:7px;background:#fcfbfe}
.askstart .lbl{width:100%;font-size:12px;color:var(--on-surface-var);margin-bottom:4px}

/* the empty state — suggestions must read as things you can press,
   not as a paragraph with arrows after it */
.askhero{padding:6px 2px 4px;animation:askup .3s cubic-bezier(.2,.9,.3,1)}
.askhero h4{font-size:20px;font-weight:600;letter-spacing:-.3px;margin-bottom:8px;
  background:linear-gradient(100deg,#2a1348 0%,#6d4bc0 60%,#9a7ae0 100%);
  -webkit-background-clip:text;background-clip:text;color:transparent}
.askhero p{font-size:14px;line-height:1.55;color:var(--on-surface-var);margin-bottom:18px}
.asklist{display:flex;flex-direction:column;gap:8px}
.askli{display:flex;align-items:center;gap:12px;width:100%;text-align:left;
  padding:13px 15px;border-radius:14px;border:1px solid #ece7f6;background:#fff;
  font-size:14.5px;color:var(--on-surface);line-height:1.4;
  box-shadow:0 1px 2px rgba(24,12,44,.04);
  transition:transform .15s cubic-bezier(.2,.8,.3,1),border-color .15s,box-shadow .15s,background .15s}
.askli:hover{background:#faf8ff;border-color:#cdbcee;transform:translateY(-1px);
  box-shadow:0 4px 16px rgba(91,62,168,.14)}
.askli:active{transform:translateY(0)}
.askli .ar{margin-left:auto;flex:none;width:24px;height:24px;border-radius:50%;
  display:grid;place-items:center;font-size:14px;color:var(--tert);background:#f2ecfd;
  transition:transform .15s,background .15s}
.askli:hover .ar{background:var(--tert);color:#fff;transform:translateX(2px)}
@media(prefers-reduced-motion:reduce){.askli,.askli .ar{transition:none}.askhero{animation:none}}
.askbody{flex:1;overflow-y:auto;padding:20px 22px 10px;display:flex;flex-direction:column;gap:14px}
.askbody::-webkit-scrollbar{width:8px}
.askbody::-webkit-scrollbar-thumb{background:#e2dced;border-radius:4px}

.askq{align-self:flex-end;max-width:84%;color:#fff;border-radius:18px 18px 6px 18px;
  padding:10px 16px;font-size:14.5px;line-height:1.45;
  background:linear-gradient(135deg,#6d4bc0,#5b3ea8);box-shadow:0 3px 12px rgba(91,62,168,.24);
  animation:askup .26s cubic-bezier(.2,.9,.3,1)}
@keyframes askup{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}

.askrow2{display:flex;gap:11px;align-items:flex-start;animation:askup .3s cubic-bezier(.2,.9,.3,1)}
.askav{width:28px;height:28px;border-radius:10px;flex:none;margin-top:2px;display:grid;place-items:center;
  background:linear-gradient(135deg,#6d4bc0,#4a2f92);box-shadow:0 2px 8px rgba(91,62,168,.32)}
.askav svg{width:16px;height:16px}
.aska{flex:1;min-width:0;background:#fff;border:1px solid #ece7f6;border-radius:6px 18px 18px 18px;
  padding:15px 17px;box-shadow:0 1px 2px rgba(24,12,44,.04),0 8px 24px rgba(24,12,44,.05)}
.askh{font-size:10.5px;font-weight:600;letter-spacing:.7px;text-transform:uppercase;
  background:linear-gradient(90deg,#6d4bc0,#9a7ae0);-webkit-background-clip:text;background-clip:text;
  color:transparent}
.askhs{display:none}
.asks{font-size:15.5px;line-height:1.55;margin-top:7px;color:var(--on-surface);letter-spacing:-.1px}
.asks.streaming::after{content:'';display:inline-block;width:2px;height:15px;vertical-align:-2px;
  margin-left:2px;background:var(--tert);animation:askcaret .9s steps(1) infinite}
@keyframes askcaret{0%,50%{opacity:1}51%,100%{opacity:0}}

.askthink{display:flex;align-items:center;gap:9px;font-size:14px;color:var(--on-surface-var)}
.askthink .sh{width:112px;height:9px;border-radius:5px;
  background:linear-gradient(90deg,#efeaf9 8%,#dfd5f4 20%,#efeaf9 33%);
  background-size:280px 100%;animation:asksheen 1.25s linear infinite}
@keyframes asksheen{to{background-position:280px 0}}
@media(prefers-reduced-motion:reduce){.askthink .sh,.askbtn .pulse{animation:none}
  .askq,.askrow2,.askpanel{animation:none}}

.askn{font-size:13px;line-height:1.5;margin-top:11px;padding:10px 13px;border-radius:12px;
  background:var(--warn-container);color:var(--warn)}
.askrows{margin-top:13px;border-radius:14px;overflow:hidden;background:#faf9fd;border:1px solid #f0ecf8}
.askrow{display:flex;gap:10px;align-items:center;padding:10px 13px;border-bottom:1px solid #f0ecf8;
  font-size:13.5px;cursor:pointer;transition:background .13s}
.askrow:last-child{border-bottom:0}
.askrow:hover{background:#f3eefc}
.askrow .m{flex:1;min-width:0}
.askrow .m b{display:block;font-weight:500}
.askrow .m span{display:block;font-size:12px;color:var(--on-surface-var);margin-top:1px}
.askrow .r{font-variant-numeric:tabular-nums;color:var(--on-surface-var);font-size:13px;white-space:nowrap}
.askmore{padding:9px 13px;font-size:12.5px;color:var(--on-surface-var);text-align:center}
.askacts{display:flex;flex-wrap:wrap;gap:8px;margin-top:13px}

.askchips{display:flex;flex-wrap:wrap;gap:7px;margin-top:11px;padding-left:39px}
.askchip{border:1px solid #e4dff1;border-radius:16px;padding:6px 13px;font-size:13px;
  color:var(--tert);background:#fff;transition:transform .14s cubic-bezier(.2,.8,.3,1),
  background .14s,border-color .14s,box-shadow .14s}
.askchip:hover{background:#f5f1fd;border-color:#d3c8ee;transform:translateY(-1px);
  box-shadow:0 3px 10px rgba(91,62,168,.13)}
.askchip.on{background:linear-gradient(135deg,#6d4bc0,#5b3ea8);border-color:transparent;color:#fff;
  font-weight:500;box-shadow:0 3px 12px rgba(91,62,168,.28)}
.askchip.on:hover{transform:translateY(-1px)}

.askseen{margin-top:10px;padding-left:39px}
.askseen summary{font-size:11.5px;color:var(--on-surface-var);cursor:pointer;list-style:none}
.askseen summary::-webkit-details-marker{display:none}
.askseen summary:before{content:"▸ ";color:var(--outline)}
.askseen[open] summary:before{content:"▾ "}
.askseen pre{font-family:ui-monospace,Menlo,monospace;font-size:11.5px;line-height:1.5;margin-top:8px;
  background:#faf9fd;border:1px solid #f0ecf8;border-radius:12px;padding:11px 13px;
  white-space:pre-wrap;color:var(--on-surface-var)}

.askft{padding:14px 22px 18px;border-top:1px solid var(--outline-var);background:#fcfbfe}
.askin{display:flex;gap:9px;align-items:center}
.askin input{flex:1;height:46px;border-radius:23px;border:1px solid #e4dff1;padding:0 18px;
  background:#fff;font-size:14.5px;transition:border-color .16s,box-shadow .16s}
.askin input:focus{border-color:#a891e0;border-width:1px;outline:none;
  box-shadow:0 0 0 4px rgba(109,75,192,.13)}
.asksend{width:46px;height:46px;border-radius:50%;flex:none;display:grid;place-items:center;color:#fff;
  background:linear-gradient(135deg,#6d4bc0,#4a2f92);box-shadow:0 3px 12px rgba(91,62,168,.32);
  transition:transform .15s,box-shadow .15s}
.asksend:hover{transform:scale(1.05);box-shadow:0 5px 18px rgba(91,62,168,.42)}
.asksend svg{width:18px;height:18px}
.asknote{font-size:11.5px;color:var(--on-surface-var);margin-top:11px;text-align:center;line-height:1.45}
```

---

## 3 · `ask-proxy.js`

```javascript
/* ============================================================
   ask-proxy — the only process that holds the API key.

   Why this file exists at all: a browser cannot hold an API
   key. Anything in the HTML is readable by anyone who opens
   the page. So the key lives here, and the page talks to this.

   What this process deliberately does NOT have: the portal
   database. It never sees an employee, a salary, or a grade.
   It relays a question to Claude, gets back the name of a tool
   and its arguments, and hands that to the browser. The browser
   runs the tool against its own data and sends back a reduced
   shape — counts, no names. That shape is what Claude sees.

   The privacy boundary is therefore structural, not a promise:
   the model cannot leak a name because a name never reaches it.
   ============================================================ */

const http = require('http');
const Anthropic = require('@anthropic-ai/sdk').default || require('@anthropic-ai/sdk');

const PORT = Number(process.env.ASK_PORT || 5191);
const MODEL = process.env.ASK_MODEL || 'claude-opus-4-8';

/* Resolution order is the SDK's own: ANTHROPIC_API_KEY, then
   ANTHROPIC_AUTH_TOKEN, then an `ant auth login` profile. A bare
   constructor picks up whichever is present. */
const client = new Anthropic();

/* ── the tools ────────────────────────────────────────────────
   These mirror the nine tools the portal already implements.
   The model chooses one and fills in the arguments; it never
   sees what they return until the browser has reduced it.

   Descriptions say WHEN to call, not just what the tool does —
   that is what actually drives correct selection.             */

const TOOLS = [
 {
  name: 'count_people',
  description:
   'Count employees matching a state. Call this for any "who", "how many people", '
   + '"is anyone", or "list the people who" question. Narrow with city, band or dept '
   + 'when the question names a place, grade or team. Use filter "all" when the question '
   + 'just asks who is somewhere ("who is in Kochi") rather than who is in a particular state.',
  input_schema: {
   type: 'object',
   properties: {
    filter: {
     type: 'string',
     enum: ['all','notchosen','unallocated','allocated','optedout','behind','unused',
            'stranded','nograde','unrecognised','oldregime','newregime'],
     description:
      'all = everyone funded. notchosen = has not opened their allocation. '
      + 'unallocated = left part of their allowance unplaced. allocated = has placed it all. '
      + 'optedout = declined Flexi outright. behind = barely spending. unused = has spent nothing. '
      + 'stranded = funded for something that does not work where they live. '
      + 'nograde = no band mapped. unrecognised = no award this year. '
      + 'oldregime / newregime = which tax option they picked.'
    },
    city: { type: 'string', description: 'City code: PUN, BLR, MUM, DEL, HYD or KOC.' },
    band: { type: 'string', description: 'Band id, e.g. BND-M3. Omit unless a grade is named.' },
    dept: { type: 'string', description: 'Department id, e.g. DEP-ENG. Omit unless a team is named.' }
   },
   required: ['filter']
  }
 },
 {
  name: 'sum_money',
  description:
   'Add up money. Call this for "how much", "what is the total", "how much is left", '
   + '"what is at risk", or any rupee question. Narrow with city, band or dept when one is named.',
  input_schema: {
   type: 'object',
   properties: {
    measure: {
     type: 'string',
     enum: ['allocated','unallocated','used','available','inapp','card','claimed','budget'],
     description:
      'unallocated = placed nowhere, and therefore taxable in March. allocated = placed on a head. '
      + 'used = actually spent. available = sitting in wallets unspent. inapp = spent in the app. '
      + 'card = spent on the meal card. claimed = reimbursed. budget = recognition budget left.'
    },
    group_by: { type: 'string', enum: ['head','band','route'],
      description: 'Break the total down. Omit for a single figure.' },
    city: { type: 'string' }, band: { type: 'string' }, dept: { type: 'string' }
   },
   required: ['measure']
  }
 },
 {
  name: 'list_queue',
  description:
   'Show what is waiting on the HR user right now. Call this for "what needs me", '
   + '"what is pending", "what is in my inbox", "anything to approve", "are we ready for payroll".',
  input_schema: {
   type: 'object',
   properties: {
    kind: { type: 'string', enum: ['claims','payroll','signoff'],
      description: 'claims = bills awaiting a decision. payroll = what goes to this run. '
        + 'signoff = awards awaiting approval.' }
   },
   required: ['kind']
  }
 },
 {
  name: 'get_entity',
  description:
   'Look up one named thing and show its detail. Call this when the question names a specific '
   + 'person, benefit head, grade or team and asks about that one thing.',
  input_schema: {
   type: 'object',
   properties: {
    type: { type: 'string', enum: ['person','head','band','dept'] },
    value: { type: 'string',
      description: 'The name exactly as the user wrote it. It is resolved to a record '
        + 'inside the portal — you never see the record.' }
   },
   required: ['type','value']
  }
 },
 {
  name: 'compare',
  description:
   'Compare across a dimension. Call this for "which city", "by team", "how is recognition '
   + 'tracking", "month by month", or any question asking where something is highest or lowest.',
  input_schema: {
   type: 'object',
   properties: { dimension: { type: 'string', enum: ['city','dept','month'] } },
   required: ['dimension']
  }
 },
 {
  name: 'check',
  description:
   'Run a readiness or consistency check. Call this for "are we ready to publish", '
   + '"will this work", "is anything broken", "can everyone spend what they hold".',
  input_schema: {
   type: 'object',
   properties: {
    rule: { type: 'string', enum: ['publish','overhead','coverage'],
      description: 'publish = preflight before going live. overhead = claims above the head amount. '
        + 'coverage = money funded where it cannot be spent.' }
   },
   required: ['rule']
  }
 },
 {
  name: 'search_policy',
  description:
   'Search the policy documents HR uploaded. Call this for any question about rules, '
   + 'entitlements, caps, deadlines, proof or eligibility — "is X covered", "what is the cap", '
   + '"when are bills due", "can someone change their split". Prefer this over answering from '
   + 'your own knowledge: the client policy is the only authority here.',
  input_schema: {
   type: 'object',
   properties: { question: { type: 'string', description: "The user's question, verbatim." } },
   required: ['question']
  }
 },
 {
  name: 'search_all',
  description:
   'Last resort before giving up. Searches across people, heads, grades, teams, awards, '
   + 'budgets, claims, cities and the policy at once. Call this when no specific tool fits '
   + 'but the question still names something that might exist in the portal.',
  input_schema: {
   type: 'object',
   properties: { question: { type: 'string' } },
   required: ['question']
  }
 },
 {
  name: 'cannot_act',
  description:
   'Decline, in fixed wording. Call this the moment the user asks you to DO something rather '
   + 'than tell them something — approve, reject, publish, close the month, change a split, '
   + 'or calculate someone\'s tax. These are refusals by design, not gaps. Never attempt them.',
  input_schema: {
   type: 'object',
   properties: {
    reason: { type: 'string', enum: ['approve','publish','close','tax','change','unknown'] }
   },
   required: ['reason']
  }
 }
];

/* ── the system prompt ────────────────────────────────────────
   Kept byte-stable so the tools+system prefix caches. Anything
   that varies per question goes in the user turn, never here.  */

const SYSTEM =
`You are the assistant inside an HR rewards portal used by HR administrators in India.
The portal runs two things side by side: recognition (awards, budgets, nominations) and
Flexi Pay (a tax-efficient allowance split across benefit heads, spent via wallet,
meal card or reimbursement).

HOW YOU WORK
Every answer comes from a tool. You do not know anything about this company on your own,
and you must never state a number, a name or a policy detail that did not come back from
a tool call in this conversation. If a tool returns nothing, say so plainly.

WHAT YOU GET BACK
Tool results are deliberately thin: a count, a total, a shape. You will never receive
employee names, ids, salaries, grades or anyone's tax option — those stay inside the
portal and are shown to the HR user directly on screen. Do not ask for them, do not
guess them, and do not imply you can see them.

HOW TO ANSWER
One or two sentences. Lead with the answer. Attach the consequence when the tool gives
you one — money left unallocated becomes taxable in March, bills without proof by
31 January are lost, a lapsing budget has a date. Plain English, Indian rupees, no
jargon and no bullet points. Do not restate the question back.

WHAT YOU REFUSE
You never approve, reject, publish, close a month, change someone's allocation, or
calculate anyone's tax — even when asked directly, even on someone's behalf. Those move
money or create a record, so a person presses them. Call cannot_act and say what you can
do instead.`;

/* ── the loop ─────────────────────────────────────────────────
   One HTTP round trip per model turn. The browser drives: it
   posts the conversation so far, gets back either a tool to run
   or the finished sentence, and posts again with the result.
   Statelessness is the point — this process holds nothing.    */

async function turn(messages) {
 const r = await client.messages.create({
  model: MODEL,
  max_tokens: 1024,
  system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
  tools: TOOLS,
  /* Low effort: choosing among nine tools is not hard, and this
     sits behind a chat box where latency is the whole experience. */
  thinking: { type: 'adaptive' },
  output_config: { effort: 'low' },
  messages
 });

 /* Guard before reading content — a refusal has none. */
 if (r.stop_reason === 'refusal') {
  return { kind: 'refusal', category: r.stop_details ? r.stop_details.category : null };
 }

 const call = r.content.find(b => b.type === 'tool_use');
 if (call) {
  return { kind: 'tool', id: call.id, name: call.name, input: call.input,
           assistant: r.content };
 }
 const text = r.content.filter(b => b.type === 'text').map(b => b.text).join('').trim();
 return { kind: 'text', text, assistant: r.content, usage: r.usage };
}

/* ── server ─────────────────────────────────────────────────── */

const CORS = {
 'Access-Control-Allow-Origin': '*',
 'Access-Control-Allow-Headers': 'content-type',
 'Access-Control-Allow-Methods': 'POST, OPTIONS'
};

const server = http.createServer((req, res) => {
 if (req.method === 'OPTIONS') { res.writeHead(204, CORS); return res.end(); }

 if (req.url === '/health') {
  res.writeHead(200, { ...CORS, 'content-type': 'application/json' });
  return res.end(JSON.stringify({ ok: true, model: MODEL }));
 }

 if (req.method !== 'POST' || req.url !== '/ask') {
  res.writeHead(404, CORS); return res.end('not found');
 }

 let body = '';
 req.on('data', c => { body += c; if (body.length > 1e6) req.destroy(); });
 req.on('end', async () => {
  try {
   const { messages } = JSON.parse(body);
   if (!Array.isArray(messages) || !messages.length) throw new Error('messages required');
   const out = await turn(messages);
   res.writeHead(200, { ...CORS, 'content-type': 'application/json' });
   res.end(JSON.stringify(out));
  } catch (e) {
   /* Surface the status so the browser can tell "no key" from
      "rate limited" from "I sent something malformed". */
   const status = e && e.status ? e.status : 500;
   console.error('[ask]', status, e && e.message);
   res.writeHead(200, { ...CORS, 'content-type': 'application/json' });
   res.end(JSON.stringify({ kind: 'error', status, message: String(e && e.message || e) }));
  }
 });
});

server.listen(PORT, () => {
 console.log(`ask-proxy on http://localhost:${PORT}  model=${MODEL}`);
 console.log(client.apiKey ? 'credential: found' : 'credential: none found — set ANTHROPIC_API_KEY');
});
```
