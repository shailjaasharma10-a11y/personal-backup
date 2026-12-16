const [port,url,w,h,out]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300));if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')console.log('CONSOLE',JSON.stringify(d.params.args).slice(0,200))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',returnByValue:true,awaitPromise:true});return r.exceptionDetails?'THROW '+r.exceptionDetails.exception?.description?.slice(0,300):r.result.value};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:1,mobile:+w<600});if(process.argv[8]==="reduce") await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]}); await send("Page.navigate",{url});await sl(4000);
console.log(await ev(process.argv[7]));ws.close();process.exit(0)};});
