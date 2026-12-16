const fs=require('fs');const [port,url,pre,mob]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const errs=[];
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description)});
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});const W=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result?.value;
 const M=!!mob; await send('Emulation.setDeviceMetricsOverride',M?{width:390,height:844,deviceScaleFactor:2,mobile:true}:{width:1440,height:900,deviceScaleFactor:1,mobile:false});
 if(M) await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await send('Page.navigate',{url});await W(6000);
 const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${pre}-${n}.png`,Buffer.from(s.data,'base64'))};
 await ev(`(()=>{const y=document.querySelector('.x-fp').getBoundingClientRect().top+scrollY-${M?330:200};window.__lenis?window.__lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)})()`);await W(1500);
 const st=`(()=>{const P=document.querySelector('.x-fp'),pr=P.getBoundingClientRect(),S=P.querySelector('.ed-annot-img').getBoundingClientRect(),h=P.querySelector('.x-fp-hl').getBoundingClientRect();
  const pins=[...P.querySelectorAll('.x-fp-ov .pin')];let err=0;pins.forEach(p=>{const on=P.classList.contains('on')&&p.classList.contains('hot'),g=p.dataset.reg.split(',').map(Number),[ax,ay]=on?g:p.dataset.at.split(',').map(Number),r=p.getBoundingClientRect();err=Math.max(err,Math.abs(r.x+r.width/2-(S.x+ax/100*S.width+(on?18:0))),Math.abs(r.y+r.height/2-(S.y+ay/100*S.height)))});
  const sh=P.classList.contains('on')?[...document.querySelectorAll('.x-issues li')].findIndex(l=>l.classList.contains('hot'))+1:0;
  return JSON.stringify({shown:sh,held:[...document.querySelectorAll('.x-issues li')].findIndex(l=>l.getAttribute('aria-pressed')==='true')+1,
   zoom:+(S.width/1798).toFixed(3),imgInPort:S.x>=pr.x-.5&&S.y>=pr.y-.5&&S.right<=pr.right+.5&&S.bottom<=pr.bottom+.5,port:[Math.round(pr.width),Math.round(pr.height)],img:[Math.round(S.width),Math.round(S.height)],
   pinErr:+err.toFixed(1),hlOp:getComputedStyle(P.querySelector('.x-fp-hl')).opacity,hlCentre:[+((h.x+h.width/2-pr.x)/pr.width).toFixed(2),+((h.y+h.height/2-pr.y)/pr.height).toFixed(2)],cap:P.querySelector('.x-fp-cap').textContent,scrollY:Math.round(scrollY)})})()`;
 const S=async l=>console.log(l.padEnd(26),await ev(st));
 const ctr=async sel=>JSON.parse(await ev(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return JSON.stringify(r.width>100?[r.x+r.width-20,r.y+16]:[r.x+r.width/2,r.y+r.height/2])})()`));
 const tap=async sel=>{const c=await ctr(sel);if(M){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:c[0],y:c[1]}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  else{await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:c[0],y:c[1]});await send('Input.dispatchMouseEvent',{type:'mousePressed',x:c[0],y:c[1],button:'left',clickCount:1});await send('Input.dispatchMouseEvent',{type:'mouseReleased',x:c[0],y:c[1],button:'left',clickCount:1});}};
 const away=async()=>{if(!M)await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:5,y:5});};
 await S('rest');await shot('0-rest');
 if(!M){for(const i of [1,2,3,4]){const c=await ctr(`.x-issues li[data-pin="${i-1}"]`);await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:c[0],y:c[1]});
   await W(180);await S(`hover ${i} @180ms (mid)`);await W(500);await S(`hover ${i} settled`);await shot(`h${i}`);}
  await away();await W(600);await S('mouse left');
  const p=await ctr('.x-fp-ov .pin[data-pin="2"]');await send('Input.dispatchMouseEvent',{type:'mouseMoved',x:p[0],y:p[1]});await W(600);await S('hover pin 3 (no zoom)');await away();await W(600);}
 await tap('.x-issues li[data-pin="1"]');await away();await W(700);await S('click 2, pointer away');await shot('c2');
 await tap('.x-issues li[data-pin="2"]');await W(200);await S('click 3 @200ms (mid)');await away();await W(600);await S('click 3 settled');await shot('c3');
 await tap('.x-issues li[data-pin="2"]');await away();await W(700);await S('click 3 again → reset');
 await tap('.x-issues li[data-pin="3"]');await away();await W(700);await S('click 4');await shot('c4');
 await tap('.x-fp-x');await W(700);await S('Full portal button');
 await tap('.x-fp-ov .pin[data-pin="0"]');await away();await W(700);await S('tap pin 1');await (async()=>{const c=JSON.parse(await ev("(()=>{const r=document.querySelector('.x-fp').getBoundingClientRect();return JSON.stringify([r.x+r.width/2,r.y+r.height*.3])})()"));if(M){await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:c[0],y:c[1]}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}else{for(const t of ['mousePressed','mouseReleased'])await send('Input.dispatchMouseEvent',{type:t,x:c[0],y:c[1],button:'left',clickCount:1});}})();await W(700);await S('tap image → reset');
 await ev(`document.querySelector('.x-issues li[data-pin="0"]').focus({preventScroll:true})`);
 const key=async(k,code,kc)=>{await send('Input.dispatchKeyEvent',{type:'keyDown',key:k,code,windowsVirtualKeyCode:kc});await send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code,windowsVirtualKeyCode:kc});};
 await key('Enter','Enter',13);await W(700);await S('key Enter on 1');
 await key('Tab','Tab',9);await key('Tab','Tab',9);await key(' ','Space',32);await W(700);await S('Tab, Space on 2');
 await key('Escape','Escape',27);await W(700);await S('Escape');
 await ev("document.querySelector('.x-zbtn[data-zoom]').click()");await W(900);console.log('lightbox',await ev("(()=>{const d=document.querySelector('dialog.x-lb'),i=d.querySelector('.x-lb-in img'),r=i&&i.getBoundingClientRect();return JSON.stringify({open:d.open,img:r?[Math.round(r.width),Math.round(r.height)]:null,loaded:i&&i.complete})})()"));console.log('errors',errs.length?errs.join('\n'):'none');process.exit()}});
