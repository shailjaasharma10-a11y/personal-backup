const [port,url,w,h,out]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300));if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')console.log('CONSOLE',JSON.stringify(d.params.args).slice(0,200))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',returnByValue:true,awaitPromise:true});return r.exceptionDetails?'THROW '+r.exceptionDetails.exception?.description?.slice(0,200):r.result.value};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:1,mobile:+w<600});
if(process.argv[7]==='rm')await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
await send('Page.navigate',{url});await sl(1200);
console.log(w+'x'+h, await ev(`const sl=ms=>new Promise(r=>setTimeout(r,ms));
const heroOn=[...document.querySelectorAll('.x-hero .fx')].map(e=>e.classList.contains('fx-on')).join(',');
const g=[...document.querySelectorAll('.fx')];const before=g.filter(e=>!e.classList.contains('fx-on')&&!e.closest('.x-hero')).length;
const L=window.__lenis;let H=document.scrollingElement.scrollHeight;for(let y=0;y<H;y+=Math.round(innerHeight*.6)){L?L.scrollTo(y,{immediate:true,force:true}):scrollTo(0,y);await sl(160);H=document.scrollingElement.scrollHeight;}
await sl(1400);
const left=g.filter(e=>!e.classList.contains('fx-on')).map(e=>e.className.slice(0,40));
const hidden=[...document.querySelectorAll('main *')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height>20&&+getComputedStyle(e).opacity<.05&&!e.closest('[hidden],[aria-hidden=true],.x-pf-p:not(.on),.x-rf-p:not(.on),[role=tabpanel][hidden],.x-fp-cap,.x-fp-hl,.x-fl-done,.x-cmp-o,.x-lb')).slice(0,6).map(e=>e.className.slice(0,40));
const tr=getComputedStyle(document.querySelector('.x-head.fx')||document.body).transition.slice(0,120);
return JSON.stringify({html:document.documentElement.className,groups:g.length,heroOn,belowFoldHiddenAtLoad:before,notRevealed:left,hiddenVisible:hidden,ovf:document.documentElement.scrollWidth-innerWidth,trans:tr,presses:document.querySelectorAll('.fx-press,.fx-tap').length})`));
ws.close();process.exit(0)};});
