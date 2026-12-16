(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const motion = document.documentElement.classList.contains("motion");
  const raf = f => { let q = 0; return () => { if (!q) q = requestAnimationFrame(() => { q = 0; f(); }); }; };
  const restart = (el, c = "swap") => { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); };

  /* numbers: the final value is in the HTML; with motion it counts up once, on arrival */
  const count = el => { const end = +el.dataset.count, dec = +(el.dataset.dec || 0), suf = el.textContent.trim().endsWith("%") ? "%" : "", t0 = performance.now(), D = 1100;
    const fmt = v => v.toFixed(dec) + suf; const tick = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 4); el.textContent = fmt(end * e); if (k < 1) requestAnimationFrame(tick); else el.textContent = fmt(end); }; requestAnimationFrame(tick); };

  /* dot grids for the two client implementations: one dot per 1% of employees */
  $$(".dots").forEach(d => { const n = Math.round(parseFloat(d.getAttribute("aria-label"))); d.innerHTML = Array.from({ length: 100 }, (_, i) => `<i class="${i < n ? "on" : ""}" style="--i:${i}"></i>`).join(""); });

  /* reveal, once; siblings a beat apart */
  if (motion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const el = e.target; el.classList.add("in"); io.unobserve(el); $$("[data-count]", el).forEach(count); }), { rootMargin: "0px 0px -10% 0px" });
    $$(".rv").forEach(el => { const sib = [...el.parentElement.children].filter(c => c.classList.contains("rv")); el.style.setProperty("--d", Math.min(sib.indexOf(el), 4) * 70 + "ms"); io.observe(el); });
  } else $$(".rv").forEach(el => el.classList.add("in"));

  /* nav: current chapter and reading progress */
  const chs = $$("main > section.ch"), navA = $$(".nav-ch a"), navOl = $(".nav-ch ol"), prog = $(".nav-prog i"); let curCh = "";
  const onNav = () => { const y = innerHeight * .3; let c = chs[0]; chs.forEach(s => { if (s.getBoundingClientRect().top < y) c = s; });
    if (c.id !== curCh) { curCh = c.id; navA.forEach(a => { const on = a.getAttribute("href") === "#" + curCh; on ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"); if (on && navOl.scrollWidth > navOl.clientWidth) navOl.scrollTo({ left: a.parentElement.offsetLeft - 24, behavior: motion ? "smooth" : "auto" }); }); }
    const h = document.documentElement.scrollHeight - innerHeight; prog.style.setProperty("--p", h > 0 ? Math.min(1, scrollY / h) : 0); };
  addEventListener("scroll", raf(onNav), { passive: true }); onNav();

  /* hero: three redesigned steps in turn; pausable, and still with reduced motion */
  (() => { const ims = $$(".hero-scr img"), st = $$(".hero-steps li"), pb = $(".hero-pause"); let i = 0, t = 0, paused = !motion;
    const show = k => { i = k; ims.forEach((m, j) => m.classList.toggle("on", j === k)); st.forEach((s, j) => s.classList.toggle("on", j === k)); };
    const run = () => { clearInterval(t); if (!paused) t = setInterval(() => { if (!document.hidden) show((i + 1) % ims.length); }, 3400); };
    pb.setAttribute("aria-pressed", String(paused)); pb.textContent = paused ? "Play screens" : "Pause screens";
    pb.addEventListener("click", () => { paused = !paused; pb.setAttribute("aria-pressed", String(paused)); pb.textContent = paused ? "Play screens" : "Pause screens"; run(); });
    run(); })();

  /* where the rules lived: scrolling through the pinned diagram moves the chips from where the original kept them to the step they govern */
  (() => { const w = $("#where"); if (!w) return; const j = $(".journey", w), off = $$(".j-off span", w), steps = $$(".j-steps li", w), bs = $$(".where-sw button", w);
    const C = { lock: $(".c-lock", w), cost: $(".c-cost", w), total: $(".c-total", w), fam: $(".c-fam", w) };
    const place = () => { if (innerWidth <= 760) return; const jr = j.getBoundingClientRect(), x = el => el.getBoundingClientRect().left - jr.left;
      const set = (c, x0, y0, x1, y1) => { c.style.setProperty("--x0", x0 + "px"); c.style.setProperty("--y0", y0 + "px"); c.style.setProperty("--x1", x1 + "px"); c.style.setProperty("--y1", y1 + "px"); };
      set(C.lock, x(off[0]), 30, x(steps[0]), 150); set(C.cost, x(off[1]), 30, x(steps[1]), 150);
      set(C.fam, x(off[1]) + C.cost.offsetWidth + 8, 30, x(steps[2]), 150); set(C.total, x(off[2]), 30, x(steps[1]), 190); };
    let state = -1, manual = 0;
    const setState = b => { if (b === state) return; state = b; w.classList.toggle("b", !!b); bs.forEach((x, k) => x.setAttribute("aria-pressed", String(k === b))); };
    bs.forEach((b, k) => b.addEventListener("click", () => { setState(k); manual = scrollY; }));
    const pinned = () => motion && innerWidth > 760;
    const onScroll = () => { if (!pinned()) return; if (manual && Math.abs(scrollY - manual) < 120) return; manual = 0; const r = w.getBoundingClientRect(), p = -r.top / Math.max(1, r.height - innerHeight); setState(p > .45 ? 1 : 0); };
    if (!motion) w.classList.add("nopin");
    setState(0); place(); addEventListener("resize", raf(place)); (document.fonts ? document.fonts.ready : Promise.resolve()).then(place);
    addEventListener("scroll", raf(onScroll), { passive: true }); onScroll(); })();

  /* original portal: the issue being read scrolls the screenshot to its area and dims the rest; a click does the same */
  (() => { const op = $(".op"), fr = $(".op-fr"), hl = $(".op-hl"), img = $(".op-img"), ss = $$(".op-s"); let cur = null;
    const focus = s => { if (s === cur) return; cur = s; ss.forEach(x => x.classList.toggle("on", x === s)); if (!s) { op.classList.remove("focus"); return; }
      const [x, y, w, h] = s.dataset.reg.split(",").map(Number); Object.assign(hl.style, { left: x + "%", top: y + "%", width: w + "%", height: h + "%" }); op.classList.add("focus");
      const H = img.offsetHeight; fr.scrollTo({ top: Math.max(0, H * (y + h / 2) / 100 - fr.clientHeight / 2), behavior: motion ? "smooth" : "auto" }); };
    ss.forEach(s => $("button", s).addEventListener("click", () => focus(s)));
    if (motion && "IntersectionObserver" in window && matchMedia("(min-width: 861px)").matches) {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) focus(e.target); }), { rootMargin: "-45% 0px -45% 0px" }); ss.forEach(s => io.observe(s)); } })();

  /* tabs helper: roving focus, arrow keys, a swap animation on the new panel */
  const tabs = (list, onPick) => { const ts = $$("[role=tab]", list); const pick = (i, foc) => { ts.forEach((t, k) => { const on = k === i; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; const p = t.getAttribute("aria-controls"); if (p) document.getElementById(p).hidden = !on; });
      if (foc) ts[i].focus(); if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: ts[i].offsetLeft - 16, behavior: motion ? "smooth" : "auto" }); onPick && onPick(i, ts[i]); };
    ts.forEach((t, i) => { t.addEventListener("click", () => pick(i)); t.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + ts.length) % ts.length, true); } if (e.key === "Home") { e.preventDefault(); pick(0, true); } if (e.key === "End") { e.preventDefault(); pick(ts.length - 1, true); } }); });
    return pick; };

  /* findings → decisions */
  tabs($(".fx-l"), (i, t) => restart(document.getElementById(t.getAttribute("aria-controls"))));

  /* process timeline: the line fills to the chosen stage; arrows step */
  (() => { const tl = $(".tl"), line = $(".tl-line i"), ts = $$(".tl-s [role=tab]"), [pv, nx] = $$(".tl-nav .rnd"); let cur = 0;
    const pick = tabs($(".tl-s"), (i, t) => { cur = i; line.style.setProperty("--tp", i / (ts.length - 1)); ts.forEach((x, k) => x.classList.toggle("done", k < i)); pv.disabled = i === 0; nx.disabled = i === ts.length - 1; restart(document.getElementById(t.getAttribute("aria-controls"))); });
    pv.addEventListener("click", () => pick(cur - 1)); nx.addEventListener("click", () => pick(cur + 1)); pv.disabled = true; })();

  /* requirements: pick one to see where it applies; the illustration takes each company's dependant limit */
  (() => { const bs = $$(".rq-l button"), js = $$(".rq-j li"), jl = $(".rq-j");
    bs.forEach(b => b.addEventListener("click", () => { const on = b.getAttribute("aria-pressed") !== "true"; bs.forEach(x => x.setAttribute("aria-pressed", String(x === b && on)));
      jl.classList.toggle("any", on); js.forEach((li, k) => li.classList.toggle("on", on && (b.dataset.at === "all" || +b.dataset.at === k))); }));
    const rs = $$(".cfg-sw [role=radio]"), n = $(".cfg-n"), slots = $(".cfg-slots");
    const lim = v => { rs.forEach(r => { const on = +r.dataset.lim === v; r.setAttribute("aria-checked", String(on)); r.tabIndex = on ? 0 : -1; }); n.textContent = v;
      slots.innerHTML = `<i class="self" style="--i:0" title="Self"></i>` + Array.from({ length: v }, (_, k) => `<i class="${k < 2 ? "on" : ""}" style="--i:${k + 1}"></i>`).join(""); };
    rs.forEach((r, i) => { r.addEventListener("click", () => lim(+r.dataset.lim)); r.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const k = (i + d + rs.length) % rs.length; lim(+rs[k].dataset.lim); rs[k].focus(); } }); });
    lim(3); })();

  /* compare: drag the handle (or use the arrow keys on it); each tab loads the same moment, original and redesign */
  (() => { const fr = $(".cmp-fr"), r = $(".cmp-r"), a = $(".cmp-a img"), b = $(".cmp-b"), ca = $(".cmp-ca"), cb = $(".cmp-cb");
    const setX = v => fr.style.setProperty("--x", v + "%");
    r.addEventListener("input", () => { fr.classList.remove("glide"); setX(r.value); });
    r.addEventListener("pointerdown", () => fr.classList.add("drag")); addEventListener("pointerup", () => fr.classList.remove("drag"));
    tabs($(".cmp-tabs"), (i, t) => { a.src = t.dataset.a; b.src = t.dataset.b; a.alt = "Original: " + t.dataset.ca; b.alt = "Redesign: " + t.dataset.cb; ca.textContent = t.dataset.ca; cb.textContent = t.dataset.cb; restart(fr); fr.classList.add("glide"); r.value = 50; setX(50); });
    a.alt = "Original: " + ca.textContent; b.alt = "Redesign: " + cb.textContent;
    /* a one-time nudge shows the handle moves */
    if (motion && "IntersectionObserver" in window) { const io = new IntersectionObserver(es => { if (!es[0].isIntersecting) return; io.disconnect(); fr.classList.add("glide"); setX(30); setTimeout(() => { setX(50); setTimeout(() => fr.classList.remove("glide"), 800); }, 700); }, { threshold: .6 }); io.observe(fr); } })();

  /* walkthrough: the moment being read sets the screen and the area it points at */
  (() => { const ss = $$(".wk-s"), ims = $$(".wk-scr > img"), dots = $$(".wk-dots li"), hl = $(".wk-hl"); let cur = -1;
    const show = i => { if (i === cur) return; cur = i; ss.forEach((s, k) => s.classList.toggle("on", k === i)); ims.forEach((m, k) => m.classList.toggle("on", k === i)); dots.forEach((d, k) => d.classList.toggle("on", k <= i));
      const h = ss[i].dataset.hl; if (h) { const [x, y, w, hh] = h.split(",").map(Number); Object.assign(hl.style, { left: x + "%", top: y + "%", width: w + "%", height: hh + "%" }); hl.classList.add("on"); } else hl.classList.remove("on"); };
    if ("IntersectionObserver" in window) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) show(ss.indexOf(e.target)); }), { rootMargin: "-45% 0px -45% 0px" }); ss.forEach(s => io.observe(s)); }
    show(0); })();
})();
