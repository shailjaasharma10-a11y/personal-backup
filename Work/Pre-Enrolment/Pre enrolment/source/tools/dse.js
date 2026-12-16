const [port,url,out,w]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
const ev=e=>send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',awaitPromise:true,returnByValue:true});const sl=ms=>new Promise(r=>setTimeout(r,ms));const fs=require('fs');
ws.onopen=async()=>{const W=+(w||1440);await send('Emulation.setDeviceMetricsOverride',{width:W,height:900,deviceScaleFactor:1,mobile:W<600});await send('Page.navigate',{url});await sl(4000);
const r=JSON.parse((await ev('document.documentElement.style.scrollBehavior="auto";const s=document.getElementById("experience");scrollTo(0,s.offsetTop);await new Promise(r=>setTimeout(r,300));for(let y=s.offsetTop;y<s.offsetTop+s.offsetHeight;y+=300){scrollTo(0,y);await new Promise(r=>setTimeout(r,120))}await new Promise(r=>setTimeout(r,9000));const b=s.getBoundingClientRect();return JSON.stringify({top:b.top+scrollY,h:b.height})')).result.value);
const s=await send('Page.captureScreenshot',{format:'jpeg',quality:65,captureBeyondViewport:true,clip:{x:0,y:r.top,width:W,height:r.h,scale:W<600?1:.6}});fs.writeFileSync(out+'.jpg',Buffer.from(s.data,'base64'));console.log(JSON.stringify(r));
ws.close();process.exit(0)};});
