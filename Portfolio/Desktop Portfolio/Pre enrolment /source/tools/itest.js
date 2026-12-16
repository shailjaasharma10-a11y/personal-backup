const [port,url,mob]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown'){const x=d.params.exceptionDetails;console.log('EXC',x.exception?.description?.slice(0,300),'line',x.lineNumber)} if(d.method==='Runtime.consoleAPICalled'&&(d.params.type==='error'||d.params.type==='warning'))console.log('CONSOLE',d.params.type,JSON.stringify(d.params.args).slice(0,200))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)return 'THROW '+r.exceptionDetails.exception?.description?.slice(0,200);return r.result.value};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');await send('Log.enable');
 await send('Emulation.setDeviceMetricsOverride',{width:mob?390:1440,height:mob?844:900,deviceScaleFactor:1,mobile:!!mob});
 await send('Page.navigate',{url});await sleep(6000);await ev(`document.querySelector('#tportal').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))`);
 const steps=[
  ['fonts', `[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family).join(',')+' | body:'+getComputedStyle(document.body).fontFamily`],
  ['initial', `JSON.stringify({next:document.querySelector('#tportal .p-next').disabled, cov:document.querySelector('.selCov').textContent, prem:document.querySelector('.selPrem').textContent, mem:[...document.querySelectorAll('.selMem li')].map(l=>l.textContent), ext:[...document.querySelectorAll('.selExt li')].map(l=>l.textContent)})`],
  ['condition in place', `const b=document.querySelector('#tportal .p-more'); b.click(); new Promise(r=>setTimeout(()=>r(JSON.stringify({open:document.querySelector('#tportal .p-cond').classList.contains('open'),exp:b.getAttribute('aria-expanded'),txt:b.textContent,h:document.querySelector('#tportal .p-cond').offsetHeight})),700))`],
  ['progress', `document.querySelector('#tportal .p-prog i').style.transform`],
  ['try slide while unconfirmed', `document.querySelectorAll('.ed-try button')[1].click(); document.activeElement.className`],
  ['confirm', `const c=document.querySelector('#tportal .p-confirm'); c.click(); document.querySelector('#tportal .p-next').disabled`],
  ['next→base', `document.querySelector('#tportal .p-next').click(); 'ok'`],
  ['wait',600],
  ['base view', `JSON.stringify({tot:document.querySelector('#tportal .sTot')?.textContent, topP:document.querySelector('#tportal .pTopP')?.textContent, foot:document.querySelector('#tportal .p-prem').textContent})`],
  ['slide 4 Lac', `const r=document.querySelector('#tportal-top'); r.value=3; r.dispatchEvent(new Event('input')); 'ok'`],
  ['wait',900],
  ['after 4L', `JSON.stringify({tot:document.querySelector('#tportal .sTot').textContent, topP:document.querySelector('#tportal .pTopP').textContent, rateNote:!document.querySelector('#tportal .p-rate').hidden, foot:document.querySelector('#tportal .p-prem').textContent+' '+document.querySelector('#tportal .p-yr').textContent, sel:document.querySelector('.selCov').textContent, pend:!document.querySelector('.selPend').hidden, ext:[...document.querySelectorAll('.selExt li')].map(l=>l.textContent)})`],
  ['slide 3 Lac', `const r=document.querySelector('#tportal-top'); r.value=2; r.dispatchEvent(new Event('input')); 'ok'`],
  ['wait',900],
  ['after 3L', `JSON.stringify({tot:document.querySelector('#tportal .sTot').textContent, foot:document.querySelector('#tportal .p-prem').textContent, yr:document.querySelector('#tportal .p-yr').textContent})`],
  ['top-up off', `const t=document.querySelector('#tportal-ton'); t.click(); 'ok'`],
  ['wait',900],
  ['after off', `JSON.stringify({tot:document.querySelector('#tportal .sTot').textContent, foot:document.querySelector('#tportal .p-prem').textContent, ext:[...document.querySelectorAll('.selExt li')].map(l=>l.textContent)})`],
  ['next→family', `document.querySelector('#tportal .p-next').click(); 'ok'`],
  ['wait',700],
  ['family', `JSON.stringify({count:document.querySelector('#tportal .pCount').textContent, add:document.querySelector('#tportal .p-addbtn').disabled})`],
  ['open menu + add Father', `document.querySelector('#tportal .p-addbtn').click(); const b=[...document.querySelectorAll('#tportal .p-menu button')]; const f=b.find(x=>x.dataset.rel==='Father'); f.click(); b.map(x=>x.dataset.rel).join(',')`],
  ['wait',900],
  ['full', `JSON.stringify({count:document.querySelector('#tportal .pCount').textContent, add:document.querySelector('#tportal .p-addbtn').disabled, limit:document.querySelector('#tportal .p-limit').textContent, mem:[...document.querySelectorAll('.selMem li')].map(l=>l.textContent), focus:document.activeElement.className})`],
  ['delete Spouse', `document.querySelector('#tportal .p-m[data-rel="Spouse"] .p-del').click(); 'ok'`],
  ['wait',900],
  ['after delete', `JSON.stringify({count:document.querySelector('#tportal .pCount').textContent, add:document.querySelector('#tportal .p-addbtn').disabled, rows:document.querySelectorAll('#tportal .p-mlist .p-m').length, mem:[...document.querySelectorAll('.selMem li')].map(l=>l.textContent)})`],
  ['next→extras', `document.querySelector('#tportal .p-next').click(); 'ok'`],
  ['wait',700],
  ['extras locked', `JSON.stringify({locked:document.querySelector('#tportal .p-flex').classList.contains('locked'), note:document.querySelector('#tportal .p-flex-note').textContent, dis:[...document.querySelectorAll('#tportal .p-flex input')].map(i=>i.disabled)})`],
  ['parental on', `document.querySelector('#tportal-pp-par').click(); 'ok'`],
  ['wait',500],
  ['after parental', `JSON.stringify({open:document.querySelector('#tportal-pp-par').closest('.p-section').querySelector('.p-collapse').classList.contains('open'), foot:document.querySelector('#tportal .p-prem').textContent, ext:[...document.querySelectorAll('.selExt li')].map(l=>l.textContent)})`],
  ['back x2 to base, top-up on', `document.querySelector('#tportal .p-back').click(); 'ok'`],['wait',500],[`back2`,`document.querySelector('#tportal .p-back').click(); 'ok'`],['wait',600],
  ['top-up on', `document.querySelector('#tportal-ton').click(); document.querySelector('#tportal .pTopP').textContent`],
  ['fwd x2', `document.querySelector('#tportal .p-next').click(); 'ok'`],['wait',500],['fwd2',`document.querySelector('#tportal .p-next').click(); 'ok'`],['wait',700],
  ['flex unlocked + 2 on', `const i=[...document.querySelectorAll('#tportal .p-flex input')]; const d=i.map(x=>x.disabled); i[0].click(); i[3].click(); JSON.stringify(d)`],
  ['wait',900],
  ['after flex', `JSON.stringify({foot:document.querySelector('#tportal .p-prem').textContent, sel:document.querySelector('.selPrem').textContent, ext:[...document.querySelectorAll('.selExt li')].map(l=>l.textContent)})`],
  ['next→review', `document.querySelector('#tportal .p-next').click(); 'ok'`],['wait',800],
  ['review', `[...document.querySelectorAll('#tportal .p-tbl tr')].map(r=>[...r.children].map(c=>c.textContent).join(' | ')).join('\\n') + '\\nbtn:'+document.querySelector('#tportal .p-next').textContent`],
  ['submit', `document.querySelector('#tportal .p-next').click(); 'ok'`],['wait',800],
  ['done', `JSON.stringify({done:document.querySelector('#tportal .p-done b')?.textContent, live:document.querySelector('#tportal .vh').textContent})`],
  ['restart', `document.querySelector('#tportal .p-restart').click(); 'ok'`],['wait',700],
  ['after restart', `JSON.stringify({card:document.querySelector('#tportal .p-card.on').textContent.trim().slice(0,20), confirmed:document.querySelector('#tportal .p-confirm').checked})`],
  ['try buttons', `document.querySelectorAll('.ed-try button')[2].click(); new Promise(r=>setTimeout(()=>r(document.querySelector('#tportal .p-card.on').textContent.trim().slice(0,14)+' / on:'+document.querySelector('.ed-try button.on b')?.textContent),800))`],
  ['swap tabs', `const t=document.querySelectorAll('.ed-swap [role=tab]'); t[1].click(); const a=document.querySelector('.ed-swap').dataset.mode; t[0].click(); a+'→'+document.querySelector('.ed-swap').dataset.mode`],
  ['swap keyboard', `const t=document.querySelectorAll('.ed-swap [role=tab]'); t[0].focus(); t[0].dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true})); document.querySelector('.ed-swap').dataset.mode+' focus:'+document.activeElement.dataset.v`],
  ['pins', `const l=document.querySelectorAll('.ed-pins li'); l[2].dispatchEvent(new Event('mouseenter')); document.querySelector('.ed-annot .pin.hot')?.textContent`],
  ['images', `Promise.all([...document.images].map(i=>{i.loading='eager';return i.complete?0:new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,5000)})})).then(()=>[...document.images].filter(i=>!i.naturalWidth).map(i=>i.src).join(',')||'all loaded '+document.images.length)`],
  ['overflow', `document.documentElement.scrollWidth+' vs '+innerWidth`],
  ['height', `document.documentElement.scrollHeight`],
 ];
 for(const [k,v] of steps){ if(typeof v==='number'){await sleep(v);continue} console.log('·',k,'→',await ev('{'+v+'}')); }
 process.exit()}});
