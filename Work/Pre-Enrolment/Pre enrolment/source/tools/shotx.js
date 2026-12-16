const [port,url,w,h,out]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300));if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')console.log('CONSOLE',JSON.stringify(d.params.args).slice(0,200))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',returnByValue:true,awaitPromise:true});return r.exceptionDetails?'THROW '+r.exceptionDetails.exception?.description?.slice(0,200):r.result.value};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const snap=async n=>{const r=await send('Page.captureScreenshot',{format:'jpeg',quality:70});require('fs').writeFileSync(out+n+'.jpg',Buffer.from(r.data,'base64'))};
ws.onopen=async()=>{await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:1,mobile:+w<600});await send('Page.navigate',{url});await sl(7000);
await ev("document.querySelectorAll(\".m-up,.m-clip\").forEach(e=>e.classList.add(\"m-in\"));document.querySelectorAll(\".v-split\").forEach(e=>e.classList.add(\"v-go\"));document.querySelectorAll(\".v-iw\").forEach(e=>e.classList.add(\"on\"))");await sl(1200);await snap("00");
const H=await ev('return document.scrollingElement.scrollHeight');console.log('H',H);
let i=1;for(let y=Math.round(h*.7);y<H;y+=Math.round(h*.85)){await ev('window.scrollTo(0,'+y+')');await ev("document.querySelectorAll(\".m-up,.m-clip\").forEach(e=>e.classList.add(\"m-in\"));document.querySelectorAll(\".v-iw\").forEach(e=>e.classList.add(\"on\"))");await sl(1400);await snap(String(i).padStart(2,'0'));i++; if(i>40)break;}
console.log(await ev(`const f=new Set(),out=[];document.querySelectorAll('h1,h2,h3,p,a,button').forEach(e=>{const s=getComputedStyle(e);const k=e.tagName+' '+s.fontFamily.split(',')[0]+' '+s.fontSize+'/'+s.lineHeight+' w'+s.fontWeight+' ls'+s.letterSpacing+' '+s.color;if(!f.has(k)&&e.textContent.trim()){f.add(k);out.push(k+' :: '+e.textContent.trim().slice(0,60))}});return out.slice(0,60).join('\\n')`));
console.log(await ev(`const c=new Set();document.querySelectorAll('section,div').forEach(e=>{const b=getComputedStyle(e).backgroundColor;if(b!=='rgba(0, 0, 0, 0)')c.add(b)});return [...c].slice(0,30).join(' | ')`));
console.log(await ev(`return [...document.querySelectorAll('[style*="transform"],[data-framer-appear-id]')].length+' animated; text: '+document.body.innerText.slice(0,2500)`));
ws.close();process.exit(0)};});
