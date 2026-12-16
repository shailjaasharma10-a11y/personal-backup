const sl=ms=>new Promise(r=>setTimeout(r,ms));const nx=[...document.querySelectorAll('.x-pf-next')].pop();const root=nx.closest('.x-fv')||nx.closest('section');
const txt=()=>[...root.querySelectorAll('.x-fv-st, .x-pf-n')].map(e=>e.textContent.replace(/\s+/g,' ').trim()).join(' / ');
nx.scrollIntoView({block:'center'});const o=[txt()];for(let i=0;i<3;i++){nx.click();await sl(700);o.push(txt());}return o.join('  ->  ');
