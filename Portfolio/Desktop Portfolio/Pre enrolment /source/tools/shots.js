const [port,url,w,h,out]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300));if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')console.log('CONSOLE',JSON.stringify(d.params.args).slice(0,200))});
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,returnByValue:true,awaitPromise:true});return r.result?.value};
ws.onopen=async()=>{const [W,H]=[+process.argv[5],+process.argv[6]];await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:true});await send('Page.navigate',{url:process.argv[3]});await sl(4500);
const sel=process.argv[7].split(',');let i=0;
for(const s of sel){const info=await ev(`(()=>{const e=document.querySelector('${s}');if(!e)return 'missing';const y=e.getBoundingClientRect().top+scrollY-60;window.__lenis?window.__lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y);return Math.round(e.getBoundingClientRect().height)})()`);await sl(1600);
const r=await send('Page.captureScreenshot',{format:'jpeg',quality:70});require('fs').writeFileSync(process.argv[4]+String(i++).padStart(2,'0')+'.jpg',Buffer.from(r.data,'base64'));console.log(s,'h',info);}
process.exit()}});
