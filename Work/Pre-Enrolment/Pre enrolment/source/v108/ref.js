
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stat = location.search.includes('static');
  if (stat) document.documentElement.classList.add('static');
  const watch = (el, cb, opts) => { if (el) new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting, e)), opts).observe(el); };

  // reveal
  const rvs = document.querySelectorAll('.rv');
  if (reduce || stat || !('IntersectionObserver' in window)) rvs.forEach(e => e.classList.add('in'));
  else { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -5% 0px' }); rvs.forEach(e => io.observe(e)); }

  // hero: centre phone cycles while visible
  const cyc = document.getElementById('cyc');
  if (cyc && !reduce) {
    const imgs = [...cyc.children]; let k = 0, t = null;
    watch(document.getElementById('heroStage'), v => { clearInterval(t); if (v) t = setInterval(() => { imgs.forEach(im => im.classList.remove('out')); imgs[k].classList.replace('on', 'out'); k = (k + 1) % imgs.length; imgs[k].classList.add('on'); const cap = document.getElementById('cycCap'), dots = document.querySelectorAll('#cycDots i'); if (cap) cap.textContent = imgs[k].dataset.cap; dots.forEach((d, j) => d.classList.toggle('on', j === k)); }, 3200); }, { threshold: .3 });
  }

  // story chapters: the step crossing the middle of the viewport drives the held phone.
  // On small screens the stage is hidden, so each step gets its own inline screen.
  document.querySelectorAll('.story').forEach(story => {
    const steps = [...story.querySelectorAll('.step')], stage = story.querySelector('.stage');
    const shots = [...stage.querySelectorAll('.sc > img')], cap = stage.querySelector('.cap'), meter = stage.querySelector('.meter b'), tag = stage.querySelector('.tag').textContent;
    steps.forEach(s => {
      const src = shots[+s.dataset.shot];
      const inl = document.createElement('div'); inl.className = 'inl';
      inl.innerHTML = '<div class="ph"><div class="sc"><img loading="lazy" alt="" src="' + src.getAttribute('src') + '" style="' + (src.getAttribute('style') || '') + '"></div></div><span class="tag">' + tag + '</span>';
      s.append(inl);
    });
    const rail = story.querySelector('.rail b'), count = stage.querySelector('.count');
    const ix = story.querySelector('.s-index');
    const idx = steps.map((s, j) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = String(j + 1).padStart(2, '0'); b.setAttribute('aria-label', 'Step ' + (j + 1) + ': ' + s.querySelector('h3').textContent); ix.append(b); return b; });
    let cur = -1;
    const show = (i) => {
      if (i === cur) return; cur = i;
      steps.forEach((s, j) => { s.classList.toggle('on', j === i); s.classList.toggle('past', j < i); s.classList.toggle('far', i - j > 2); s.style.setProperty('--d', Math.max(0, i - j)); });
      idx.forEach((b, j) => { b.classList.toggle('on', j === i); b.classList.toggle('past', j < i); b.setAttribute('aria-current', j === i ? 'step' : 'false'); });
      const shot = +steps[i].dataset.shot;
      const before = shots.findIndex(im => im.classList.contains('on'));
      shots.forEach((im, j) => { im.classList.toggle('prev', j === before && j !== shot); if (j !== shot) im.classList.remove('on'); });
      if (before !== shot) { void shots[shot].offsetWidth; } shots[shot].classList.add('on');
      cap.textContent = steps[i].querySelector('.mk').textContent.replace(/(\d+\.\d)/, '$1 · ');
      count.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(steps.length).padStart(2, '0');
      meter.style.setProperty('--p', ((i + 1) / steps.length * 100) + '%');
    };
    // pinned frame: progress through the story's scroll length picks the step; on phones the nearest centre does
    const frame = story.querySelector('.frame');
    story.style.setProperty('--n', steps.length);
    const pinned = () => getComputedStyle(frame).position === 'sticky';
    const range = () => Math.max(1, story.offsetHeight - frame.offsetHeight);
    const tick = () => {
      let i;
      if (pinned()) {
        const p = (parseFloat(getComputedStyle(frame).top) - story.getBoundingClientRect().top) / range();
        i = Math.max(0, Math.min(steps.length - 1, Math.floor(p * steps.length)));
        rail.style.setProperty('--p', (Math.max(0, Math.min(1, p)) * 100).toFixed(2) + '%');
      } else {
        const mid = innerHeight / 2; let bd = Infinity; i = 0;
        steps.forEach((s, j) => { const r = s.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid); if (d < bd) { bd = d; i = j; } });
      }
      show(i);
    };
    idx.forEach((s, j) => s.addEventListener('click', () => {
      if (!pinned()) return;
      const y = story.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(frame).top) + (j + .5) / steps.length * range();
      scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    }));
    addEventListener('scroll', tick, { passive: true });
    addEventListener('resize', tick); addEventListener('load', tick);
    tick();
  });


  // 02.1: numbered markers and their issues highlight together
  document.querySelectorAll('#problem .ev2').forEach(row => {
    const pins = [...row.querySelectorAll('.pin')], its = [...row.querySelectorAll('.issues li')];
    const light = j => { pins.forEach((p, x) => p.classList.toggle('hot', x === j)); its.forEach((n, x) => n.classList.toggle('hot', x === j)); };
    [pins, its].forEach(list => list.forEach((el, j) => { el.addEventListener('pointerenter', () => light(j)); el.addEventListener('pointerleave', () => light(-1)); }));
  });


  // auto interactions: mark groups live while on screen, stagger their children
  const groups = '.seq, .approach, .who, .principles, .issues, .path, .measures, .expect, .learn, .phones, .surf, .wgrid, .pstate, .sc.pan';
  document.querySelectorAll(groups).forEach(g => {
    [...g.children].forEach((c, i) => c.style.setProperty('--i', i));
    if (stat) { g.classList.add('live'); return; }
    watch(g, v => { if (v) g.classList.add('live'); if (g.matches('.sc.pan, .approach')) g.classList.toggle('live', v); }, { threshold: .2 });
  });
  // panning screens need their own viewport height
  document.querySelectorAll('.sc.pan').forEach(sc => { const set = () => sc.style.setProperty('--vh', sc.clientHeight + 'px'); set(); addEventListener('resize', set); });
  // where-answers grid: row/column indices for the dot cascade, then a scan across the rows
  const wg = document.querySelector('.wgrid');
  if (wg) {
    let r = -1, c = 0; const labels = [];
    [...wg.children].forEach(el => { if (el.classList.contains('wl')) { r++; c = 0; labels.push(el); } else if (el.classList.contains('wd')) { el.style.setProperty('--r', r); el.style.setProperty('--c', c++); } });
    if (!reduce) { let k = 0, t = null; watch(wg, v => { clearInterval(t); wg.classList.toggle('scan', v); if (v) t = setInterval(() => { labels.forEach((l, j) => l.classList.toggle('on', j === k)); k = (k + 1) % labels.length; }, 1400); }, { threshold: .4 }); }
  }
  // six old screens: a highlight walks the journey
  const sq = document.querySelector('#problem .seq');
  if (sq && !reduce) { sq.classList.add('walk'); const li = [...sq.children]; let k = 0, t = null; watch(sq, v => { clearInterval(t); if (v) t = setInterval(() => { li.forEach((x, j) => x.classList.toggle('on', j === k)); k = (k + 1) % li.length; }, 1600); else li.forEach(x => x.classList.remove('on')); }, { threshold: .3 }); }
  // 02.1 markers step through their issues
  document.querySelectorAll('#problem .ev2').forEach(row => {
    const pins = [...row.querySelectorAll('.pin')], its = [...row.querySelectorAll('.issues li')]; if (reduce || !pins.length) return;
    let k = 0, t = null, held = false;
    row.addEventListener('pointerenter', () => held = true); row.addEventListener('pointerleave', () => held = false);
    watch(row, v => { clearInterval(t); if (v) t = setInterval(() => { if (held) return; pins.forEach((p, x) => p.classList.toggle('hot', x === k)); its.forEach((n, x) => n.classList.toggle('hot', x === k)); k = (k + 1) % pins.length; }, 2200); }, { threshold: .4 });
  });


  // 02.2: scroll position picks the screen in front; earlier screens stack behind it
  const us = document.querySelector('.ustack');
  if (us) {
    const pin = us.querySelector('.ust-pin'), cards = [...us.querySelectorAll('.swap > img')], ticks = [...us.querySelectorAll('.ust-ticks i')], capName = us.querySelector('.ust-cap span'), st = [...us.querySelectorAll('.ust-steps li')], cells = [...us.querySelectorAll('.wgrid.mini [data-c]')];
    let cur = -1;
    const show = (k) => {
      if (k === cur) return; cur = k;
      const prev = cards.findIndex(c => c.classList.contains('on'));
      cards.forEach((c, i) => { c.classList.remove('out'); if (i !== k) c.classList.remove('on'); });
      if (prev >= 0 && prev !== k) cards[prev].classList.add('out');
      cards[k].classList.add('on');
      ticks.forEach((t, i) => { t.classList.toggle('on', i === k); t.classList.toggle('done', i < k); });
      capName.textContent = st[k].querySelector('b').textContent;
      st.forEach((l, i) => l.classList.toggle('on', i === k));
      cells.forEach(c => { const j = +c.dataset.c; c.classList.toggle('col', j === k); c.classList.toggle('seen', j < k); });
    };
    const tick = () => {
      if (getComputedStyle(us).display === 'none') return;
      const range = Math.max(1, us.offsetHeight - pin.offsetHeight);
      const p = (parseFloat(getComputedStyle(pin).top) - us.getBoundingClientRect().top) / range;
      show(Math.max(0, Math.min(cards.length - 1, Math.floor(p * cards.length))));
    };
    addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); addEventListener('load', tick); tick();
  }


  // 06: pinned member story — scroll position picks the step; screen swaps inside one phone and the ring marks the decision
  const ms = document.querySelector('.mstory');
  if (ms) {
    const pin = ms.querySelector('.ms-pin'), imgs = [...ms.querySelectorAll('.ms-phone .swap > img')], rings = [...ms.querySelectorAll('.ms-phone .ring')],
      li = [...ms.querySelectorAll('.ms-steps > li')], ticks = [...ms.querySelectorAll('.ms-ticks i')], capName = ms.querySelector('.ms-phone .cap span');
    ms.style.setProperty('--n', li.length); ms.querySelector('.ms-ticks').style.setProperty('--n', li.length);
    let cur = -1;
    const show = (k) => {
      if (k === cur) return;
      const prevSrc = cur >= 0 ? imgs[cur].getAttribute('src') + imgs[cur].style.cssText : null, nextSrc = imgs[k].getAttribute('src') + imgs[k].style.cssText;
      const prev = cur; cur = k;
      imgs.forEach((im, i) => { im.classList.remove('out'); if (i !== k) im.classList.remove('on'); });
      if (prev >= 0 && prevSrc !== nextSrc) imgs[prev].classList.add('out');
      imgs[k].classList.add('on');
      rings.forEach((r, i) => r.classList.toggle('on', i === k));
      li.forEach((l, i) => l.classList.toggle('on', i === k));
      ticks.forEach((t, i) => { t.classList.toggle('on', i === k); t.classList.toggle('done', i < k); });
      capName.textContent = li[k].querySelector('.mk').textContent.replace(/^\d+\.\d/, '').trim();
    };
    const tick = () => {
      if (getComputedStyle(pin).position !== 'sticky') return;
      const range = Math.max(1, ms.offsetHeight - pin.offsetHeight);
      const p = (parseFloat(getComputedStyle(pin).top) - ms.getBoundingClientRect().top) / range;
      show(Math.max(0, Math.min(li.length - 1, Math.floor(p * li.length))));
    };
    addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); addEventListener('load', tick); tick();
  }


  // process IA: walk My Plans, follow View Balance, walk Usage Summary
  const ia = document.querySelector('.ia2');
  if (ia && !reduce) {
    const a = [...ia.querySelectorAll('.surf:first-of-type li')], b = [...ia.querySelectorAll('.surf:last-of-type li')], seq = [...a, 'link', ...b];
    let k = 0, t = null;
    watch(ia, v => { clearInterval(t); if (v) t = setInterval(() => { const x = seq[k]; [...a, ...b].forEach(e => e.classList.toggle('hot', e === x)); ia.classList.toggle('linking', x === 'link'); k = (k + 1) % seq.length; }, 1100); }, { threshold: .35 });
  }


  // 07: compare in place — toggle Before/After on one phone; auto-alternates while visible until the reader uses it
  document.querySelectorAll('.flip').forEach(fl => {
    let manual = false, t = null;
    const set = (after) => { fl.classList.toggle('after', after); fl.querySelectorAll('.seg button').forEach(b => { const on = (b.dataset.v === 'a') === after; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
    fl.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => { manual = true; clearInterval(t); set(b.dataset.v === 'a'); }));
    if (!reduce) watch(fl, v => { clearInterval(t); if (v && !manual) t = setInterval(() => { if (fl.offsetParent) set(!fl.classList.contains('after')); }, 2600); }, { threshold: .5 });
  });

  // chapter tones: the page ground takes the current chapter's colour, so chapters blend instead of cutting
  (() => {
    if (stat) return;
    const tones = { problem: '#F6F8F3', why: '#FFFFFF', approach: '#FAF8F3', process: '#FFFFFF', solution: '#FAF8F3', journey: '#FFFFFF', numbers: '#F3F7EF', learnings: '#FFFFFF' };
    const chs = [...document.querySelectorAll('main > section.ch')], heroEl = document.querySelector('.hero');
    document.body.classList.add('tone');
    let last = '';
    const set = () => { const y = innerHeight * .55; let id = 'overview'; chs.forEach(c => { if (c.getBoundingClientRect().top < y) id = c.id; }); if (heroEl.getBoundingClientRect().bottom > y) id = ''; const t = tones[id] || '#FFFFFF'; if (t !== last) { last = t; document.body.style.backgroundColor = t; document.documentElement.style.setProperty('--tone', t); } };
    addEventListener('scroll', set, { passive: true }); set();
  })();

  // journey chain lights in sequence while visible
  const chain = document.getElementById('chain');
  if (chain && !reduce) { const st = [...chain.children]; let c = 0, t = null; watch(chain, v => { clearInterval(t); if (v) t = setInterval(() => { st.forEach((s, x) => s.classList.toggle('on', x < c)); c = c > st.length ? 0 : c + 1; }, 900); }, { threshold: .4 }); }

  // before/after tabs: click, arrow keys, auto-advance until the reader takes over
  const tabs = [...document.querySelectorAll('[role="tab"]')], list = document.querySelector('.tabs');
  const select = (t, focus) => { tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); p.hidden = !on; p.classList.toggle('in', on); }); if (focus) t.focus(); };
  const takeOver = () => { list.classList.remove('auto'); list.dataset.manual = 1; };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => { takeOver(); select(t); });
    t.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); takeOver(); select(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true); } });
    if (!reduce) { const pr = document.createElement('span'); pr.className = 'prog'; pr.setAttribute('aria-hidden', 'true'); t.append(pr); pr.addEventListener('animationend', () => select(tabs[(i + 1) % tabs.length])); }
  });
  if (!reduce) {
    const cmp = document.getElementById('cmp');
    cmp.addEventListener('pointerenter', () => list.classList.add('hold')); cmp.addEventListener('pointerleave', () => list.classList.remove('hold'));
    watch(list, v => { if (!list.dataset.manual) list.classList.toggle('auto', v); }, { threshold: .6 });
  }

  // top bar: current chapter, Contents menu, reading progress
  const secs = [...document.querySelectorAll('main > section')], nav = document.getElementById('chapters'), prog = document.getElementById('prog'), nowCh = document.getElementById('nowCh'), btn = document.getElementById('tocBtn');
  nav.innerHTML = secs.map((s, x) => '<li><a href="#' + s.id + '"><i>' + String(x + 1).padStart(2, '0') + '</i>' + s.dataset.name + '</a></li>').join('');
  const links = [...nav.querySelectorAll('a')]; let last = -2;
  const setOpen = (o) => { nav.hidden = !o; btn.setAttribute('aria-expanded', o); };
  btn.addEventListener('click', (e) => { e.stopPropagation(); setOpen(nav.hidden); });
  links.forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('click', (e) => { if (!nav.hidden && !nav.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !nav.hidden) { setOpen(false); btn.focus(); } });
  const sync = () => {
    const y = innerHeight * .35; let cur = -1;
    secs.forEach((s, x) => { if (s.getBoundingClientRect().top < y) cur = x; });
    if (cur !== last) {
      last = cur; links.forEach((a, x) => a.classList.toggle('cur', x === cur));
      if (cur >= 0) nowCh.innerHTML = '<i>' + String(cur + 1).padStart(2, '0') + '</i><b>' + secs[cur].dataset.name + '</b>';
      nowCh.classList.toggle('on', cur >= 0);
    }
    const h = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  };

  // side rail: chapters with their breakdown; the current chapter expands, the current part is marked
  const rail = document.getElementById('rail');
  if (rail) {
    const rl = document.getElementById('railList'), rc = document.getElementById('railCount'), rp = document.getElementById('railProg'), mainEl = document.querySelector('main');
    const pad = n => String(n).padStart(2, '0');
    secs.forEach(sec => sec.querySelectorAll('[data-sub]').forEach((el, j) => { if (!el.id) el.id = sec.id + '-' + (j + 1); }));
    rl.innerHTML = secs.map((sec, x) => { const all = [...sec.querySelectorAll('[data-sub]')], subs = all.length > 1 ? all : [];
      return '<li><a class="sa" href="#' + sec.id + '"><i>' + pad(x + 1) + '</i>' + sec.dataset.name + '</a>' + (subs.length ? '<div class="subs"><ul>' + subs.map(el => '<li><a href="#' + el.id + '">' + el.dataset.sub + '</a></li>').join('') + '</ul></div>' : '') + '</li>'; }).join('');
    const items = [...rl.children]; rail.classList.add('on');
    const top = el => el.getBoundingClientRect().top + scrollY;
    rl.querySelectorAll('a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const id = a.getAttribute('href').slice(1), el = document.getElementById(id); if (el) scrollTo({ top: Math.max(0, top(el) - 72), behavior: reduce ? 'auto' : 'smooth' }); history.replaceState(null, '', '#' + id); }));
    const rsync = () => {
      const y = scrollY + innerHeight * .35; let cur = 0;
      secs.forEach((s, x) => { if (top(s) <= y) cur = x; });
      rc.textContent = pad(cur + 1) + ' / ' + pad(secs.length);
      const p = Math.max(0, Math.min(1, (y - top(mainEl)) / mainEl.offsetHeight)); rp.style.setProperty('--p', (p * 100).toFixed(1) + '%');
      items.forEach((li, x) => {
        li.classList.toggle('cur', x === cur); li.classList.toggle('done', x < cur);
        const subs = [...li.querySelectorAll('.subs a')]; let sc = 0;
        subs.forEach((a, j) => { const el = document.getElementById(a.getAttribute('href').slice(1)); if (el && top(el) <= y) sc = j; });
        subs.forEach((a, j) => a.classList.toggle('cur', x === cur && j === sc));
      });
    };
    let rq = 0; const rtick = () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; rsync(); }); };
    addEventListener('scroll', rtick, { passive: true }); addEventListener('resize', rtick); addEventListener('load', rsync); rsync();
  }
  addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync);
  addEventListener('load', () => { const y = new URLSearchParams(location.search).get('y'); if (y) scrollTo({ top: +y, behavior: 'instant' }); sync(); });
  sync();
})();

