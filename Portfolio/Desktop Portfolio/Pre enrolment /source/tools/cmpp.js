const [port,url]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.onopen=async()=>{await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url});await new Promise(r=>setTimeout(r,6000));
 const r=await send('Runtime.evaluate',{expression:`(()=>{const q=s=>document.querySelector(s),cs=(s,p)=>{const e=q(s);return e?p.map(k=>getComputedStyle(e)[k]).join(' '):'-'};
 return JSON.stringify({text:q('.x-prob-p').innerText.replace(/\\s+/g,' ').slice(0,400), hmw:q('.x-hmw2').innerText.replace(/\\s+/g,' '), appr:q('.x-appr').innerText.replace(/\\s+/g,' '),
  card:cs('.x-prob-p',['paddingTop','paddingLeft','borderRadius']), big:cs('.x-pbig',['fontSize','lineHeight','maxWidth']), p3a:cs('.x-p3 a',['paddingTop','gap']), p3b:cs('.x-p3 b',['fontSize']), h:q('.x-prob-p').offsetHeight})})()`,returnByValue:true});
 console.log(r.result.value);process.exit()}});
