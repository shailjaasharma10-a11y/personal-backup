const fs=require('fs');const [port,url,pre,mob]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const errs=[];
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description)});
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});const W=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result?.value;const M=!!mob;
 await send('Emulation.setDeviceMetricsOverride',M?{width:390,height:844,deviceScaleFactor:2,mobile:true}:{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 await send('Page.navigate',{url});await W(5000);
 const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${pre}-${n}.png`,Buffer.from(s.data,'base64'))};
 const lit=`(()=>{const c=document.querySelector('.x-dust');const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>8)n++;return n+' lit px, canvas '+c.width+'x'+c.height})()`;
 console.log('rest:',await ev(lit));await shot('rest');
 // frames advancing?
 const f0=await ev(`(()=>{const c=document.querySelector('.x-dust');return c.toDataURL().length})()`);await W(500);const f1=await ev(`document.querySelector('.x-dust').toDataURL().length`);console.log('animating:',f0!==f1);
 for(let i=0;i<=40;i++){await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:200+i*25,y:300+Math.sin(i/4)*80});await W(16);}
 await W(120);console.log('after sweep:',await ev(lit));await shot('sweep');
 await send('Input.dispatchMouseEvent',{type:'mousePressed',x:900,y:450,button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:900,y:450,button:'left',clickCount:1});await W(150);await shot('puff');
 await ev(`scrollTo(0,3000)`);await W(800);const g0=await ev(`document.querySelector('.x-dust').toDataURL().length`);await W(600);const g1=await ev(`document.querySelector('.x-dust').toDataURL().length`);console.log('paused offscreen:',g0===g1);
 console.log('errors',errs.length?errs.join('\n'):'none');process.exit()}});
