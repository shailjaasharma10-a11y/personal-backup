
  /* ================= BEHAVIOUR (one motion language: fade + rise, line drawing, crossfades, counting) ================= */
  const M = MO(), calm = !!M;
  const EASE = "cubic-bezier(.25,.1,.25,1)";
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const once = (el, fn, opts = {}) => { if (!el) return; if (!("IntersectionObserver" in window)) return fn(); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), opts); io.observe(el); };
  const progress = (el, fn, offset = ["start start", "end end"]) => { if (calm) M.scroll(p => fn(Math.min(1, Math.max(0, p))), { target: el, offset }); };

  /* reveal */
  $$("[data-r]").forEach(el => { const sib = [...el.parentElement.children].filter(c => c.hasAttribute("data-r")); el.style.setProperty("--d", Math.min(sib.indexOf(el), 4) * 80 + "ms"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -10% 0px" }); });

  /* hero: metadata → headline → copy → product; light parallax */
  if (calm) {
    M.animate($("[data-h=meta]"), { opacity: [0, 1] }, { duration: .6, ease: [.25, .1, .25, 1] });
    M.animate($$("[data-h=line]"), { y: ["105%", "0%"] }, { duration: .9, ease: [.22, 1, .36, 1], delay: M.stagger(.1, { startDelay: .15 }) });
    M.animate($$("[data-h=copy]"), { opacity: [0, 1], y: [14, 0] }, { duration: .7, ease: [.25, .1, .25, 1], delay: M.stagger(.08, { startDelay: .5 }) });
    M.animate($("[data-h=shot]"), { opacity: [0, 1], y: [48, 0] }, { duration: 1, ease: [.22, 1, .36, 1], delay: .7 });
    M.scroll(M.animate($(".e-parallax"), { y: [0, -32] }, { ease: "linear" }), { target: $("#overview"), offset: ["start start", "end start"] });
  }

  /* 01 journey */
  (function () {
    const shots = $$(".e-jshots img"); const jp = { show: i => shots.forEach((im, k) => im.classList.toggle("on", k === i)) };
    const tabs = $$(".e-steps [role=tab]"), line = $(".e-line i"), desc = $(".e-jdesc"); let cur = 0;
    const set = (i, f) => { line.style.transform = `scaleX(${f ?? i / (STEPS.length - 1)})`; if (i === cur) return; cur = i;
      tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.classList.toggle("done", k < i); }); jp.show(i);
      desc.innerHTML = `<span class="k">${pad(i + 1)} · ${STEPS[i][0]}</span><b>${STEPS[i][2]}</b><span class="d">${esc(STEPS[i][1])}</span>`; desc.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: EASE }); };
    let auto = calm, timer = null, inView = false;
    const tick = () => { clearTimeout(timer); if (!auto || !inView) return; timer = setTimeout(() => { set((cur + 1) % STEPS.length); tick(); }, 3200); };
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; tick(); }, { threshold: .4 }).observe($(".e-jstage"));
    tabs.forEach((t, i) => t.addEventListener("click", () => { auto = false; clearTimeout(timer); set(i); }));
    set(0, 0);
  })();

  /* 02 Ananya: needs arrive one by one; the rule words follow; the statement fills in as it's read */
  $$(".e-asks li").forEach(li => once(li, () => li.classList.add("in"), { rootMargin: "0px 0px -35% 0px" }));
  $$(".e-rulewords span").forEach((sp, i) => sp.style.setProperty("--i", i));
  once($(".e-rulewords"), () => $(".e-rulewords").classList.add("in"), { rootMargin: "0px 0px -20% 0px" });
  const say = $("#say");
  if (calm) M.scroll(p => say.style.setProperty("--p", Math.min(1, Math.max(0, p * 1.6)).toFixed(3)), { target: say, offset: ["start 85%", "end 40%"] }); else say.style.setProperty("--p", 1);

  /* 03 findings: the finding at the centre leads; its shipped screen crossfades in as evidence */
  (function () {
    const items = $$(".e-finds li"), figs = $$(".e-evid-stack figure"), cur = $(".e-count .cur"), prog = $(".e-prog i");
    const set = i => { items.forEach((li, k) => { li.classList.toggle("on", k === i); }); figs.forEach((f, k) => f.classList.toggle("on", k === i)); cur.textContent = pad(i + 1); prog.style.transform = `scaleX(${(i + 1) / items.length})`; };
    if (small() || !calm) { items.forEach(li => li.classList.add("on")); set(0); items.forEach(li => li.classList.add("on")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(+e.target.dataset.i); }), { rootMargin: "-45% 0px -45% 0px" });
    items.forEach(li => io.observe(li)); set(0);
  })();

  /* 04 chapters: copy settles, the product enters from the side, then its demo plays the decision once */
  const DEMO = [
    async go => { const w = $("#who"); await wait(900); if (!go()) return; $(".wAdd", w).click(); await wait(1000); if (!go()) return; $('.rel-list button[data-rel="Child 1"]', w)?.click(); await wait(800); if (go() && !$(".wMenu", w).hidden) $(".wAdd", w).click(); },
    async go => { const r = $("#cvTop"); r.value = 0; r.dispatchEvent(new Event("input")); for (const v of [2]) { await wait(1200); if (!go()) return; r.value = v; r.dispatchEvent(new Event("input")); } },
    async go => { for (const i of [0, 1, 2]) { await wait(1200); if (!go()) return; $(`#claims button[data-i="${i}"]`).click(); } },
    null,
    async go => { await wait(1100); if (!go()) return; const fx = $("#cmFx"); if (!fx.checked && !fx.disabled) { fx.checked = true; fx.dispatchEvent(new Event("change")); } },
    async go => { for (const i of [1, 2]) { await wait(1500); if (!go()) return; $$("#cfg [role=tab]")[i].click(); } }
  ];
  /* the top-up line in the sum follows the slider */
  const cvTop = $("#cvTop"); if (cvTop) { const upd = () => setNum($(".cvTopV"), TOP[+cvTop.value], inr, true); cvTop.addEventListener("input", upd); upd(); }
  (function () {
    const scs = $$(".e-scene"), pts = $$(".e-ptabs [role=tab]"), played = new Set(), alive = scs.map(() => true); let cur = 0, auto = calm, timer = null, inView = false;
    scs.forEach((sc, i) => sc.addEventListener("pointerdown", () => { alive[i] = false; auto = false; clearTimeout(timer); }, { capture: true }));
    const play = i => { if (played.has(i)) return; played.add(i); if (calm && DEMO[i]) setTimeout(() => DEMO[i](() => alive[i]), 400); };
    const show = (i, focus) => { if (i === cur && scs[i].classList.contains("in")) return; scs[cur].hidden = true; scs[cur].classList.remove("in"); cur = i; scs[i].hidden = false; dispatchEvent(new Event("resize"));
      requestAnimationFrame(() => scs[i].classList.add("in")); pts.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; }); if (focus) pts[i].focus(); play(i); tick(); };
    const tick = () => { clearTimeout(timer); pts.forEach(t => t.classList.remove("run")); if (!auto || !inView) return; void pts[cur].offsetWidth; pts[cur].classList.add("run"); timer = setTimeout(() => show((cur + 1) % scs.length), 9000); };
    pts.forEach((t, i) => t.addEventListener("click", () => { auto = false; show(i); }));
    $(".e-ptabs").addEventListener("keydown", e => { if (e.key === "ArrowRight") { auto = false; show(Math.min(scs.length - 1, cur + 1), true); } if (e.key === "ArrowLeft") { auto = false; show(Math.max(0, cur - 1), true); } });
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) { scs[cur].classList.add("in"); play(cur); } tick(); }, { threshold: .25 }).observe($(".e-probs").parentElement.querySelector(".e-scenes"));
  })();

  /* the lock-in: the old pop-up gives way to the shipped page, then the proposed next step arrives */
  (function () {
    const lock = $("#lock"); if (!lock) return; const b = $(".e-lock-imgs .b", lock), a = $(".e-lock-imgs .a", lock), nx = $(".e-lock-next", lock), ks = $$(".e-lock-k span", lock);
    const paint = k => { const x = Math.min(1, Math.max(0, (k - .15) / .35)); a.style.opacity = x; b.style.opacity = 1 - x * .9; a.style.clipPath = `inset(0 ${(1 - x) * 100}% 0 0)`;
      const n = Math.min(1, Math.max(0, (k - .62) / .25)); nx.style.opacity = n; nx.style.transform = `translateY(${(1 - n) * 24}px)`; nx.style.pointerEvents = n > .5 ? "" : "none";
      const s = n > .5 ? 2 : x > .5 ? 1 : 0; ks.forEach((e, j) => e.classList.toggle("on", j === s)); };
    if (!calm || small()) { paint(1); return; }
    progress(lock, paint, ["start 60%", "end end"]); paint(0);
  })();

  /* before / after: Reveal, Sticky or Slide over; drag the handle (or anywhere), arrow keys via the range input */
  (function () {
    const r = $("#reveal"); if (!r) return; const box = r.closest(".e-cmp"), input = $("input", r), tabs = $$(".e-cmp-tabs [role=tab]", box); let drag = false;
    const set = p => { p = Math.max(0, Math.min(100, p)); r.style.setProperty("--pos", p + "%"); input.value = p; input.setAttribute("aria-valuetext", `${Math.round(p)}% before, ${Math.round(100 - p)}% after`); };
    const at = e => (e.clientX - r.getBoundingClientRect().left) / r.offsetWidth * 100;
    r.addEventListener("pointerdown", e => { drag = true; r.setPointerCapture(e.pointerId); box.classList.add("drag"); set(at(e)); });
    r.addEventListener("pointermove", e => { if (drag) set(at(e)); });
    const end = () => { drag = false; box.classList.remove("drag"); }; r.addEventListener("pointerup", end); r.addEventListener("pointercancel", end);
    input.addEventListener("input", () => set(+input.value));
    tabs.forEach(t => t.addEventListener("click", () => { box.dataset.mode = t.dataset.m; tabs.forEach(x => x.setAttribute("aria-selected", String(x === t))); set(50); }));
    /* a short hint the first time it's seen: the handle eases across and back */
    once(r, () => { if (!calm) return; const t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 1600); if (drag) return; set(50 - Math.sin(k * Math.PI) * 18); if (k < 1) requestAnimationFrame(f); }; setTimeout(() => requestAnimationFrame(f), 400); }, { threshold: .6 });
    set(50);
  })();

  /* transitions: screens unmask, problems and figures arrive in sequence, results open out */
  if (calm) {
    $$(".frame, .app, .e-cmp-stage").filter(el => !el.closest(".e-hero, .e-evid-stack, .e-jui, .e-scene")).forEach(el => { el.classList.add("tx-mask"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -12% 0px" }); });
    $$(".e-rlist > div").forEach((d, i) => d.style.setProperty("--i", i));
    const res = $("#results");
    M.scroll(p => { const k = Math.min(1, Math.max(0, p)), e = 1 - Math.pow(1 - k, 3), side = (1 - e) * Math.min(64, innerWidth * .05), r = (1 - e) * 40;
      res.style.clipPath = `inset(0 ${side}px 0 ${side}px round ${r}px ${r}px 0 0)`; }, { target: res, offset: ["start end", "start 25%"] });
  }

  /* numbers count once, then settle on the exact figure */
  $$("[data-count]").forEach(el => once(el, () => { const v = +el.dataset.count, f = el.dataset.fmt; if (!calm) { el.textContent = fmtMetric(v, f); return; }
    const t0 = performance.now(), D = 1400; const tick = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = fmtMetric(v * e, f); if (k < 1) requestAnimationFrame(tick); else el.textContent = fmtMetric(v, f); }; requestAnimationFrame(tick); }, { threshold: .6 }));
  $$(".e-results .bar").forEach(b => once(b, () => b.classList.add("in"), { threshold: .6 }));

  /* nav: small, with a tiny active dot */
  const secs = NAV.flatMap(g => g[1]).map(id => $("#" + id)).filter(Boolean), links = $$("#links a"); let lastG = -1;
  const onScroll = () => { const y = scrollY + innerHeight * .35; let id = "overview"; secs.forEach(s => { if (s.offsetTop <= y) id = s.id; });
    const gi = NAV.findIndex(g => g[1].includes(id)); if (gi !== lastG) { lastG = gi; links.forEach((a, k) => k === gi ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); }
    document.documentElement.classList.toggle("on-dark", id === "results"); };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true }); onScroll();

