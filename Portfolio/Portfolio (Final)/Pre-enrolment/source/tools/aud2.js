const fs=require('fs');const [port,url,pre,wid,hei]=process.argv.slice(2);const w=+wid,h=+hei;
fetch(`http://127.0.0.1:${port}/json`).then(r=>r.json()).then(l=>{const t=l.find(x=>x.type==='page');const ws=new WebSocket(t.webSocketDebuggerUrl);let id=0;const errs=[];
ws.addEventListener('message',e=>{const d=JSON.parse(e.data);if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception?.description)});
const send=(m,p)=>new Promise(res=>{const i=++id;const hh=e=>{const d=JSON.parse(e.data);if(d.id===i){ws.removeEventListener('message',hh);res(d.result)}};ws.addEventListener('message',hh);ws.send(JSON.stringify({id:i,method:m,params:p}))});const W=ms=>new Promise(r=>setTimeout(r,ms));
ws.onopen=async()=>{await send('Runtime.enable');const ev=async e=>(await send('Runtime.evaluate',{expression:e,returnByValue:true})).result?.value;const mob=w<1100;
 await send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:mob});if(mob)await send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 await send('Page.navigate',{url});await W(5000);
 // scroll through to trigger reveals
 const H=await ev('document.documentElement.scrollHeight');for(let y=0;y<H;y+=h*.8){await ev(`window.__lenis?window.__lenis.scrollTo(${y},{immediate:true,force:true}):scrollTo(0,${y})`);await W(120);}
 await W(800);
 const r=await ev(`(()=>{const vw=document.documentElement.clientWidth;const out=[];const seen=new Set();
  const path=e=>{let s=e.tagName.toLowerCase();if(e.id)s+='#'+e.id;else if(e.classList.length)s+='.'+[...e.classList].slice(0,2).join('.');return s};
  const hiddenAnc=e=>{for(let a=e;a;a=a.parentElement){const cs=getComputedStyle(a);if(cs.display==='none'||cs.visibility==='hidden'||a.hidden)return true;if(a!==e&&(cs.overflowX==='hidden'||cs.overflowX==='auto'||cs.overflowX==='scroll'||cs.overflow==='hidden'||cs.overflow==='clip'||cs.overflowX==='clip')&&a.getBoundingClientRect().right<=vw+1)return 'clipped';}return false};
  for(const e of document.querySelectorAll('body *')){const b=e.getBoundingClientRect();if(!b.width)continue;if(b.right>vw+1||b.left<-1){const hz=hiddenAnc(e);if(hz)continue;const k=path(e);if(seen.has(k))continue;seen.add(k);out.push(k+' ['+Math.round(b.left)+'..'+Math.round(b.right)+'] sec:'+(e.closest('section')?.id||'-'))}}
  const small=[];const s2=new Set();for(const e of document.querySelectorAll('a,button,[role=tab],input,select,summary')){const b=e.getBoundingClientRect();if(!b.width||hiddenAnc(e)===true)continue;if(e.type==='range')continue;if(b.width<32||b.height<32){const k=path(e)+' '+Math.round(b.width)+'x'+Math.round(b.height);if(!s2.has(k)){s2.add(k);small.push(k+' sec:'+(e.closest('section')?.id||'-'))}}}
  const tiny=[];const s3=new Set();for(const e of document.querySelectorAll('body *')){if(!e.childNodes.length||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;const fs=parseFloat(getComputedStyle(e).fontSize);if(fs<11&&!hiddenAnc(e)&&e.getBoundingClientRect().width){const k=path(e)+' '+fs+'px';if(!s3.has(k)){s3.add(k);tiny.push(k+' sec:'+(e.closest('section')?.id||'-'))}}}
  return JSON.stringify({scrollW:document.documentElement.scrollWidth,vw,overflow:out.slice(0,40),small:small.slice(0,60),tiny:tiny.slice(0,40),secs:[...document.querySelectorAll('section[id]')].map(s=>s.id+':'+Math.round(s.getBoundingClientRect().height))})})()`);
 console.log(r);
 const lm=await send('Page.getLayoutMetrics');const fullH=Math.ceil(lm.cssContentSize.height);
 await ev(`window.__lenis?window.__lenis.scrollTo(0,{immediate:true,force:true}):scrollTo(0,0)`);await W(500);
 await send('Emulation.setDeviceMetricsOverride',{width:w,height:Math.min(fullH,16000),deviceScaleFactor:1,mobile:mob});await W(2500);
 const s=await send('Page.captureScreenshot',{format:'jpeg',quality:60,captureBeyondViewport:false});fs.writeFileSync(`${pre}-full.jpg`,Buffer.from(s.data,'base64'));
 console.log('errors',errs.length?errs.join('\n'):'none');process.exit()}});
