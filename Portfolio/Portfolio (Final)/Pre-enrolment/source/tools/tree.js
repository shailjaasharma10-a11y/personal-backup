const T=(e,d)=>{if(d>4)return '';const c=[...e.children];const id=e.id?'#'+e.id:'';const cl=e.classList.length?'.'+[...e.classList].filter(x=>!/^(m-|v-)/.test(x)).join('.'):'';const own=[...e.childNodes].filter(n=>n.nodeType==3).map(n=>n.textContent.trim()).join(' ').slice(0,40);
let s='  '.repeat(d)+e.tagName.toLowerCase()+id+cl+(own?' "'+own+'"':'')+'\n';
const seen={};for(const k of c){const key=k.tagName+k.className;seen[key]=(seen[key]||0)+1;if(seen[key]>2)continue;s+=T(k,d+1)}return s};
return (window.QQ||['#design .x-main','#experience .x-main','#numbers .x-main','#learned .x-main']).map(q=>T(document.querySelector(q),0)).join('\n').slice(0,9000);
