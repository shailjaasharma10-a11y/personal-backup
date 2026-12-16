  /* ================= BEHAVIOUR · v16: the page demonstrates itself; any touch hands over control ================= */
  const M = MO(), calm = !!M;
  /* motion tokens (mirrored in ed.css): fast micro-interactions, standard component changes, section reveals */
  const MT = { fast: .18, std: .26, sec: .5, ease: [.22, 1, .36, 1], stagger: .05 };
  const once = (el, fn, opts = {}) => { if (!el) return; if (!("IntersectionObserver" in window)) return fn(); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), opts); io.observe(el); };
  /* "in view" means the component fills the screen: wholly visible, or covering most of the viewport */
  const TH = Array.from({ length: 21 }, (_, i) => i / 20);
  const full = e => e.isIntersecting && (e.intersectionRatio >= .85 || e.intersectionRect.height >= innerHeight * .6);
  /* run tick every ms while el is on screen; hovering or focusing pauses it; stop() ends it for good */
  function loop(el, tick, ms, opt = {}) {
    let vis = false, t = null, stopped = !calm, hold = false;
    const go = () => { clearInterval(t); t = null; if (vis && !stopped && !hold && !document.hidden) t = setInterval(tick, ms); };
    const seen = opt.part ? (e => e.isIntersecting && (e.intersectionRatio >= .35 || e.intersectionRect.height >= innerHeight * .35)) : full;
    if (el && "IntersectionObserver" in window) new IntersectionObserver(([e]) => { vis = seen(e); go(); }, { threshold: TH }).observe(el);
    if (opt.hold) { const on = () => { hold = true; go(); }, off = () => { hold = false; go(); }; el.addEventListener("mouseenter", on); el.addEventListener("mouseleave", off); el.addEventListener("focusin", on); el.addEventListener("focusout", off); }
    document.addEventListener("visibilitychange", go);
    return { stop() { stopped = true; go(); }, resume() { if (!calm) return; stopped = false; go(); } };
  }

  /* reveal: fade + short rise, staggered among siblings */
  $$("[data-r]").forEach(el => { const sib = [...el.parentElement.children].filter(c => c.hasAttribute("data-r")); el.style.setProperty("--d", Math.min(sib.indexOf(el), 3) * 70 + "ms"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -8% 0px" }); });

  /* hero: label → headline lines rise out of a mask → copy → the product unmasks; done in about a second */
  if (calm) {
    M.animate($("[data-h=meta]"), { opacity: [0, 1] }, { duration: MT.std });
    M.animate($$("[data-h=line]"), { y: ["105%", "0%"] }, { duration: MT.sec, ease: MT.ease, delay: M.stagger(MT.stagger * 1.5, { startDelay: .05 }) });
    M.animate($$("[data-h=copy]"), { opacity: [0, 1], y: [10, 0] }, { duration: MT.std * 1.4, ease: MT.ease, delay: M.stagger(MT.stagger, { startDelay: .3 }) });
    setTimeout(() => $(".ed-hero2")?.classList.add("lit"), 650);
    setTimeout(() => $(".ed-fan")?.classList.add("in"), 500);

  }
  /* images fade up from a soft blur once loaded; the shimmer behind them stops */
  $$("img").forEach(im => { const done = () => im.classList.add("ld"); if (im.complete && im.naturalWidth) done(); else { im.addEventListener("load", done, { once: true }); im.addEventListener("error", done, { once: true }); } });
  if (!calm) { $(".ed-hero2")?.classList.add("lit"); $(".ed-fan")?.classList.add("in"); }
  /* step cards: click one to open that step in the prototype */
  $$(".ed-card").forEach(c => c.addEventListener("click", () => { const app = $("#tportal"); if (!app) return; $("#experience").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); setTimeout(() => { app.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); app.__go(+c.dataset.go); }, 700); }));
  /* every section draws its top hairline as it arrives: one continuous thread down the page */
  $$(".ed-s").forEach(sec => once(sec, () => sec.classList.add("seen"), { rootMargin: "0px 0px -15% 0px" }));
  /* the rail: its index follows the block being read; the problem statement highlights its key phrases on arrival */
  $$(".ed-rail2").forEach(r => { const pl = $$("a[data-p]", r); if (pl.length) { const sec = r.closest(".ed-s"); const mark = id => pl.forEach(a => { const on = a.dataset.p === id; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
      $$(".ed-tabs", sec).forEach(b => b.addEventListener("tab", e => mark(e.detail))); const first = $(".ed-tabs [role=tabpanel]:not([hidden])", sec); if (first) mark(first.id); }
    const links = $$("a[data-b]", r); if (!links.length) return; const set = id => links.forEach(a => { const on = a.dataset.b === id; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(e.target.id); }), { rootMargin: "-35% 0px -60% 0px" }); links.forEach(a => { const b = $("#" + a.dataset.b); if (b) io.observe(b); }); set(links[0].dataset.b); });
  $$(".ed-problem").forEach(p => once(p, () => p.classList.add("in"), { threshold: .4 }));
  $$(".ed-stats").forEach(p => once(p, () => p.classList.add("in"), { threshold: .3 }));
  $$(".ed-proto").forEach(p => once(p, () => p.classList.add("in"), { threshold: .15 }));
  $$(".ed-efi .ed-find").forEach(f => once(f, () => f.classList.add("in"), { threshold: .35 }));
  /* diagrams assemble part by part */
  $$(".ed-asm").forEach(d => { [...d.children].forEach((c, i) => c.style.setProperty("--i", i)); once(d, () => d.classList.add("in"), { threshold: .6 }); });

  /* 02 evidence: pins cycle through the issues while in view; hovering one takes over */
  (function () {
    const fig = $(".ed-annot"); if (!fig) return; const pins = $$(".ed-annot .pin"), items = $$(".ed-pins li"); let k = -1;
    const port = $(".ed-port", fig);
    const set = i => { pins.forEach((p, j) => p.classList.toggle("hot", j === i)); items.forEach((l, j) => l.classList.toggle("hot", j === i)); fig.classList.toggle("focus", i !== null);
      if (port && i !== null) { const p = pins[i]; port.scrollTo({ top: Math.max(0, p.offsetTop - port.clientHeight * .4), behavior: reduce ? "auto" : "smooth" }); } };
    [...pins, ...items].forEach(el => { const i = +el.dataset.pin; el.addEventListener("mouseenter", () => set(i)); el.addEventListener("focus", () => set(i)); el.addEventListener("click", () => set(i)); });
    once(fig, () => fig.classList.add("pins-in"), { threshold: .2 });
    /* scroll drives the highlight: as the panel passes through the screen, issues 1 → 4 light up in turn */
    const panel = $(".x-why") || $(".ed-why-g"); let manual = false, last = -2;
    panel.addEventListener("mouseenter", () => { manual = true; }); panel.addEventListener("mouseleave", () => { manual = false; last = -2; });
    if (calm && panel) M.scroll(p => { if (manual) return; const i = p <= 0 || p >= 1 ? -1 : Math.min(pins.length - 1, Math.floor(p * pins.length)); if (i === last) return; last = i; set(i < 0 ? null : i); }, { target: panel, offset: ["start 70%", "end 45%"] });
    else set(0);
  })();

  /* a two-state stage that flips by itself while seen; a click or arrow key makes it the reader's */
  function flipper(box, tabs, set, ms, auto = true) {
    const l = auto ? loop(box, () => set(1 - +(box.dataset.i ?? 0), true), ms) : { stop() {} };
    tabs.forEach((t, i) => { t.addEventListener("click", () => { l.stop(); set(i, true); });
      t.addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault(); l.stop(); set(1 - i, true); tabs[1 - i].focus(); }); });
  }
  /* 04 old ↔ new */
  (function () {
    const box = $(".ed-swap"); if (!box) return; const tabs = $$("[role=tab]", box), V = ["old", "new"];
    const set = i => { box.dataset.i = i; box.dataset.mode = V[i]; tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; }); };
    set(calm ? 0 : 1); flipper(box, tabs, set, 3200);
  })();
  /* 04 each decision: before ↔ after on one stage */
  $$(".ed-ba.x-sbs .ed-shot").forEach(f => f.classList.add("on"));
  $$(".ed-ba").forEach((ba, n) => {
    const figs = $$(".ed-shot", ba); if (figs.length !== 2 || ba.classList.contains("x-sbs")) return; ba.classList.add("js");
    const labels = figs.map(f => ($(".ed-tag", f)?.textContent || "").trim()), caps = figs.map((f, i) => $("figcaption", f).textContent.slice(labels[i].length).trim());
    const uniq = labels[0] !== labels[1], names = uniq ? labels.map(l => l[0] + l.slice(1).toLowerCase()) : caps;
    const stage = document.createElement("div"); stage.className = "ed-ba-stage"; figs.forEach(f => stage.appendChild(f));
    const seg = document.createElement("div"); seg.className = "ed-seg"; seg.setAttribute("role", "tablist"); seg.setAttribute("aria-label", "Compare screens");
    seg.innerHTML = names.map((t, i) => `<button type="button" role="tab" id="ba${n}t${i}" aria-controls="ba${n}p${i}">${esc(t)}</button>`).join("") + '<span class="ind" aria-hidden="true"></span>';
    const cap = document.createElement("p"); cap.className = "ed-ba-cap";
    figs.forEach((f, i) => { f.id = `ba${n}p${i}`; f.setAttribute("role", "tabpanel"); f.setAttribute("aria-labelledby", `ba${n}t${i}`); });
    ba.append(seg, stage, cap); const tabs = $$("button", seg); let cur = -1;
    const fit = () => { if (cur >= 0) stage.style.height = figs[cur].offsetHeight + "px"; }; if ("ResizeObserver" in window) new ResizeObserver(fit).observe(ba); figs.forEach(f => $("img", f).addEventListener("load", fit));
    const set = (i, wipe) => { if (i === cur) return; cur = i; ba.dataset.i = i; seg.dataset.i = i; tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      figs.forEach((f, k) => { f.classList.toggle("on", k === i); f.classList.toggle("wipe", k === i && !!wipe); f.setAttribute("aria-hidden", String(k !== i)); }); fit();
      cap.innerHTML = (uniq ? `<span class="ed-tag">${esc(labels[i])}</span>` : "") + esc(uniq ? caps[i] : $("img", figs[i]).alt); };
    ba.__set = set; set(0); flipper(ba, tabs, set, 3400, !ba.closest('.ed-tabs[data-auto="seq"]'));
  });

  /* tabs: one frame, several states. data-auto plays them while the component fills the screen;
     "seq" walks each decision original → redesign → next. Any click or key hands over control. */
  $$(".ed-tabs").forEach(box => {
    const list = $(".ed-tabs-l", box), tbs = $$(":scope > .ed-tabs-l > [role=tab]", box), panels = $$(":scope > .ed-tabs-p > [role=tabpanel]", box), bar = $(".ed-tabs-bar i", box); let cur = -1, l = { stop() {} };
    const set = (i, user) => { if (i === cur) return; const first = cur < 0; cur = i; box.dataset.i = i;
      tbs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; t.classList.remove("tick"); });
      void tbs[i].offsetWidth; tbs[i].classList.add("tick");
      panels.forEach((p, k) => { p.hidden = k !== i; });
      const t = tbs[i]; bar.style.transform = `translateX(${t.offsetLeft}px) scaleX(${t.offsetWidth / Math.max(1, list.clientWidth)})`;
      if (!first && calm) M.animate(panels[i], { opacity: [0, 1], y: [10, 0] }, { duration: MT.std * 1.6, ease: MT.ease });
      const ba = $(".ed-ba", panels[i]); if (ba && ba.__set && box.dataset.auto === "seq" && !user) ba.__set(0);
      box.dispatchEvent(new CustomEvent("tab", { detail: panels[i].id })); };
    /* a timer fills under the active tab while the group plays itself; a click on a tab, the panel or Pause stops it until Play */
    let pp = null;
    const paint = on => { if (!pp) return; pp.setAttribute("aria-pressed", String(!on)); pp.innerHTML = on ? '<i class="pa" aria-hidden="true"></i>Pause' : '<i class="pl" aria-hidden="true"></i>Play'; pp.setAttribute("aria-label", on ? "Pause auto-play" : "Play auto-play"); };
    const stop = () => { l.stop(); box.classList.remove("auto-run"); paint(false); };
    const play = () => { box.classList.add("auto-run"); const t = tbs[cur]; t.classList.remove("tick"); void t.offsetWidth; t.classList.add("tick"); l.resume && l.resume(); paint(true); };
    const per = box.dataset.auto === "seq" ? 6400 : +box.dataset.auto || 0;
    if (per && calm) { box.classList.add("auto-run", "has-auto"); box.style.setProperty("--auto", per + "ms"); new IntersectionObserver(([e]) => box.classList.toggle("vis", e.isIntersecting && (e.intersectionRatio >= .35 || e.intersectionRect.height >= innerHeight * .35)), { threshold: TH }).observe(box);
      pp = document.createElement("button"); pp.type = "button"; pp.className = "ed-tabs-pp"; list.after(pp); paint(true);
      pp.addEventListener("click", () => { box.classList.contains("auto-run") ? stop() : play(); });
      const place = () => { pp.style.top = list.offsetTop + list.offsetHeight + 12 + "px"; }; place(); addEventListener("resize", place); }
    tbs.forEach((t, i) => { t.addEventListener("click", () => { stop(); set(i, true); });
      t.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); stop(); const j = (i + d + tbs.length) % tbs.length; set(j, true); tbs[j].focus(); }); });
    box.addEventListener("pointerdown", e => { if (e.target.closest(".ed-tabs-p")) stop(); });
    const a = box.dataset.auto;
    if (a === "seq") l = loop(box, () => { const ba = $(".ed-ba", panels[cur]); if (ba && ba.__set && +ba.dataset.i === 0) ba.__set(1, true); else set((cur + 1) % tbs.length); }, 3200);
    else if (a) l = loop(box, () => set((cur + 1) % tbs.length), +a, { part: true });
    box.__open = id => { const k = panels.findIndex(p => p.id === id || p.querySelector("#" + CSS.escape(id))); if (k < 0) return false; stop(); set(k, true); return true; };
    addEventListener("resize", () => { const t = tbs[cur]; if (t) bar.style.transform = `translateX(${t.offsetLeft}px) scaleX(${t.offsetWidth / Math.max(1, list.clientWidth)})`; });
    set(0);
  });
  /* any link into a hidden tab opens that tab first (capture phase, before smooth scrolling runs) */
  document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute("href").slice(1); if (!id) return; const el = document.getElementById(id); const box = el && el.closest(".ed-tabs"); if (box && box.__open) box.__open(id); }, true);

  /* 04 sticky stage: decisions scroll on the left; the matching product visual takes the stage on the right */
  (function () {
    const wrap = $(".ed-dec-wrap"), stage = $(".ed-stage-in"), decs = $$(".ed-dec"), thread = $(".ed-thread i"); if (!stage) return;
    const vs = decs.map(d => $(".ed-dec-v", d)), mq = matchMedia("(min-width: 1001px)"); let cur = 0;
    const set = i => { const dir = i > cur ? 1 : -1; cur = i; decs.forEach((d, k) => d.classList.toggle("cur", k === i));
      vs.forEach((v, k) => { v.classList.toggle("on", k === i); v.classList.toggle("from-up", k === i && dir < 0); v.setAttribute("aria-hidden", String(wrap.classList.contains("staged") && k !== i)); });
      if (thread) thread.style.transform = `scaleY(${(i + 1) / decs.length})`; };
    const place = () => { if (mq.matches) { vs.forEach(v => stage.appendChild(v)); wrap.classList.add("staged"); } else { vs.forEach((v, i) => decs[i].appendChild(v)); wrap.classList.remove("staged"); } set(cur); };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(decs.indexOf(e.target)); }), { rootMargin: "-42% 0px -52% 0px" });
    decs.forEach(d => io.observe(d)); mq.addEventListener("change", place); place();
    once(wrap, () => wrap.classList.add("in"), { threshold: .1 });
  })();
  $$(".ed-dn a").forEach(a => a.addEventListener("click", () => { const f = $(a.getAttribute("href")); if (!f) return; setTimeout(() => { f.classList.remove("flash"); void f.offsetWidth; f.classList.add("flash"); }, 500); }));

  /* 05 the tour: a cursor walks the real prototype; any pointer or key inside hands it to the reader */
  (function () {
    const app = $("#tportal"), wrap = $("#tportal-wrap"), cur = $(".ed-cursor"), cap = $(".ed-tour-cap"), btn = $(".ed-tour-btn"), segs = $$(".ed-tour-segs i");
    if (!app || typeof portal === "undefined") return;
    let run = 0, playing = false, paused = !calm, taken = false, visible = false, driving = false;
    const q = s => { const l = $$(s, app); return l[l.length - 1]; };
    const sleep = (ms, t) => new Promise((res, rej) => setTimeout(() => t === run ? res() : rej("stop"), ms));
    const say = (t, i) => { cap.textContent = t; segs.forEach((s, k) => { s.classList.toggle("done", k < i); s.classList.toggle("on", k === i); }); };
    async function point(sel, t) { const el = typeof sel === "string" ? q(sel) : sel; if (!el) return null; const a = wrap.getBoundingClientRect(), b = el.getBoundingClientRect();
      const x = b.left - a.left + Math.min(b.width / 2, 60), y = b.top - a.top + b.height / 2; cur.classList.add("on");
      if (M) await M.animate(cur, { x, y }, { duration: .75, ease: [.22, 1, .36, 1] }); else cur.style.transform = `translate(${x}px, ${y}px)`; await sleep(120, t); return el; }
    const press = el => { driving = true; cur.classList.remove("press"); void cur.offsetWidth; cur.classList.add("press"); el.click(); driving = false; };
    async function tap(sel, t, after = 700) { const el = await point(sel, t); if (el) press(el); await sleep(after, t); }
    async function slide(t, vals) { const r = await point(`#tportal-top`, t); if (!r) return; for (const v of vals) { driving = true; r.value = v; r.dispatchEvent(new Event("input")); driving = false; await sleep(850, t); } }
    async function tour(t) {
      portal.reset(); await sleep(900, t);
      for (;;) {
        say("Details arrive pre-filled; the lock-in is confirmed before any choice.", 0); await sleep(1600, t);
        await tap(".p-more", t, 1400); await tap(".p-check", t, 900); await tap(".p-next", t, 1100);
        say("Top-up off, then on: cover and premium move together.", 1); await sleep(700, t);
        await tap("#tportal-ton", t, 1500); await tap("#tportal-ton", t, 1500); await point("#tportal .sTot", t); await sleep(900, t); await tap(".p-next", t, 1100);
        say("Only eligible relations, counted against the limit.", 2); await sleep(500, t);
        await tap(".p-addbtn", t, 800); await tap('.p-menu button[data-rel="Father"]', t, 1200);
        say("At 3 of 3, adding stops, and says why.", 2); await point(".p-limit", t); await sleep(1800, t);
        await tap('.p-m[data-rel="Father"] .p-del', t, 900); await tap(".p-next", t, 1100);
        say("Flex is open because a top-up was chosen. Prices are from the design-file screens.", 3); await sleep(500, t);
        await tap("#tportal-pf-room", t, 900); await tap("#tportal-pp-par", t, 1000); await tap(".p-next", t, 1200);
        say("Every member, policy and premium in one breakdown.", 4); await point(".p-tbl tfoot", t); await sleep(2600, t);
        await tap(".p-next", t, 2200);
        say("And again, from the start.", 5); cur.classList.remove("on"); await sleep(900, t); portal.reset(); await sleep(1200, t);
      }
    }
    const sync = () => { const want = !paused && !taken && visible; if (want && !playing) { playing = true; const t = ++run; tour(t).catch(() => {}); }
      if (!want && playing) { playing = false; run++; cur.classList.remove("on"); }
      btn.textContent = taken ? "Replay tour" : paused ? "Play tour" : "Pause"; btn.setAttribute("aria-pressed", String(paused || taken)); };
    const take = () => { if (driving) return; if (taken) return; taken = true; sync(); say("You're in control. Replay the tour any time.", -1); };
    ["pointerdown", "keydown"].forEach(ev => app.addEventListener(ev, take, true)); app.addEventListener("focusin", () => { if (!driving && playing) take(); });
    const restart = () => { taken = false; paused = false; if (playing) { playing = false; run++; } sync(); };
    $(".ed-go-tour")?.addEventListener("click", () => { restart(); app.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); });
    $(".ed-go-self")?.addEventListener("click", () => { take(); app.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); setTimeout(() => $("button:not([disabled]), input, select", $(".p-body", app))?.focus({ preventScroll: true }), 400); });
    $$(".ed-jr button, .x-jr button").forEach(b => b.addEventListener("click", () => { take(); app.__go(+b.dataset.go); }));
    btn.addEventListener("click", () => { if (taken) { taken = false; paused = false; } else paused = !paused; sync(); if (paused) say("Paused. Press play, or use it directly.", -1); });
    new IntersectionObserver(([e]) => { visible = full(e); sync(); }, { threshold: TH }).observe(app);
    document.addEventListener("visibilitychange", () => { visible = !document.hidden && visible; sync(); });
    if (!calm) { paused = true; say("Press play for a guided tour, or use it directly.", -1); } sync();
  })();

  /* shipped screens: advance one card at a time while seen; drag, hover or focus to hold */
  (function () {
    const s = $(".ed-strip"); if (!s) return; let x0 = 0, l0 = 0, down = false, moved = false;
    s.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = false; x0 = e.clientX; l0 = s.scrollLeft; s.classList.add("drag"); });
    addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 3) moved = true; s.scrollLeft = l0 - dx; });
    addEventListener("pointerup", () => { down = false; s.classList.remove("drag"); });
    s.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    const step = () => { const w = $(".ed-scr", s).offsetWidth + 18; s.scrollTo({ left: s.scrollLeft + w >= s.scrollWidth - s.clientWidth + 4 ? 0 : s.scrollLeft + w, behavior: "smooth" }); };
    const l = loop(s, step, 2600, { hold: true, th: .5 }); s.addEventListener("pointerdown", () => l.stop());
  })();

  /* transitions: screens unmask once; the numbers band opens out */
  if (calm) {
    $$(".ed-finds .ed-fr, .ed-film .ed-fr, .ed-annot-img, .ed-swap-stage, .ed-scr .ed-fr").forEach(el => { el.classList.add("tx-mask"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -10% 0px" }); });
    const res = $("#numbers");
    M.scroll(p => { const k = Math.min(1, Math.max(0, p)), e = 1 - Math.pow(1 - k, 3), side = (1 - e) * Math.min(48, innerWidth * .04), r = (1 - e) * 28;
      res.style.clipPath = `inset(0 ${side}px 0 ${side}px round ${r}px ${r}px 0 0)`; }, { target: res, offset: ["start end", "start 30%"] });
  }

  /* bars fill and numbers count once */
  $$(".ed-bar-t").forEach(b => once(b, () => b.classList.add("in"), { threshold: .5 }));
  $$("[data-count]").forEach(el => once(el, () => { const v = +el.dataset.count, f = el.dataset.fmt; if (!calm) { el.textContent = fmtMetric(v, f); return; }
    const t0 = performance.now(), D = 1200; const tick = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = fmtMetric(v * e, f); if (k < 1) requestAnimationFrame(tick); else el.textContent = fmtMetric(v, f); }; requestAnimationFrame(tick); }, { threshold: .6 }));

  /* nav: active section, dark-band contrast, and a hairline reading progress */
  const prog = document.createElement("div"); prog.className = "ed-progress"; prog.setAttribute("aria-hidden", "true"); document.body.appendChild(prog);
  const secs = NAV.flatMap(g => g[1]).map(id => $("#" + id)).filter(Boolean), links = $$("#links a"); let lastG = -1;
  const onScroll = () => { const y = scrollY + innerHeight * .35; let id = "overview"; secs.forEach(s => { if (s.offsetTop <= y) id = s.id; });
    const gi = NAV.findIndex(g => g[1].includes(id)); if (gi !== lastG) { lastG = gi; links.forEach((a, k) => k === gi ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); const cur = links[gi], ul = cur && cur.closest("ul"); if (ul && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: cur.offsetLeft - 40, behavior: "smooth" }); }
    document.documentElement.classList.toggle("on-dark", id === "numbers");
    prog.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true }); onScroll();

  /* themed cursor: a teal dot with a trailing ring. Position lives on the outer element, size on the inner one,
     so growing or pressing never moves it. Hidden over the film iframe (its own page owns the pointer there). */
  (function () {
    if (!matchMedia("(pointer: fine)").matches) return;
    const c = document.createElement("div"); c.className = "x-cur"; c.setAttribute("aria-hidden", "true");
    c.innerHTML = '<span class="x-cur-d"><i></i></span><span class="x-cur-r"><i></i><em></em></span>'; document.body.appendChild(c); document.documentElement.classList.add("has-cur");
    const d = $(".x-cur-d", c), r = $(".x-cur-r", c), lab = $("em", c); let x = -100, y = -100, rx = -100, ry = -100, seen = false;
    const SEL = "[data-cursor], a, button, [role=tab], input, select, label, .ed-port, .pin";
    const hover = el => { if (!el) return; if (el.tagName === "IFRAME") { c.classList.remove("on"); return; }
      const t = el.closest(SEL), l = t && t.dataset ? (t.dataset.cursor || "") : "";
      c.classList.toggle("hov", !!t && !l); c.classList.toggle("lab", !!l); if (l) lab.textContent = l;
      c.classList.toggle("dk", !!el.closest(".x-hero, .x-band") && !el.closest(".x-panel, .x-card, .ed-card")); };
    addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY; if (!seen) { rx = x; ry = y; seen = true; } c.classList.add("on"); hover(e.target); }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => c.classList.remove("on"));
    document.addEventListener("pointerover", e => { if (e.target.tagName === "IFRAME") c.classList.remove("on"); });
    addEventListener("blur", () => c.classList.remove("on"));
    addEventListener("scroll", () => { if (seen) requestAnimationFrame(() => hover(document.elementFromPoint(x, y))); }, { passive: true });
    addEventListener("pointerdown", () => c.classList.add("dn")); addEventListener("pointerup", () => c.classList.remove("dn"));
    const k = reduce ? 1 : .22; const tick = () => { rx += (x - rx) * k; ry += (y - ry) * k; d.style.transform = `translate3d(${x}px, ${y}px, 0)`; r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`; requestAnimationFrame(tick); }; tick();
  })();
  /* nav contrast on the dark bands */
  addEventListener("scroll", () => { const y = innerHeight * .05 + 40; const el = document.elementFromPoint(innerWidth / 2, y); document.documentElement.classList.toggle("on-dark", !!(el && el.closest(".x-hero, .x-band") && !el.closest(".x-panel, .x-card"))); }, { passive: true });

  /* hero: the step cards shuffle on their own while the hero is in view; hover or focus holds them */
  (function () {
    const fan = $(".x-hero .ed-fan"); if (!fan) return; const cards = $$(".ed-card", fan); let order = [0, 1, 2];
    const place = () => cards.forEach((c, i) => { c.classList.remove("c0", "c1", "c2"); c.classList.add("c" + order[i]); });
    loop(fan, () => { order = order.map(p => (p + 2) % 3); place(); }, 3200, { hold: true });
  })();



  /* switching sections from the nav: a teal curtain wipes up, the page jumps under it, then lifts as the section enters */
  (function () {
    const cur = document.createElement("div"); cur.className = "x-curtain"; cur.setAttribute("aria-hidden", "true"); document.body.appendChild(cur);
    const enter = sec => { sec.classList.remove("x-enter"); void sec.offsetWidth; sec.classList.add("x-enter"); setTimeout(() => sec.classList.remove("x-enter"), 1400); };
    document.addEventListener("click", e => {
      const a = e.target.closest("#links a, .back-home + .links a, a[href='#overview'].x-top"); if (!a) return; const sec = $(a.getAttribute("href")); if (!sec) return;
      e.preventDefault(); e.stopPropagation(); history.replaceState(null, "", a.getAttribute("href"));
      const jump = () => { const y = sec.getBoundingClientRect().top + scrollY; window.__lenis ? window.__lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); };
      if (!calm) { jump(); return; }
      cur.classList.remove("out"); cur.classList.add("in");
      setTimeout(() => { jump(); enter(sec); cur.classList.remove("in"); cur.classList.add("out"); }, 380);
      setTimeout(() => cur.classList.remove("out"), 1000);
    }, true);
    /* the two teal bands open out from rounded corners as they arrive */
    $$(".x-band").forEach(b => M && M.scroll(p => { const k = Math.min(1, Math.max(0, p)), e = 1 - Math.pow(1 - k, 3), side = (1 - e) * Math.min(56, innerWidth * .05), r = (1 - e) * 36;
      b.style.clipPath = `inset(0 ${side}px 0 ${side}px round ${r}px)`; }, { target: b, offset: ["start end", "start 35%"] }));
  })();

  $$(".x-waf, .x-dots, .x-mbar").forEach(w => once(w, () => w.classList.add("in"), { threshold: .4 }));

  /* the problem's three key phrases highlight one after another as the statement arrives */
  $$(".x-prob-p").forEach(p => once(p, () => p.classList.add("lit"), { threshold: .45 }));

  /* section breakdown: the index under each heading follows the part being read */
  $$(".x-ix").forEach(nav => { const links = $$("a", nav); const mark = id => links.forEach(a => a.classList.toggle("on", a.dataset.b === id));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(e.target.id); }), { rootMargin: "-30% 0px -60% 0px" });
    links.forEach(a => { const t = document.getElementById(a.dataset.b); if (t) io.observe(t); }); mark(links[0].dataset.b); });

  /* side rail: the part being read lights up */
  $$(".x-rail").forEach(r => { const links = $$("a[data-b]", r); if (!links.length) return; const mark = id => links.forEach(a => { const on = a.dataset.b === id; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"); });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(e.target.id); }), { rootMargin: "-30% 0px -60% 0px" }); links.forEach(a => { const t = document.getElementById(a.dataset.b); if (t) io.observe(t); }); mark(links[0].dataset.b); });

  /* before/after slider: original left of the handle, redesign right; it sweeps on its own until you take the handle */
  $$(".ed-ba.x-sbs").forEach((ba, n) => {
    const figs = $$(".ed-shot", ba); if (figs.length !== 2) return;
    const frs = figs.map(f => $(".ed-fr", f)), caps = figs.map(f => $("figcaption", f).innerHTML);
    const box = document.createElement("div"); box.className = "x-cmp"; box.style.setProperty("--pos", "50%");
    box.innerHTML = `<div class="mk-win"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="x-cmp-st"><div class="x-cmp-a"></div><div class="x-cmp-b"></div><div class="x-cmp-h" aria-hidden="true"><i></i></div><span class="x-cmp-la">Original</span><span class="x-cmp-lb">Redesign</span>
      <input type="range" min="0" max="100" value="50" step="1" aria-label="Compare the original and the redesign: left shows more of the original, right more of the redesign"></div></div><div class="x-cmp-caps"><p>${caps[0]}</p><p>${caps[1]}</p></div>`;
    $(".x-cmp-a", box).appendChild(frs[0]); $(".x-cmp-b", box).appendChild(frs[1]); ba.replaceWith(box);
    const st = $(".x-cmp-st", box), input = $("input", box); let pos = 50, drag = false, t0 = 0, auto = calm, idleT = 0, vis = false, raf = 0;
    const set = p => { pos = Math.max(0, Math.min(100, p)); box.style.setProperty("--pos", pos + "%"); input.value = Math.round(pos); input.setAttribute("aria-valuetext", Math.round(100 - pos) + "% redesign showing"); };
    const take = () => { auto = false; clearTimeout(idleT); if (calm) idleT = setTimeout(() => { auto = true; t0 = 0; run(); }, 9000); };
    const at = e => (e.clientX - st.getBoundingClientRect().left) / st.offsetWidth * 100;
    st.addEventListener("pointerdown", e => { drag = true; take(); st.setPointerCapture(e.pointerId); set(at(e)); box.classList.add("drag"); });
    st.addEventListener("pointermove", e => { if (drag) set(at(e)); });
    const end = () => { drag = false; box.classList.remove("drag"); }; st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end);
    input.addEventListener("input", () => { take(); set(+input.value); });
    const tick = now => { raf = 0; if (!auto || !vis) return; if (!t0) t0 = now - Math.asin((pos - 50) / 34) / 0.9 * 1000; set(50 + 34 * Math.sin((now - t0) / 1000 * 0.9)); raf = requestAnimationFrame(tick); };
    const run = () => { if (!raf && auto && vis) raf = requestAnimationFrame(tick); };
    new IntersectionObserver(([e]) => { vis = e.isIntersecting && e.intersectionRatio > .3; if (vis) run(); }, { threshold: [0, .3, .6] }).observe(st);
    set(50);
  });

  $$(".x-map").forEach(m => once(m, () => m.classList.add("in"), { threshold: .3 }));

  /* side rail: always mark the last part whose label has passed 40% of the screen */
  (function () { const rails = $$(".x-rail").map(r => ({ links: $$("a[data-b]", r), targets: $$("a[data-b]", r).map(a => document.getElementById(a.dataset.b)) })).filter(r => r.links.length);
    const upd = () => { const line = innerHeight * .4; rails.forEach(r => { let k = 0; r.targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < line) k = i; }); r.links.forEach((a, i) => { a.classList.toggle("on", i === k); i === k ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"); }); }); };
    addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true }); upd(); })();

  /* evidence → journey: chapters reveal heading first, then their detail */
  $$(".x-ch").forEach(c => once(c, () => c.classList.add("in"), { threshold: .2 }));
  /* the audit: a finding highlights its regions on the original portal and scrolls them into view; it cycles until touched */
  (function () {
    const box = $(".x-aud"); if (!box) return; const tabs = $$(".x-aud-l [role=tab]", box), port = $(".x-aud-port", box), regions = $$(".x-aud-b", box); let cur = -1, idleT = 0;
    const set = (i, smooth = true) => { if (i === cur) return; cur = i; tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      regions.forEach(r => r.classList.toggle("on", +r.dataset.f === i)); const first = regions.find(r => +r.dataset.f === i);
      if (first && port) port.scrollTo({ top: Math.max(0, first.offsetTop - port.clientHeight * .28), behavior: smooth && !reduce ? "smooth" : "auto" }); };
    const l = loop(box, () => set((cur + 1) % tabs.length), 4200, { part: true });
    const take = () => { l.stop(); clearTimeout(idleT); if (calm) idleT = setTimeout(() => l.resume && l.resume(), 9000); };
    tabs.forEach((t, i) => { t.addEventListener("click", () => { take(); set(i); });
      t.addEventListener("keydown", e => { const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); take(); const j = (i + d + tabs.length) % tabs.length; set(j); tabs[j].focus(); }); });
    port && port.addEventListener("pointerdown", take); port && port.addEventListener("wheel", take, { passive: true });
    const im = $("img", port); const init = () => set(0, false); if (im && !im.complete) im.addEventListener("load", () => { cur = -1; init(); }, { once: true }); init();
  })();
  /* the journey path draws as the reader moves through it; each step lights when the line reaches it */
  (function () {
    const wrap = $("#xpath"); if (!wrap) return; const fg = $(".x-path-fg", wrap), nodes = $$(".x-path-n li:not(.pre)", wrap);
    const draw = p => { fg.style.strokeDashoffset = String(1 - p); nodes.forEach((n, i) => n.classList.toggle("lit", p >= (i + 0.5) / nodes.length - .02)); };
    if (calm) M.scroll(p => draw(Math.min(1, Math.max(0, p))), { target: wrap, offset: ["start 85%", "end 55%"] }); else draw(1);
    $$("button[data-go]", wrap).forEach(b => b.addEventListener("click", () => { const app = $("#tportal"); if (!app) return; $("#experience").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); setTimeout(() => { app.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); const to = +b.dataset.go, c = $(".p-confirm", app); if (to > 0 && c && !c.checked) { c.click(); setTimeout(() => app.__go(to), 450); } else app.__go(to); }, 650); }));
  })();

  /* a group that steps through its items by itself: a click on an item, or Pause, stops it until Play */
  function cycler(box, n, set, ms, anchor) {
    if (!box) return; let cur = 0; const l = loop(box, () => { cur = (cur + 1) % n; set(cur); }, ms, { part: true });
    if (!calm) return { pick: i => { cur = i; set(i); } };
    const pp = document.createElement("button"); pp.type = "button"; pp.className = "ed-tabs-pp x-pp"; (anchor || box).before(pp);
    let on = true; const paint = () => { pp.setAttribute("aria-pressed", String(!on)); pp.setAttribute("aria-label", on ? "Pause auto-play" : "Play auto-play"); pp.innerHTML = on ? '<i class="pa" aria-hidden="true"></i>Pause' : '<i class="pl" aria-hidden="true"></i>Play'; box.classList.toggle("auto-run", on); };
    const stop = () => { on = false; l.stop(); paint(); }, play = () => { on = true; l.resume(); paint(); };
    pp.addEventListener("click", () => on ? stop() : play()); paint();
    return { pick: i => { cur = i; set(i); stop(); } };
  }
  /* the flowchart: one chain at a time lights from evidence to screen */
  (function () {
    const fc = $(".x-fc"); if (!fc) return; const rows = $$(".x-fc-r", fc);
    const set = i => rows.forEach((r, k) => r.classList.toggle("on", k === i)); set(0);
    const c = cycler(fc, rows.length, set, 3800, $(".x-fc-h", fc));
    rows.forEach((r, i) => r.addEventListener("click", e => { if (!e.target.closest("[data-go]")) c.pick(i); }));
    $$("[data-go]", fc).forEach(b => b.addEventListener("click", () => { const app = $("#tportal"); if (!app) return; $("#experience").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
      setTimeout(() => { app.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); const to = +b.dataset.go, cb = $(".p-confirm", app); if (to > 0 && cb && !cb.checked) { cb.click(); setTimeout(() => app.__go(to), 450); } else app.__go(to); }, 650); }));
  })();
  /* rule → design: the active rule opens, lights its step and shows its screen */
  (function () {
    const box = $(".x-rx"); if (!box) return; const rows = $$(".x-rx-r", box), shots = $$(".x-rx-sh", box), steps = $$(".x-rx-j li", box), cap = $(".x-rx-cap", box);
    const set = i => { rows.forEach((x, k) => { x.classList.toggle("on", k === i); $(".x-rx-t", x).setAttribute("aria-expanded", String(k === i)); });
      shots.forEach(s => s.classList.toggle("on", +s.dataset.k === i)); const w = RULES[i].w; steps.forEach((s, k) => s.classList.toggle("on", w < 0 || k === w));
      cap.innerHTML = `<b>R${i + 1}</b>${esc(RULES[i].r)}`; };
    set(0); const c = cycler(box, rows.length, set, 5200);
    rows.forEach((r, i) => $(".x-rx-t", r).addEventListener("click", () => c.pick(i)));
  })();

  /* enlarge: the original portal, the annotated audit and evidence shots open in a modal; Esc, the backdrop or Close shut it */
  (function () {
    const dlg = document.createElement("dialog"); dlg.className = "x-lb"; dlg.setAttribute("aria-label", "Enlarged screenshot");
    dlg.innerHTML = `<div class="x-lb-bar"><p class="x-lb-t"></p><div class="x-lb-nav" hidden><button type="button" class="x-lb-p" aria-label="Previous finding">←</button><button type="button" class="x-lb-n" aria-label="Next finding">→</button></div><button type="button" class="x-lb-x">Close <span aria-hidden="true">✕</span></button></div><div class="x-lb-sc" tabindex="0" data-lenis-prevent><div class="x-lb-in"></div></div>`;
    document.body.appendChild(dlg);
    const t = $(".x-lb-t", dlg), sc = $(".x-lb-sc", dlg), inner = $(".x-lb-in", dlg), nav = $(".x-lb-nav", dlg); let opener = null, fi = 0, mode = "";
    const close = () => dlg.close();
    dlg.addEventListener("close", () => { inner.innerHTML = ""; window.__lenis && window.__lenis.start(); if (opener) opener.focus(); });
    dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
    $(".x-lb-x", dlg).addEventListener("click", close);
    const showF = i => { fi = (i + AUD.length) % AUD.length; $$(".x-aud-b", inner).forEach(b => b.classList.toggle("on", +b.dataset.f === fi));
      t.innerHTML = `<b>F${fi + 1}</b>${esc(AUD[fi].t)}. ${esc(AUD[fi].x)}`; const first = $(`.x-aud-b[data-f="${fi}"]`, inner);
      if (first) sc.scrollTo({ top: Math.max(0, first.offsetTop - sc.clientHeight * .25), behavior: reduce ? "auto" : "smooth" }); };
    $(".x-lb-p", dlg).addEventListener("click", () => showF(fi - 1)); $(".x-lb-n", dlg).addEventListener("click", () => showF(fi + 1));
    dlg.addEventListener("keydown", e => { if (mode !== "aud") return; if (e.key === "ArrowRight") { e.preventDefault(); showF(fi + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); showF(fi - 1); } });
    const open = (node, title, m, f0 = 0) => { if (!node) return; opener = document.activeElement; mode = m; const c = node.cloneNode(true);
      $$("button, [tabindex]", c).forEach(b => { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); }); $$("img", c).forEach(im => { im.loading = "eager"; im.classList.add("ld"); });
      inner.innerHTML = ""; inner.appendChild(c); nav.hidden = m !== "aud"; t.textContent = title; window.__lenis && window.__lenis.stop(); dlg.showModal(); sc.scrollTop = 0;
      if (m === "aud") requestAnimationFrame(() => showF(f0)); else $(".x-lb-x", dlg).focus(); };
    $$(".x-zbtn[data-zoom]").forEach(b => b.addEventListener("click", () => { if (b.dataset.zoom === "aud") { const s = $(".x-aud-l [aria-selected=true]"); open($(".x-aud-img"), "", "aud", s ? +s.dataset.f : 0); } else open($(".ed-annot-img"), "The original portal, enlarged. Details blurred.", "why"); }));
    $$(".ed-shot.x-zm").forEach(f => { const fr = $(".ed-fr", f), im = $("img", f); if (!fr || !im) return; const b = document.createElement("button"); b.type = "button"; b.className = "x-zbtn x-zbtn-o"; b.textContent = "Enlarge"; b.setAttribute("aria-label", "Enlarge: " + im.alt);
      $(".mk-plate", f).appendChild(b); const go = () => open(fr, im.alt, "img"); b.addEventListener("click", go); fr.addEventListener("click", go); fr.dataset.cursor = "Enlarge"; });
  })();
