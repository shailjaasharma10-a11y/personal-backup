const [port,url,w,h,out]=process.argv.slice(2);
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')console.log('EXC',d.params.exceptionDetails.exception?.description?.slice(0,300));if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error')console.log('CONSOLE',JSON.stringify(d.params.args).slice(0,200))});
const ev=async e=>{const r=await send('Runtime.evaluate',{expression:'(async()=>{'+e+'})()',returnByValue:true,awaitPromise:true});return r.exceptionDetails?'THROW '+r.exceptionDetails.exception?.description?.slice(0,200):r.result.value};
const sl=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');await send('Emulation.setDeviceMetricsOverride',{width:+w,height:+h,deviceScaleFactor:1,mobile:+w<600});await send("Page.navigate",{url});for(let i=0;i<40;i++){const r=await send("Runtime.evaluate",{expression:"!!document.getElementById(\"why\")",returnByValue:true});if(r.result.value)break;await sl(500);}await sl(2500);
console.log(w+'x'+h, await ev(`const L=window.__lenis;const go=y=>{L?L.scrollTo(y,{immediate:true}):scrollTo(0,y)};const H=document.scrollingElement.scrollHeight;let stuck=0,ovf=0;for(let y=0;y<H;y+=innerHeight*.8){go(y);await new Promise(r=>setTimeout(r,250));ovf=Math.max(ovf,document.documentElement.scrollWidth-innerWidth);}
await new Promise(r=>setTimeout(r,1200));stuck=[...document.querySelectorAll('[data-r]')].filter(e=>getComputedStyle(e).opacity<.05&&e.offsetParent).map(e=>e.className+'@'+(e.closest('[hidden],[aria-hidden=true],.ed-tp')?'hid':'vis'));
const fixedLeft=[...document.querySelectorAll('body *')].filter(e=>{const s=getComputedStyle(e);if(s.position!=='fixed'||s.display==='none'||+s.opacity===0)return false;const r=e.getBoundingClientRect();return r.width>0&&r.right<80&&r.height>40}).map(e=>e.className);
document.getElementById('why').scrollIntoView();await new Promise(r=>setTimeout(r,800));
const m=document.querySelector('main, .x-wrap, section')?.getBoundingClientRect();
return JSON.stringify({ruler:document.querySelectorAll('.v-ruler,.v-mk,.v-lab').length,fixedLeft,ovf,stuck,H,navLinks:document.querySelectorAll('nav a[href^="#"]').length})`));
const r=await send('Page.captureScreenshot',{format:'png'});require('fs').writeFileSync(out,Buffer.from(r.data,'base64'));ws.close();process.exit(0)};});
