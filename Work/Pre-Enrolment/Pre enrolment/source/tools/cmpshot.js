const [port,url,out,w]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
const ev=e=>send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',awaitPromise:true,returnByValue:true});const sl=ms=>new Promise(r=>setTimeout(r,ms));const fs=require('fs');
const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'jpeg',quality:65});fs.writeFileSync(out+n+'.jpg',Buffer.from(s.data,'base64'))};
ws.onopen=async()=>{const W=+(w||1440);await send('Emulation.setDeviceMetricsOverride',{width:W,height:900,deviceScaleFactor:1,mobile:W<600});await send('Page.navigate',{url});await sl(4000);
await ev('document.documentElement.style.scrollBehavior="auto";document.getElementById("decs-t1").click();await new Promise(r=>setTimeout(r,300));const a=document.getElementById("d2");scrollTo(0,a.getBoundingClientRect().top+scrollY-70)');await sl(7000);await shot(0);
await ev('document.querySelector("#d2 .v16-sw [data-v=cmp]").click()');await sl(1500);await shot(1);
ws.close();process.exit(0)};});
