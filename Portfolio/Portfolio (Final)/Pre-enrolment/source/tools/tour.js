const [port,url]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300))});
const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result.value;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url});await sleep(5000);
 await ev(`document.querySelector('#tportal').scrollIntoView({block:'center'})`);
 const st=()=>ev(`JSON.stringify({cap:document.querySelector('.ed-tour-cap').textContent.slice(0,40),card:document.querySelector('#tportal .p-card.on')?.textContent.trim().slice(0,16),prem:document.querySelector('.selPrem').textContent,mem:document.querySelectorAll('.selMem li').length,btn:document.querySelector('.ed-tour-btn').textContent})`);
 for(let i=0;i<14;i++){await sleep(3000);console.log(i*3+'s',await st());}
 await ev(`document.querySelector('#tportal').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))`); await sleep(500); console.log('after take',await st());
 await sleep(4000); console.log('4s later',await st());
 console.log('swap/ba loop:',await ev(`(async()=>{const b=document.querySelectorAll('.ed-ba')[1];document.querySelector('#d2').scrollIntoView({block:'center'});const a=b.dataset.i;await new Promise(r=>setTimeout(r,4000));return a+'→'+b.dataset.i})()`));
 console.log('strip:',await ev(`(async()=>{const s=document.querySelector('.ed-strip');s.scrollIntoView({block:'center'});const a=s.scrollLeft;await new Promise(r=>setTimeout(r,3500));return a+'→'+s.scrollLeft})()`));
 console.log('pins:',await ev(`(async()=>{document.querySelector('.ed-why-g').scrollIntoView({block:'center'});await new Promise(r=>setTimeout(r,3500));return document.querySelector('.ed-annot .pin.hot')?.textContent})()`));
 process.exit()}});
