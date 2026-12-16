const [port,url,w]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result.value;
ws.onopen=async()=>{await send('Emulation.setDeviceMetricsOverride',{width:+(w||1440),height:900,deviceScaleFactor:1,mobile:+(w||1440)<500});await send('Page.navigate',{url});await new Promise(r=>setTimeout(r,4000));
console.log(await ev(`(()=>{const out=[];const secs=[...document.querySelectorAll('#page > section')];let prevBottom=null;secs.forEach(s=>{const cs=getComputedStyle(s);const r=s.getBoundingClientRect();const kids=[...s.querySelectorAll('.wrap > *, .wrap')].filter(e=>e.offsetHeight>0);const inner=s.querySelector('.wrap');const ir=inner.getBoundingClientRect();
 const first=inner.firstElementChild&&inner.firstElementChild.getBoundingClientRect(); const last=inner.lastElementChild&&inner.lastElementChild.getBoundingClientRect();
 const ct=first?first.top-r.top:0, cb=last?r.bottom-last.bottom:0;
 out.push((s.id||s.className).padEnd(16)+' h'+Math.round(r.height)+' padT '+cs.paddingTop+' padB '+cs.paddingBottom+' contentTop '+Math.round(ct)+' contentBottom '+Math.round(cb)+' bg '+cs.backgroundColor+(cs.backgroundImage!=='none'?' (img)':''));});return out.join('\\n')})()`));process.exit()}});
