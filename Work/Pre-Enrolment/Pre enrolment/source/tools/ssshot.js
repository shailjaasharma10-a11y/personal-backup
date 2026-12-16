const [port,url,out,w]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300));if(d.method==='Runtime.consoleAPICalled'&&(d.params.type==='error'||d.params.type==='warning'))console.log('CONSOLE',JSON.stringify(d.params.args).slice(0,300))});
const ev=e=>send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',awaitPromise:true,returnByValue:true});const sl=ms=>new Promise(r=>setTimeout(r,ms));const fs=require('fs');
const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'jpeg',quality:70});fs.writeFileSync(out+n+'.jpg',Buffer.from(s.data,'base64'))};
ws.onopen=async()=>{await send('Runtime.enable');const W=+(w||1440);await send('Emulation.setDeviceMetricsOverride',{width:W,height:900,deviceScaleFactor:1,mobile:W<600});await send('Page.navigate',{url});await sl(4000);
for(let k=0;k<4;k++){
await ev(`document.documentElement.style.scrollBehavior="auto";document.getElementById("decs-t${k}").click();await new Promise(r=>setTimeout(r,200));const s=document.querySelector('[data-ss="d${k+1}"]');scrollTo(0,s.getBoundingClientRect().top+scrollY-100)`);
await sl(2600);await shot(k+'a');await sl(4200);await shot(k+'b');}
ws.close();process.exit(0)};});
