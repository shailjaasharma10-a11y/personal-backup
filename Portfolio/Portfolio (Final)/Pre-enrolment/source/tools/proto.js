const [port,url,w,h,out]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:'{'+e+'}',returnByValue:true,awaitPromise:true});return r.exceptionDetails?'THROW '+r.exceptionDetails.exception?.description?.slice(0,150):r.result.value};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const snap=async n=>{const r=await send('Page.captureScreenshot',{format:'png'});require('fs').writeFileSync(out+n+'.png',Buffer.from(r.data,'base64'))};
ws.onopen=async()=>{await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url});await sl(5000);
await ev("document.querySelector('.ed-go-self').click()"); await sl(400);
for (let i=0;i<5;i++){ await ev("document.querySelector('#tportal').scrollIntoView({block:'start'});window.scrollBy(0,-90)"); await sl(900); await snap('p'+i); await ev("document.querySelectorAll('.x-jr .st button')["+(i+1)+"]?.click()"); await sl(900);} 
console.log(await ev("document.querySelector('#tportal').getBoundingClientRect().height"));
process.exit()}});
