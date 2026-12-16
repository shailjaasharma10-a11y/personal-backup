const [port,url]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true});return r.result.value};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url});await sl(5000);
await ev('document.querySelector(".ed-go-tour").click()'); let last="";
for(let i=0;i<110;i++){const s=await ev('(()=>{const A=document.querySelector("#tportal");const h=A.querySelector(".p-view:last-child h4");return document.querySelector(".x-step-t").textContent+" | "+(h?h.textContent:"")+" | "+document.querySelector(".ed-tour-cap").textContent+" | err:"+(A.querySelector(".p-otp-err")?.textContent||"")+" | inst:"+A.querySelector(".p-inst-n").textContent})()');if(s!==last){console.log((i/2).toFixed(1)+"s",s);last=s}await sl(500)}
process.exit()}});
