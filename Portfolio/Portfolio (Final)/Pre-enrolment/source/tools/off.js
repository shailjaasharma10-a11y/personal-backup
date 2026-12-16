const sl=ms=>new Promise(r=>setTimeout(r,ms));document.documentElement.style.scrollBehavior='auto';const o=[];
for(const a of [...document.querySelectorAll('.x-rix a')]){a.click();await sl(900);const t=document.getElementById(a.dataset.b);const ind=a.closest('.x-rix').querySelector('.cs-ind');
 o.push(a.dataset.b+':'+Math.round(t.getBoundingClientRect().top)+(a.classList.contains('on')?'✓':'✗')+(ind?'/i'+Math.round(ind.getBoundingClientRect().top-a.getBoundingClientRect().top):''));}
for(const a of document.querySelectorAll('#links a')){a.click();await sl(500);const h=document.querySelector(a.getAttribute('href')+' .x-h2, '+a.getAttribute('href')+' .x-h1');o.push(a.textContent+':h@'+Math.round(h.getBoundingClientRect().top));}
const sm=getComputedStyle(document.querySelector('.x-bl')).scrollMarginTop;o.push('x-bl scroll-margin '+sm+' html scroll-padding '+getComputedStyle(document.documentElement).scrollPaddingTop);
return o.join(' ');
