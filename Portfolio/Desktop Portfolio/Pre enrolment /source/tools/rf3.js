const fs=require('fs');const [port,url,pre,mob]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const errs=[];
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description)});
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});const W=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result?.value;const M=!!mob;
 await send('Emulation.setDeviceMetricsOverride',M?{width:390,height:844,deviceScaleFactor:2,mobile:true}:{width:1440,height:900,deviceScaleFactor:1,mobile:false});if(M)await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await send('Page.navigate',{url});await W(6000);
 const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${pre}-${n}.png`,Buffer.from(s.data,'base64'))};
 await ev(`(()=>{const y=document.querySelector('.x-rf').getBoundingClientRect().top+scrollY-${M?70:80};window.__lenis?window.__lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)})()`);await W(1500);
 const st=`(()=>{const b=document.querySelector('.x-rf'),L=[...b.querySelectorAll('.x-rn-ix li')],P=[...b.querySelectorAll('.x-rf-p')],f=b.querySelector('.x-rn-track i'),tr=b.querySelector('.x-rn-track');
  return JSON.stringify({on:L.findIndex(l=>l.classList.contains('on'))+1,done:L.filter(l=>l.classList.contains('done')).length,panel:P.findIndex(p=>p.classList.contains('on'))+1,fill:Math.round(f.getBoundingClientRect().width/tr.getBoundingClientRect().width*100),n:b.querySelector('.x-pf-n').textContent,prevDis:b.querySelector('.x-pf-prev').disabled,nextDis:b.querySelector('.x-pf-next').disabled,h:Math.round(b.getBoundingClientRect().height),head:P.find(p=>p.classList.contains('on')).querySelector('h3').textContent+' | '+P.find(p=>p.classList.contains('on')).querySelector('figcaption').textContent})})()`;
 const S=async l=>console.log(l.padEnd(18),await ev(st));
 const tap=async sel=>{const c=JSON.parse(await ev(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2])})()`));
  if(M){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:c[0],y:c[1]}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:c[0],y:c[1]});for(const t of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type:t,x:c[0],y:c[1],button:'left',clickCount:1});}};
 await S('start');await shot('1');await W(4000);await S('after 4s (no auto)');
 await tap('.x-rf .x-pf-next');await W(150);await S('next @150ms');await W(500);await S('next');await shot('2');
 await tap('.x-rf .x-pf-next');await W(600);await S('next');await shot('3');
 await tap('.x-rf .x-pf-next');await W(600);await S('next');await shot('4');
 await tap('.x-rf .x-pf-next');await W(400);await S('next (disabled)');
 await tap('.x-rf .x-pf-prev');await W(600);await S('prev');
 await tap('.x-rn-ix li:nth-child(1) button');await W(600);await S('click stage 1');
 await tap('.x-rn-ix li:nth-child(4) button');await W(600);await S('click stage 4');
 await ev(`document.querySelector('.x-rn-ix li:nth-child(4) button').focus()`);
 for(const k of ['ArrowLeft','ArrowLeft']){await send('Input.dispatchKeyEvent',{type:'keyDown',key:k,code:k,windowsVirtualKeyCode:37});await send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:k,windowsVirtualKeyCode:37});}
 await W(600);await S('key ← ←');
 if(M){const c=JSON.parse(await ev(`(()=>{const r=document.querySelector('.x-rf .x-pf-stage').getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+60])})()`));
  await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:c[0]+100,y:c[1]}]});for(let k=1;k<=5;k++)await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:c[0]+100-k*40,y:c[1]}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await W(600);await S('swipe left');}
 console.log('errors',errs.length?errs.join('\n'):'none');process.exit()}});
