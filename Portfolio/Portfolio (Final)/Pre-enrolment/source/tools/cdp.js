const fs=require('fs');const [port,url,width,pre,sels,mob]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.onopen=async()=>{const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result?.value;
 await send('Emulation.setDeviceMetricsOverride',{width:+width,height:mob?844:900,deviceScaleFactor:1,mobile:!!mob});
 await send('Page.navigate',{url});await new Promise(r=>setTimeout(r,8000));
 const list=sels.split(',');for(const [k,sel] of list.entries()){
  await ev(`(()=>{const el=document.querySelector(${JSON.stringify(sel)});const y=el.getBoundingClientRect().top+scrollY-70;window.__lenis?window.__lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)})()`);
  await new Promise(r=>setTimeout(r,2600));const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${pre}${k}.png`,Buffer.from(s.data,'base64'))}
 console.log('height',await ev('document.documentElement.scrollHeight'));process.exit()}});
