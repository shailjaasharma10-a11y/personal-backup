const sl=ms=>new Promise(r=>setTimeout(r,ms));const out=[];
let cls=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)cls+=e.value})).observe({type:'layout-shift',buffered:true});
// top nav
for(const a of document.querySelectorAll('#links a')){a.click();await sl(1400);const t=document.querySelector(a.getAttribute('href'));out.push('nav '+a.textContent+' top='+Math.round(t.getBoundingClientRect().top)+' current='+(document.querySelector('#links a[aria-current]')||{}).textContent);}
// rail parts
const bad=[];let n=0;
for(const a of document.querySelectorAll('.x-rix a')){a.click();await sl(1300);n++;const t=document.getElementById(a.dataset.b);const top=Math.round(t.getBoundingClientRect().top);
 const ind=a.closest('.x-rix').querySelector('.cs-ind');const ar=a.getBoundingClientRect(),ir=ind.getBoundingClientRect();
 const ok=a.classList.contains('on')&&Math.abs(ir.top-(ar.top+6))<3&&ir.height>4&&top>40&&top<140;
 if(!ok)bad.push(a.dataset.b+' top='+top+' on='+a.classList.contains('on')+' ind='+Math.round(ir.top-ar.top)+'/'+Math.round(ir.height));}
out.push('rail parts '+n+', problems: '+(bad.join(' ; ')||'none'));
// rail hidden overlap check: rail vs main column
const r=document.querySelector('#why .x-rail').getBoundingClientRect(),m=document.querySelector('#why .x-main').getBoundingClientRect();out.push('rail right '+Math.round(r.right)+' < main left '+Math.round(m.left)+': '+(r.right<=m.left));
// tabs
const t1=document.getElementById('finds-t1');t1.click();await sl(600);out.push('finds tab2 selected='+t1.getAttribute('aria-selected')+' panel visible='+!document.getElementById(t1.getAttribute('aria-controls')).hidden);
const d2=document.getElementById('decs-t2');d2.click();await sl(800);out.push('decs tab3 selected='+d2.getAttribute('aria-selected'));
// stepper
const nx=document.querySelector('.x-pf-next');const box=nx.closest('.x-pf, .x-rf, [class*=x-pf]');const before=(box.querySelector('[aria-current], .on')||{}).textContent;nx.click();await sl(700);const after=(box.querySelector('[aria-current], .on')||{}).textContent;out.push('stepper moved: '+(before!==after)+' ('+(before||'').trim().slice(0,20)+' -> '+(after||'').trim().slice(0,20)+')');
// slider
const inp=document.querySelector('.x-cmp input[type=range]');if(inp){inp.value=20;inp.dispatchEvent(new Event('input',{bubbles:true}));await sl(200);out.push('slider --pos='+inp.closest('.x-cmp').style.getPropertyValue('--pos'));}
out.push('CLS '+cls.toFixed(4));
return out.join('\n');
