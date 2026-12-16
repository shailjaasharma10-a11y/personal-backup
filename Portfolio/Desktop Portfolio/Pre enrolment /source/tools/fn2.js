const sl=ms=>new Promise(r=>setTimeout(r,ms));document.documentElement.style.scrollBehavior='auto';const o=[];
// scroll-reading: put each part's label just above 35% line and check it is the active one
let ok=0,bad=[];for(const a of document.querySelectorAll('.x-rix a')){const t=document.getElementById(a.dataset.b);scrollTo(0,scrollY+t.getBoundingClientRect().top-innerHeight*.3);await sl(250);a.classList.contains('on')?ok++:bad.push(a.dataset.b);}
o.push('scroll tracking '+ok+' ok, missed: '+(bad.join(',')||'none'));
// stepper counters
for(const nx of document.querySelectorAll('.x-pf-next')){const box=nx.closest('section');const c=nx.parentElement.querySelector('.x-pf-n')||nx.parentElement.parentElement.querySelector('.x-pf-n');const b=c&&c.textContent;nx.scrollIntoView({block:'center'});nx.click();await sl(700);o.push('stepper '+(b||'?')+' -> '+(c?c.textContent:'?'));}
return o.join('\n');
