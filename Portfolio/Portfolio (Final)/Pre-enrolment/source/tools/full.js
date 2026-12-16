const fs=require('fs');const [port,url,width,height,out]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result.value;
ws.onopen=async()=>{await send('Emulation.setDeviceMetricsOverride',{width:+width,height:+height,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url});await new Promise(r=>setTimeout(r,5000));
 const H=await ev('document.documentElement.scrollHeight');let k=0;
 for(let y=0;y<H;y+=+height){await ev(`window.__lenis?window.__lenis.scrollTo(${y},{immediate:true,force:true}):scrollTo(0,${y})`);await new Promise(r=>setTimeout(r,1300));const s=await send('Page.captureScreenshot',{format:'jpeg',quality:60});fs.writeFileSync(`${out}${String(k++).padStart(2,'0')}.jpg`,Buffer.from(s.data,'base64'));}
 console.log('frames',k,'H',H);process.exit()}});
