const hues={};const rgb=s=>{const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return null;const v=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);if(v.length>3&&v[3]===0)return null;return v};
const hsl=([r,g,b])=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;if(d<.06)return null;let h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;return Math.round((h*60+360)%360)};
document.querySelectorAll('main *:not(img):not(svg *)').forEach(e=>{if(e.closest('.p-scr,.x-film,iframe,.gx-l,canvas'))return;const s=getComputedStyle(e);for(const p of ['color','backgroundColor','borderTopColor']){const c=rgb(s[p]);if(!c)continue;const h=hsl(c);if(h===null)continue;if(h>=70&&h<=200)continue;const k=s[p]+' '+p;(hues[k]=hues[k]||[]).push((e.className&&e.className.baseVal===undefined?e.className:e.tagName).toString().slice(0,40))}});
const out=Object.entries(hues).map(([k,v])=>k+' x'+v.length+' e.g. '+[...new Set(v)].slice(0,4).join(' | '));
return out.join('\n')||'no off-palette hues';
