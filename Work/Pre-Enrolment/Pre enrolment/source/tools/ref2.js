const [port,url,w,h,out]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300));if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')console.log('CONSOLE',JSON.stringify(d.params.args).slice(0,200))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',returnByValue:true,awaitPromise:true});return r.exceptionDetails?'THROW '+r.exceptionDetails.exception?.description?.slice(0,200):r.result.value};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url});await sl(6000);
console.log(await ev(`const out={};document.querySelectorAll('[style]').forEach(e=>{const s=e.getAttribute('style');const m=s.match(/(filter:[^;]+|opacity:[^;]+|transform:[^;]+|clip-path:[^;]+|mask[^;]+)/g);if(m&&e.getBoundingClientRect().top>1200){const k=m.join(' ; ').replace(/[-\\d.]+px/g,'Npx');out[k]=(out[k]||0)+1}});return JSON.stringify(Object.entries(out).sort((a,b)=>b[1]-a[1]).slice(0,25),null,1)`));
// sample a heading entering over time
await ev('window.scrollTo(0,2700)');
for(let t=0;t<12;t++){console.log(t*100, await ev(`const h=[...document.querySelectorAll('h2')].find(e=>{const r=e.getBoundingClientRect();return r.top>0&&r.top<900});if(!h)return'-';let e=h,o=[];for(let i=0;i<4&&e;i++,e=e.parentElement){const s=getComputedStyle(e);o.push(s.opacity+'|'+s.filter+'|'+s.transform)}return h.textContent.slice(0,30)+' '+o.join(' <- ')`));await sl(100);}
console.log(await ev(`return [...document.querySelectorAll('link[href*=font],style')].map(s=>(s.textContent||'').match(/transition[^;]{0,80}/g)).flat().filter(Boolean).slice(0,10).join('\\n')`));
ws.close();process.exit(0)};});
