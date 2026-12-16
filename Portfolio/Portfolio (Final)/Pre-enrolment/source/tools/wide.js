const [port,url]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result.value;
ws.onopen=async()=>{await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await send('Page.navigate',{url});await new Promise(r=>setTimeout(r,5000));
console.log(await ev(`[...document.querySelectorAll('#page *')].filter(e=>{const r=e.getBoundingClientRect();return r.right>392&&!e.closest('.ed-strip,.ed-ba-stage .ed-fr,.p-cards')}).slice(0,12).map(e=>e.tagName+'.'+String(e.className).slice(0,40)+' w'+Math.round(e.getBoundingClientRect().width)).join('\\n')`));process.exit()}});
