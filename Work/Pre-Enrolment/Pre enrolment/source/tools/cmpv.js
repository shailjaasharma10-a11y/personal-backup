const fs=require('fs');const [port,url,pre]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});const W=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result?.value;
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url});await W(6000);
 for(let k=0;k<4;k++){
  await ev(`(()=>{const tb=document.querySelectorAll('#d1, #d2, #d3, #d4')[${k}];const tabs=[...document.querySelectorAll('[role=tab]')].filter(t=>/→ D/.test(t.textContent));tabs[${k}]&&tabs[${k}].click();})()`);await W(800);
  const r=JSON.parse(await ev(`(()=>{const c=document.querySelector('#d${k+1} .x-cmp-st');const y=c.getBoundingClientRect().top+scrollY-100;window.__lenis?window.__lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y);const b=c.getBoundingClientRect();return JSON.stringify({x:b.x,y:b.y,w:b.width,h:b.height})})()`));await W(600);
  const r2=JSON.parse(await ev(`(()=>{const b=document.querySelector('#d${k+1} .x-cmp-st').getBoundingClientRect();return JSON.stringify({x:b.x,y:b.y,w:b.width,h:b.height})})()`));
  for(const [p,n] of [[100,'o'],[0,'r']]){await ev(`(()=>{const c=document.querySelector('#d${k+1} .x-cmp');c.style.setProperty('--pos','${p}%');})()`);await W(200);
   await ev(`(()=>{const c=document.querySelector('#d${k+1} .x-cmp');c.style.setProperty('--pos','${p}%');})()`);
   const s=await send('Page.captureScreenshot',{format:'png',clip:{x:r2.x,y:r2.y,width:r2.w,height:r2.h,scale:1}});fs.writeFileSync(`${pre}-d${k+1}${n}.png`,Buffer.from(s.data,'base64'));}
 }
 process.exit()}});
