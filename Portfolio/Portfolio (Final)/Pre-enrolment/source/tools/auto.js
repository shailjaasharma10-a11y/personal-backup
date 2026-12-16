const [port,url,w,h,out]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300));if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')console.log('CONSOLE',JSON.stringify(d.params.args).slice(0,200))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:'(async()=>{const B=document.querySelector("#scr"),F=B.querySelector(".x-gal-fr"),st=()=>"stage "+B.querySelector(".x-pf-n b").textContent+" "+B.querySelector(".x-fl-sub").textContent+" | "+B.querySelector(".x-gal-t").textContent+" | done:"+(B.querySelector(".x-fl-done.show b")?.textContent||"-")+" | doneStages:"+B.querySelectorAll(".x-fl-ch li.done").length+" layers:"+F.querySelectorAll(".x-fl-ly").length+" ty:"+(()=>{const l=[...F.querySelectorAll(".x-fl-ly")].pop();const m=getComputedStyle(l).transform;return m==="none"?0:Math.round(new DOMMatrixReadOnly(m).m42)})()+" st:"+Math.round(F.scrollTop)+" fill:"+(+getComputedStyle(B.querySelector(".x-fl-track i")).getPropertyValue("--p")).toFixed(2)+" btn:"+B.querySelector(".x-fl-play span").textContent;'+e+'})()',returnByValue:true,awaitPromise:true});return r.exceptionDetails?'THROW '+r.exceptionDetails.exception?.description?.slice(0,200):r.result.value};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const snap=async n=>{const r=await send('Page.captureScreenshot',{format:'png'});require('fs').writeFileSync(out+n+'.png',Buffer.from(r.data,'base64'))};
ws.onopen=async()=>{await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:1,mobile:+w<600});await send('Page.navigate',{url});await sl(5000);
console.log('offscreen:', await ev('return st()')); await sl(2500); console.log('offscreen +2.5s:', await ev('return st()'));
await ev('document.getElementById("experience-b1").scrollIntoView({block:"start"});scrollBy(0,-70)');
let last=""; for(let i=0;i<80;i++){const s=await ev('return st()'); const k=s.split(" scroll")[0]; if(k!==last||i%8==0){console.log((i/2).toFixed(1)+"s",s); last=k;} if(s.includes('Enrolment complete')&&!globalThis.sn){globalThis.sn=1;await sl(1500);await snap('mid');} if(i==25) await snap('x'); await sl(500);}
console.log('next click:', await ev('B.querySelector(".x-pf-next").click();await new Promise(r=>setTimeout(r,3000));return st()'));
console.log('play:', await ev('B.querySelector(".x-fl-play").click();await new Promise(r=>setTimeout(r,4000));return st()'));
console.log('wheel pauses:', await ev('await new Promise(r=>setTimeout(r,2500));const a=st();F.dispatchEvent(new WheelEvent("wheel",{deltaY:50}));await new Promise(r=>setTimeout(r,1500));return a+"  =>  "+st()'));
console.log('hscroll:', await ev('return document.documentElement.scrollWidth>innerWidth'));
await snap('end');
process.exit()}});
