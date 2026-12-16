const [port,url]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const errs=[];
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description)});
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});const W=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result?.value;
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url});await W(6000);
 await ev(`(()=>{const y=document.querySelector('.x-fp').getBoundingClientRect().top+scrollY-200;window.__lenis?window.__lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)})()`);await W(1500);
 const st=`(()=>{const L=[...document.querySelectorAll('.x-issues li')];return 'shown '+(document.querySelector('.x-fp').classList.contains('on')?L.findIndex(l=>l.classList.contains('hot'))+1:0)+' held '+(L.findIndex(l=>l.getAttribute('aria-pressed')==='true')+1)})()`;
 const ctr=async i=>JSON.parse(await ev(`(()=>{const r=document.querySelector('.x-issues li[data-pin="${i}"]').getBoundingClientRect();return JSON.stringify([r.x+r.width-20,r.y+16])})()`));
 const mv=async c=>send('Input.dispatchMouseEvent',{type:'mouseMoved',x:c[0],y:c[1]});
 const click=async c=>{await mv(c);for(const t of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type:t,x:c[0],y:c[1],button:'left',clickCount:1});};
 await click(await ctr(1));await W(900);console.log('click 2:',await ev(st));
 for(const i of [0,2,3]){await mv(await ctr(i));await W(500);console.log(`hover ${i+1}:`,await ev(st));}
 await mv([5,5]);await W(500);console.log('pointer away:',await ev(st));
 await click(await ctr(2));await W(900);console.log('click 3:',await ev(st));await mv([5,5]);await W(400);console.log('pointer away:',await ev(st));
 await click(await ctr(2));await W(700);console.log('click 3 again:',await ev(st));
 await mv(await ctr(0));await W(500);console.log('hover 1 (nothing held):',await ev(st));
 console.log('errors',errs.length?errs.join('\n'):'none');process.exit()}});
