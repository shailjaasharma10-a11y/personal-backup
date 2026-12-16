const [port,url,out,w,h]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
const ev=e=>send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',awaitPromise:true,returnByValue:true});const sl=ms=>new Promise(r=>setTimeout(r,ms));const fs=require('fs');
const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'jpeg',quality:70});fs.writeFileSync(out+n+'.jpg',Buffer.from(s.data,'base64'))};
ws.onopen=async()=>{await send('Emulation.setDeviceMetricsOverride',{width:+(w||1440),height:+(h||900),deviceScaleFactor:1,mobile:+(w||1440)<600});await send('Page.navigate',{url});await sl(4000);
await ev('const p=document.getElementById("pv");scrollTo(0,p.getBoundingClientRect().top+scrollY-100);if(window.__lenis)window.__lenis.scrollTo(p,{immediate:true,offset:-100})');await sl(600);await shot(0);await sl(2600);await shot(1);
await ev('document.querySelectorAll(".pv-it")[3].click()');await sl(1600);await shot(2);
ws.close();process.exit(0)};});
