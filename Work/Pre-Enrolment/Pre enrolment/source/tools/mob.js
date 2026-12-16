const sl=ms=>new Promise(r=>setTimeout(r,ms));document.documentElement.style.scrollBehavior='auto';const o=[];
const tg=document.querySelector('.nav-tg');o.push('menu button visible '+(tg.getBoundingClientRect().width>0));tg.click();await sl(400);o.push('expanded '+tg.getAttribute('aria-expanded'));
const a=[...document.querySelectorAll('#links a')].find(x=>x.textContent==='Evidence');a.click();await sl(900);o.push('Numbers heading at '+Math.round(document.querySelector('#numbers .x-h2').getBoundingClientRect().top)+' menu '+tg.getAttribute('aria-expanded'));
const rail=document.querySelector('#numbers .x-rail');o.push('rail shown on phone: '+getComputedStyle(rail).display+' parts '+rail.querySelectorAll('a').length);
const r=rail.getBoundingClientRect(),h=document.querySelector('#numbers .x-h2').getBoundingClientRect();o.push('rail/heading overlap: '+!(r.bottom<=h.top||h.bottom<=r.top||r.right<=h.left||h.right<=r.left));
return o.join(' | ');
