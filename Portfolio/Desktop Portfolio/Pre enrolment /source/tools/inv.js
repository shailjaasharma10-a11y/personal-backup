const S=[...document.querySelectorAll('main > *, main section')].filter((e,i,a)=>a.indexOf(e)===i);
const out=[];
document.querySelectorAll('main section, main > div').forEach(s=>{out.push(`${s.tagName}#${s.id}.${[...s.classList].join('.')} bg=${getComputedStyle(s).backgroundColor} h=${s.offsetHeight}`)});
const cls={};document.querySelectorAll('main *').forEach(e=>e.classList.forEach(c=>cls[c]=(cls[c]||0)+1));
out.push(Object.entries(cls).filter(([c])=>/^(x-|ed-|gx-|p-)/.test(c)).map(([c,n])=>c+':'+n).join(' '));
['h1','h2','h3','h4','p'].forEach(t=>{const e=document.querySelector('main '+t);if(e){const s=getComputedStyle(e);out.push(t+' '+e.className+' '+s.fontFamily.split(',')[0]+' '+s.fontSize+' w'+s.fontWeight+' :: '+e.textContent.trim().slice(0,70))}});
return out.join('\n');
