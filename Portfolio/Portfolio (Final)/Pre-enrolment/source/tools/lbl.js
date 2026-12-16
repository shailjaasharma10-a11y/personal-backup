const [port,url]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.onopen=async()=>{await send('Page.navigate',{url});await new Promise(r=>setTimeout(r,5000));
 const r=await send('Runtime.evaluate',{expression:`JSON.stringify([...document.querySelectorAll('small')].map(s=>s.textContent).filter(s=>/Policy rule|PRD/.test(s)))+' | PRD anywhere: '+/PRD §/.test(document.body.innerText)`,returnByValue:true});console.log(r.result.value);process.exit()}});
