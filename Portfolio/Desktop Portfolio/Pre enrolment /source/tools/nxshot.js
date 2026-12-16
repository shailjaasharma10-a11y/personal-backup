const [port,url,out,w]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300))});
const ev=e=>send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',awaitPromise:true,returnByValue:true});const sl=ms=>new Promise(r=>setTimeout(r,ms));const fs=require('fs');
const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'jpeg',quality:65});fs.writeFileSync(out+n+'.jpg',Buffer.from(s.data,'base64'))};
ws.onopen=async()=>{await send('Runtime.enable');const W=+(w||1440);await send('Emulation.setDeviceMetricsOverride',{width:W,height:W<600?844:900,deviceScaleFactor:1,mobile:W<600});await send('Page.navigate',{url});await sl(4000);
await ev('document.documentElement.style.scrollBehavior="auto";const s=document.getElementById("numbers");scrollTo(0,s.offsetTop+40)');await sl(1500);await shot('h');
for(const f of [0.05,0.3,0.5,0.7,0.92]){await ev(`const n=document.querySelector(".nx");const top=n.getBoundingClientRect().top+scrollY;const range=n.offsetHeight-n.querySelector(".nx-pin").offsetHeight;scrollTo(0,top+range*${f})`);await sl(1600);await shot(String(f));}
const r=await ev('return document.querySelector(".nx").dataset.step+" sw="+document.scrollingElement.scrollWidth');console.log(JSON.stringify(r.result.value));
ws.close();process.exit(0)};});
