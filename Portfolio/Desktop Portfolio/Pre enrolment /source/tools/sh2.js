const [port,url,w,h,out]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300));if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')console.log('CONSOLE',JSON.stringify(d.params.args).slice(0,200))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',returnByValue:true,awaitPromise:true});return r.exceptionDetails?'THROW '+r.exceptionDetails.exception?.description?.slice(0,200):r.result.value};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const snap=async n=>{const r=await send('Page.captureScreenshot',{format:'jpeg',quality:75});require('fs').writeFileSync(out+n+'.jpg',Buffer.from(r.data,'base64'))};
ws.onopen=async()=>{await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:1,mobile:+w<600});await send("Page.navigate",{url});for(let i=0;i<40;i++){const r=await send("Runtime.evaluate",{expression:"!!document.getElementById(\"why\")",returnByValue:true});if(r.result.value)break;await sl(500);}await sl(2500);
const sels=process.argv.slice(7);let i=0;
for(const s of sels){const [sel,off]=s.split('|');await ev(`const el=document.querySelector(${JSON.stringify(sel)});const y=el.getBoundingClientRect().top+scrollY-(${+off||80});window.__lenis?window.__lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)`);await sl(2600);await snap('s'+(i++));}
ws.close();process.exit(0)};});
