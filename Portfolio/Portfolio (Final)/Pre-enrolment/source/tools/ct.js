const [port,url]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const errs=[];
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description)});
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});const W=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result?.value;
 await send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false});await send('Page.navigate',{url});await W(6000);
 const go=async s=>{await ev(`(()=>{const y=document.querySelector('${s}').getBoundingClientRect().top+scrollY-80;window.__lenis?window.__lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)})()`);await W(800)};
 for(const [name,sec,lab,stage,pan] of [['process','#design-b0','.x-pf-steps button','.x-pf-stage','.x-pf-p'],['rules','#design-b1','.x-rf-ix button','.x-rf-stage','.x-rf-p']]){
  await go(sec);const on=`[...document.querySelectorAll('${pan}')].findIndex(p=>p.classList.contains('on'))`;
  const s0=await ev(on);await W(name==='process'?3400:5400);const s1=await ev(on);
  await ev(`document.querySelectorAll('${lab}')[3].click()`);await W(300);const j=await ev(on);
  await ev(`document.querySelector('${stage}').click()`);await W(300);const nx=await ev(on);
  await ev(`document.querySelectorAll('${lab}')[1].focus()`);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});await W(300);const k=await ev(on);
  await ev('document.activeElement.blur()');await W(name==='process'?3500:5500);const after=await ev(on);
  console.log(name,'auto',s0,'→',s1,'| click label 4 →',j,'| click content →',nx,'| arrow from 2 →',k,'| auto continues →',after);}
 console.log('errors',errs.length?errs.join('\n'):'none');process.exit()}});
