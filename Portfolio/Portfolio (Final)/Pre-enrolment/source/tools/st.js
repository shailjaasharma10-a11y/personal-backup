const fs=require('fs');const [port,url,pre,mob,rm]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const errs=[];
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description)});
const send=(m,p)=>new Promise(res=>{const i=++id;const h=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',h);res(d.result)}};ws.addEventListener('message',h);ws.send(JSON.stringify({id:i,method:m,params:p}))});const W=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result?.value;
 if(rm)await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
 await send('Emulation.setDeviceMetricsOverride',{width:mob?390:1440,height:mob?844:900,deviceScaleFactor:1,mobile:!!mob});await send('Page.navigate',{url});await W(6500);
 const shot=async n=>{const s=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`${pre}-${n}.png`,Buffer.from(s.data,'base64'))};
 const go=async(sel,off=90)=>{await ev(`(()=>{const y=document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().top+scrollY-${off};window.__lenis?window.__lenis.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y)})()`);await W(1500)};
 console.log('parts',await ev(`[...document.querySelectorAll('.x-bl')].map(b=>b.id+'='+b.childNodes[1]?.textContent).join(' | ')`));
 console.log('rail ok',await ev(`[...document.querySelectorAll('.x-rail a[data-b]')].every(a=>document.getElementById(a.dataset.b))`),'nav',await ev(`[...document.querySelectorAll('#links a')].map(a=>a.getAttribute('href')).join(' ')`));
 for(const [n,s] of [['u','#why-b0'],['i','#why-b1'],['f','#how-b0'],['r','#how-b1'],['d','#design-b0'],['ba','#design-b1'],['j','#experience-b0']]){await go(s);await shot(n)}
 await go('#design-b0');const ron=`[...document.querySelectorAll('.x-rx-r')].findIndex(r=>r.classList.contains('on'))`;console.log('rx',await ev(ron));await W(5600);console.log('rx later',await ev(ron));
 await ev(`document.querySelector('.x-rx-r[data-k="5"] .x-rx-t').click()`);await W(6000);console.log('rx picked/stays',await ev(ron),await ev(`document.querySelector('.x-rx-sh.on').dataset.k`),await ev(`document.querySelector('.x-pp')?.textContent`));
 await go('#why-b1');await ev(`document.querySelector('[data-zoom="why"]').focus();document.querySelector('[data-zoom="why"]').click()`);await W(1000);console.log('zoom open',await ev(`document.querySelector('.x-lb').open`));await shot('zoom');
 await send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await W(400);console.log('closed',!(await ev(`document.querySelector('.x-lb').open`)),'focus back',await ev(`document.activeElement.dataset.zoom`));
 console.log('req',await ev(`document.querySelectorAll('.x-req li').length`),'inherit note',await ev(`(()=>{const a=document.querySelector('#tportal');a.__go&&0;return !!document.querySelector('.p-inherit')||'(on base step)'})()`));
 console.log('overflow',await ev(`document.documentElement.scrollWidth>innerWidth`),'height',await ev(`document.documentElement.scrollHeight`));
 console.log('errors',errs.length?errs.join('\n'):'none');process.exit()}});
