const fs=require('fs');const [port,url,pre,mob]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const errs=[];
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description)});
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});const W=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result?.value;const M=!!mob;
 await send('Emulation.setDeviceMetricsOverride',M?{width:390,height:844,deviceScaleFactor:2,mobile:true}:{width:1440,height:900,deviceScaleFactor:1,mobile:false});if(M)await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await send('Page.navigate',{url});await W(6000);
 const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${pre}-${n}.png`,Buffer.from(s.data,'base64'))};
 const P='document.querySelector("#d2").closest("[role=tabpanel]")';
 await ev(`document.getElementById("decs-t1").click()`);await W(900);
 await ev(`(()=>{const c=document.querySelector("#d2 .x-cmp");const y=c.getBoundingClientRect().top+scrollY-${M?60:90};window.__lenis?window.__lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)})()`);await W(1200);
 const st=`(()=>{const B=document.querySelector("#d2 .x-cmp");const O=[...B.querySelectorAll(".x-cmp-o")];const on=O.filter(o=>getComputedStyle(o).opacity>0.5);
  return JSON.stringify({tab:document.querySelector("[role=tab][aria-selected=true]").id,lit:on.map(o=>o.dataset.k).join(""),hlb:[...B.querySelectorAll(".x-hlb")].filter(h=>getComputedStyle(h).display!=="none").length,
  pressed:[...B.querySelectorAll(".x-cmp-c")].map(c=>c.getAttribute("aria-pressed")[0]).join(""),pos:B.style.getPropertyValue("--pos"),allPanelsLit:document.querySelectorAll(".x-cmp-o.on").length})})()`;
 const S=async l=>console.log(l.padEnd(26),await ev(st));
 const ctr=async sel=>JSON.parse(await ev(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height/2])})()`));
 const mv=c=>send('Input.dispatchMouseEvent',{type:'mouseMoved',x:c[0],y:c[1]});
 const tap=async c=>{if(M){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:c[0],y:c[1]}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else{await mv(c);for(const t of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type:t,x:c[0],y:c[1],button:'left',clickCount:1});}};
 const chip=k=>ctr(`#d2 .x-cmp-c[data-k="${k}"]`);
 await S('default');await shot('0');
 if(!M){await mv(await chip(0));await W(400);await S('hover chip 1');await shot('h1');await mv(await chip(1));await W(400);await S('hover chip 2');await mv([5,5]);await W(400);await S('pointer away');}
 await tap(await chip(0));await W(400);await S('select 1');if(!M)await mv([5,5]);await W(300);await S('select 1, pointer away');
 if(!M){await mv(await chip(1));await W(300);await S('hover 2 while 1 held');}
 await tap(await chip(1));await W(400);await S('select 2');await shot('s2');
 // slider drag
 const r=JSON.parse(await ev(`(()=>{const b=document.querySelector("#d2 .x-cmp-st").getBoundingClientRect();return JSON.stringify([b.x,b.y,b.width,b.height])})()`));
 const y=r[1]+r[3]*.85;
 if(M){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r[0]+r[2]*.5,y}]});for(const f of [.4,.3,.25])await send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r[0]+r[2]*f,y}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 else{await mv([r[0]+r[2]*.5,y]);await send('Input.dispatchMouseEvent',{type:'mousePressed',x:r[0]+r[2]*.5,y,button:'left',clickCount:1});for(const f of [.4,.3,.25])await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:r[0]+r[2]*f,y,button:'left',buttons:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:r[0]+r[2]*.25,y,button:'left',clickCount:1});}
 await W(400);await S('drag slider to 25%');await shot('drag');
 await ev(`document.querySelector("#d2 .x-cmp-st input").focus()`);for(let i=0;i<5;i++){await send('Input.dispatchKeyEvent',{type:'rawKeyDown',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});}
 await W(300);await S('slider key → ×5');
 await W(9000);await S('after 9s (tab autoplay?)');
 await tap(await chip(1));await W(400);await S('select 2 again → clear');
 await ev(`document.querySelector('#d2 .x-cmp-c[data-k="0"]').focus()`);await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await W(400);await S('Enter on chip 1');
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await W(400);await S('Escape');
 for(const k of [0,1,2,3]){await ev(`document.getElementById("decs-t${k}").click()`);await W(700);
  const v=await ev(`(()=>{const B=document.querySelector("#d${k+1} .x-cmp");const c=B.querySelector(".x-cmp-c");c.click();const n=B.querySelectorAll(".x-cmp-o.on").length;return n})()`);
  await ev(`(()=>{const c=document.querySelector("#d${k+1} .x-cmp");const y=c.getBoundingClientRect().top+scrollY-${M?60:90};window.__lenis?window.__lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)})()`);await W(700);await shot('d'+(k+1));
  console.log(`D${k+1} chip 1 selected: outlines on`,v);}
 console.log('errors',errs.length?errs.join('\n'):'none');process.exit()}});
