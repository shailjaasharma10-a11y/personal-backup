const [port,url]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,200))});
const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result.value;
const sl=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url});await sl(4000);
 const top=await ev(`document.querySelector('.x-why').getBoundingClientRect().top+scrollY`), h=await ev(`document.querySelector('.x-why').offsetHeight`);
 const out=[];for(let y=top-700;y<=top+h-300;y+=120){await ev(`window.__lenis?window.__lenis.scrollTo(${y},{immediate:true,force:true}):scrollTo(0,${y})`);await sl(450);out.push(await ev(`(()=>{const i=[...document.querySelectorAll('.x-issues li')].findIndex(l=>l.classList.contains('hot'));return i<0?'-':i+1})()`)+'@'+Math.round(await ev('document.querySelector(".ed-port").scrollTop')));}
 console.log('scroll → issue@portScroll:',out.join('  '));process.exit()}});
