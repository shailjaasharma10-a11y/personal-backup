const lum=c=>{const v=(c.match(/[\d.]+/g)||[]).map(Number);if(v.length<3||(v.length>3&&v[3]<.5))return -1;const f=x=>{x/=255;return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4)};return .2126*f(v[0])+.7152*f(v[1])+.0722*f(v[2])};
const m={};document.querySelectorAll('main *, header *').forEach(e=>{if(e.closest('.mk-win,.gx-l,.ed-fr,iframe,.x-cmp,.x-waf,.x-fv-card,.x-gal-fr'))return;const s=getComputedStyle(e);const r=e.getBoundingClientRect();if(!r.width)return;const L=lum(s.backgroundColor);if(L<.55)return;
 const tl=lum(s.color);const k=(e.className.toString()||e.tagName).split(' ').slice(0,2).join('.')+' bg='+s.backgroundColor+' color='+s.color+(tl>.55?'  <-- LIGHT ON LIGHT':'');m[k]=(m[k]||0)+1});
return Object.entries(m).map(([k,v])=>k+' x'+v).join('\n');
