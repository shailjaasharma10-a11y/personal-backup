const m={};document.querySelectorAll('main *').forEach(e=>{const s=getComputedStyle(e);if(s.boxShadow!=='none'&&e.getBoundingClientRect().width>60){const k=(e.className.toString()||e.tagName).split(' ').slice(0,2).join('.');m[k]=(m[k]||0)+1;}});
return Object.entries(m).map(([k,v])=>k+' x'+v).join('\n');
