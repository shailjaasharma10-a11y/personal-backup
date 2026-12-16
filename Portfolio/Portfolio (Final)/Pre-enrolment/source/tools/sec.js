// usage: node sec.js PORT URL W H OUTPREFIX [scale]
const [port,url,w,h,out,sc]=process.argv.slice(2);const scale=+(sc||0.5);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300));if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')console.log('CONSOLE',JSON.stringify(d.params.args).slice(0,200))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',returnByValue:true,awaitPromise:true});return r.exceptionDetails?'THROW '+r.exceptionDetails.exception?.description?.slice(0,200):r.result.value};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:1,mobile:+w<600});await send('Page.navigate',{url});await sl(5000);
// walk page so reveals fire
const H=await ev('return document.scrollingElement.scrollHeight');
for(let y=0;y<H;y+=400){await ev('window.scrollTo(0,'+y+')');await sl(120);}
await ev('window.scrollTo(0,0)');await sl(1200);
const rects=JSON.parse(await ev(`return JSON.stringify([...document.querySelectorAll('main > section')].map(s=>{const r=s.getBoundingClientRect();return [s.id||s.className.split(' ')[0],r.top+scrollY,r.height]}))`));
const fs=require('fs');let i=0;
for(const [n,top,ht] of rects){for(let o=0;o<ht;o+=+h*2){const hh=Math.min(+h*2,ht-o);const r=await send('Page.captureScreenshot',{format:'jpeg',quality:60,captureBeyondViewport:true,clip:{x:0,y:top+o,width:+w,height:hh,scale}});fs.writeFileSync(`${out}${String(i).padStart(2,'0')}-${n}.jpg`,Buffer.from(r.data,'base64'));i++;}}
console.log('H',H,'shots',i);ws.close();process.exit(0)};});
