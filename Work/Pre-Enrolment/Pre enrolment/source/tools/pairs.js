const fs=require('fs');const [port,url,out]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true})).result.value;
const sl=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url});await sl(4000);
 for(let d=0;d<4;d++)for(let b=0;b<2;b++){await ev(`(()=>{const box=document.getElementById('decs');box.__open('decs-p${d}');const ba=document.querySelector('#decs-p${d} .ed-ba');ba.querySelectorAll('[role=tab]')[${b}].click();const st=ba.querySelector('.ed-ba-stage');window.scrollTo(0,st.getBoundingClientRect().top+scrollY-120)})()`);await sl(1600);
  const r=await ev(`(()=>{const st=document.querySelector('#decs-p${d} .ed-ba-stage').getBoundingClientRect();return [st.left,st.top,st.width,st.height]})()`);
  const s=await send('Page.captureScreenshot',{format:'jpeg',quality:70});fs.writeFileSync(`${out}${d}${b}.jpg`,Buffer.from(s.data,'base64'));fs.writeFileSync(`${out}${d}${b}.json`,JSON.stringify(r));}
 process.exit()}});
