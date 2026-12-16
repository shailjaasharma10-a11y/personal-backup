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

  /* 02 evidence: the whole original portal first. Hover a finding (or its pin) to focus its area; a click or tap
     holds it, a second click or "Full portal" lets go. Zoom and pan come from the screenshot's own pixel size and
     each finding's area, so the frame always lands on the right part. Pins, the highlight and its dim ride in an
     overlay at their own size, moved with the same timing as the image so they stay on their spots mid-move. */
  (function () {
    const fig = $(".ed-annot"); if (!fig) return; const port = $(".x-fp", fig); if (!port) return;
    const stage = $(".ed-annot-img", port), pic = $("img", stage), hl = $(".x-fp-hl", port), cap = $(".x-fp-cap p", port), chip = $(".x-fp-cap", port), rst = $(".x-fp-x", port);
    const pins = $$(".pin", port), items = $$(".ed-pins li"), IW = 1798, IH = 3496;
    const at = pins.map(p => p.dataset.at.split(",").map(Number)), reg = pins.map(p => p.dataset.reg.split(",").map(Number));
    stage.style.width = IW + "px"; stage.style.height = IH + "px";
    let held = null, over = null, shown = null;
    /* the frame is the whole screenshot at full width, top to bottom. A focus zooms in place around the finding
       (its pin across, its area's middle down), so the area stays where the reader is already looking */
    const view = i => { const W = port.clientWidth, H = port.clientHeight, s0 = W / IW;
      if (i === null) return { s: s0, tx: 0, ty: 0 };
      /* zoom only as far as the area's full width still fits (at least 1.05×, at most 1.4×), so no finding is cut;
         a phone frame is too narrow to read at that size, so it zooms 1.9× and starts the area at its left edge */
      const [x, y, w, h] = reg[i], rx = x / 100 * IW, rw = w / 100 * IW, fy = (y + h / 2) / 100 * IH, ph = W < 560;
      const s = Math.min(1, ph ? s0 * 1.9 : Math.max(s0 * 1.05, Math.min(s0 * 1.4, W * .98 / rw)));
      const lim = (v, len, size) => Math.min(0, Math.max(len - size * s, v));
      const tx = ph ? lim(10 - rx * s, W, IW) : lim(W / 2 - (rx + rw / 2) * s, W, IW);
      return { s, tx, ty: lim(fy * (s0 - s), H, IH) }; };
    /* the highlight, and the caption chip sitting just above it (held inside the frame) */
    const box = (r, v) => { const L = v.tx + r[0] / 100 * IW * v.s, T = v.ty + r[1] / 100 * IH * v.s;
      hl.style.left = L + "px"; hl.style.top = T + "px"; hl.style.width = r[2] / 100 * IW * v.s + "px"; hl.style.height = r[3] / 100 * IH * v.s + "px";
      chip.style.left = Math.max(L, 0) + 40 + "px"; chip.style.top = Math.max(T, 22) + "px"; };
    /* still: move without the transition (first paint, resize, or placing the highlight before it fades in) */
    const snap = f => { port.classList.add("x-fp-snap"); f(); void port.offsetWidth; port.classList.remove("x-fp-snap"); };
    const paint = i => { const v = view(i);
      stage.style.transform = `translate(${v.tx}px, ${v.ty}px) scale(${v.s})`;
      /* the focused pin becomes the highlight's tag, on its top-left corner, so it never covers the cell it points at */
      pins.forEach((p, j) => { if (j === i) { p.style.left = Math.max(v.tx + reg[j][0] / 100 * IW * v.s, 0) + 18 + "px"; p.style.top = Math.max(v.ty + reg[j][1] / 100 * IH * v.s, 22) + "px"; return; }
        p.style.left = v.tx + at[j][0] / 100 * IW * v.s + "px"; p.style.top = v.ty + at[j][1] / 100 * IH * v.s + "px"; });
      if (i !== null) box(reg[i], v); else if (shown != null) box(reg[shown], v); };
    const show = () => { const i = over ?? held;
      pins.forEach((p, j) => p.setAttribute("aria-pressed", j === held)); items.forEach((l, j) => l.setAttribute("aria-pressed", j === held));
      if (i === shown) return; const prev = shown;
      fig.classList.toggle("focus", i !== null); fig.classList.toggle("zoomed", i !== null);
      pins.forEach((p, j) => p.classList.toggle("hot", j === i)); items.forEach((l, j) => l.classList.toggle("hot", j === i));
      if (i !== null) cap.innerHTML = `<span class="pin">${i + 1}</span>${esc(pins[i].dataset.t)}`;
      /* out of the full view, the highlight starts on its own area and grows with the zoom; between findings it glides */
      if (prev == null && i !== null) snap(() => box(reg[i], view(null)));
      port.classList.toggle("on", i !== null); paint(i); shown = i; };
    /* a click or tap on a card also brings its area into view if it sits off screen: the reader asked for it */
    const bring = i => { const v = view(i), r = port.getBoundingClientRect(), top = r.top + v.ty + reg[i][1] / 100 * IH * v.s - 40,
        bot = r.top + v.ty + (reg[i][1] + reg[i][3]) / 100 * IH * v.s, lid = (items[0] && getComputedStyle(items[0].parentNode).position === "sticky") ? items[0].parentNode.getBoundingClientRect().bottom + 12 : 80;
      if (top >= lid && bot <= innerHeight - 20) return; const y = scrollY + top - lid;
      window.__lenis ? window.__lenis.scrollTo(y, { duration: reduce ? 0 : .7 }) : scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" }); };
    const hold = (i, go) => { held = held === i ? null : i; over = null; show(); if (go && held !== null) bring(held); };
    snap(() => paint(null)); shown = null;
    /* hover previews from the cards only: a pin moves with the zoom, so it would slip out from under the pointer */
    pins.forEach(el => el.addEventListener("click", () => hold(+el.dataset.pin)));
    items.forEach(el => { const i = +el.dataset.pin;
      /* once a finding is selected it stays: hovering other cards no longer previews until it is let go */
      el.addEventListener("pointerenter", e => { if (e.pointerType !== "mouse" || held !== null) return; over = i; show(); });
      el.addEventListener("pointerleave", e => { if (e.pointerType !== "mouse") return; if (over === i) over = null; show(); });
      el.addEventListener("click", e => { if (e.target.closest("a")) return; e.preventDefault(); hold(i, true); });
      el.addEventListener("keydown", e => { if (e.target !== el) return; if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hold(i, true); } }); });
    rst.addEventListener("click", () => { held = null; over = null; show(); });
    stage.addEventListener("click", () => { if (shown !== null) { held = null; over = null; show(); } });
    fig.addEventListener("keydown", e => { if (e.key === "Escape" && shown !== null) { held = null; over = null; show(); } });
    $(".ed-pins") && $(".ed-pins").addEventListener("keydown", e => { if (e.key === "Escape" && shown !== null) { held = null; over = null; show(); } });
    new ResizeObserver(() => snap(() => paint(shown))).observe(port);
    once(fig, () => fig.classList.add("pins-in"), { threshold: .2 });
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
    let idleT = 0;
    const stop = () => { l.stop(); box.classList.remove("auto-run"); clearTimeout(idleT); if (per && calm) idleT = setTimeout(() => { box.classList.add("auto-run"); const t = tbs[cur]; t.classList.remove("tick"); void t.offsetWidth; t.classList.add("tick"); l.resume && l.resume(); }, 9000); };
    const per = box.dataset.auto === "seq" ? 6400 : +box.dataset.auto || 0;
    if (per && calm) { box.classList.add("auto-run"); box.style.setProperty("--auto", per + "ms"); new IntersectionObserver(([e]) => box.classList.toggle("vis", e.isIntersecting && (e.intersectionRatio >= .35 || e.intersectionRect.height >= innerHeight * .35)), { threshold: TH }).observe(box); }
    tbs.forEach((t, i) => { t.addEventListener("click", () => { stop(); set(i, true); });
      t.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); stop(); const j = (i + d + tbs.length) % tbs.length; set(j, true); tbs[j].focus(); }); });
    box.addEventListener("pointerdown", e => { if (e.target.closest(".ed-tabs-p")) stop(); });
    const a = box.dataset.auto;
    if (a === "seq") l = loop(box, () => { const ba = $(".ed-ba", panels[cur]); if (ba && ba.__set && +ba.dataset.i === 0) ba.__set(1, true); else set((cur + 1) % tbs.length); }, 3200);
    else if (a) l = loop(box, () => set((cur + 1) % tbs.length), +a, { part: true });
    box.__pause = on => { if (on) { l.stop(); clearTimeout(idleT); box.classList.remove("auto-run"); } else stop(); };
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
        say("Flex is open because a top-up was chosen. Prices are from the shipped screens.", 3); await sleep(500, t);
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
    $$(".ed-finds .ed-fr, .ed-film .ed-fr, .x-fp, .ed-swap-stage, .ed-scr .ed-fr").forEach(el => { el.classList.add("tx-mask"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -10% 0px" }); });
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

  /* before/after slider: original left of the handle, redesign right; the reader drags it (or uses the arrow keys).
     Under it, one chip per change that can be seen in both screens. Hover a chip to see that one element outlined
     in each screen; click, tap or Enter holds it until another chip is chosen or the held one is clicked again.
     Nothing is outlined by default, and the slider never changes the highlight. */
  $$(".ed-ba.x-sbs").forEach((ba, n) => {
    const figs = $$(".ed-shot", ba); if (figs.length !== 2) return;
    const frs = figs.map(f => $(".ed-fr", f)), caps = figs.map(f => $("figcaption", f).innerHTML);
    let cmp = []; try { cmp = JSON.parse(ba.dataset.cmp || "[]"); } catch (e) {}
    const box = document.createElement("div"); box.className = "x-cmp"; box.style.setProperty("--pos", "50%");
    box.innerHTML = `<div class="mk-win"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="x-cmp-st"><div class="x-cmp-a"></div><div class="x-cmp-b"></div><div class="x-cmp-h" aria-hidden="true"><i></i></div><span class="x-cmp-la">Original</span><span class="x-cmp-lb">Redesign</span>
      <input type="range" min="0" max="100" value="50" step="1" aria-label="Compare the original and the redesign: left shows more of the original, right more of the redesign"></div></div>
      ${cmp.length ? `<div class="x-cmp-f"><span class="x-cmp-fk" id="cmpk${n}">Compare</span><div class="x-cmp-fl" role="group" aria-labelledby="cmpk${n}">${cmp.map((c, k) => `<button type="button" class="x-cmp-c" data-k="${k}" aria-pressed="false">${esc(c[0])}</button>`).join("")}</div></div>` : ""}
      <div class="x-cmp-caps"><p>${caps[0]}</p><p>${caps[1]}</p></div>`;
    $(".x-cmp-a", box).appendChild(frs[0]); $(".x-cmp-b", box).appendChild(frs[1]); ba.replaceWith(box);
    /* each change's outline, in the original (a) and the redesign (b); each layer is clipped with its own screen */
    cmp.forEach((c, k) => [1, 2].forEach(s => c[s].forEach(r => { const e = document.createElement("span"); e.className = "x-cmp-o"; e.dataset.k = k; e.setAttribute("aria-hidden", "true");
      e.style.cssText = `left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`;
      /* the first outline in each screen carries the change's name: above the outline, or below it when the outline
         starts near the top of the screen, where the Original / Redesign labels sit */
      if (r === c[s][0]) { const b = document.createElement("b"); b.textContent = c[0]; if (r[1] < 12) b.className = "lo"; e.appendChild(b); }
      frs[s - 1].appendChild(e); })));
    const chips = $$(".x-cmp-c", box), outs = $$(".x-cmp-o", box), tabsBox = box.closest(".ed-tabs");
    let held = null, over = null;
    const show = () => { const i = over ?? held; outs.forEach(o => o.classList.toggle("on", +o.dataset.k === i));
      chips.forEach((c, k) => { c.classList.toggle("on", k === i); c.setAttribute("aria-pressed", String(k === held)); }); box.classList.toggle("hl", i !== null); };
    chips.forEach((c, k) => { c.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && held === null) { over = k; show(); } });
      c.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && over === k) { over = null; show(); } });
      c.addEventListener("click", () => { held = held === k ? null : k; over = null; show(); if (tabsBox && tabsBox.__pause) tabsBox.__pause(held !== null); }); });
    box.addEventListener("keydown", e => { if (e.key === "Escape" && held !== null) { held = null; over = null; show(); if (tabsBox && tabsBox.__pause) tabsBox.__pause(false); } });
    const st = $(".x-cmp-st", box), input = $("input", box); let drag = false;
    const set = p => { const pos = Math.max(0, Math.min(100, p)); box.style.setProperty("--pos", pos + "%"); input.value = Math.round(pos); input.setAttribute("aria-valuetext", Math.round(100 - pos) + "% redesign showing"); };
    const at = e => (e.clientX - st.getBoundingClientRect().left) / st.offsetWidth * 100;
    st.addEventListener("pointerdown", e => { drag = true; st.setPointerCapture(e.pointerId); set(at(e)); box.classList.add("drag"); });
    st.addEventListener("pointermove", e => { if (drag) set(at(e)); });
    const end = () => { drag = false; box.classList.remove("drag"); }; st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end);
    input.addEventListener("input", () => set(+input.value));
    set(50);
  });

  /* rule → employee decision → design response: one step at a time, at the reader's pace. The step dots, the arrows,
     ←/→ and a swipe move through the four journey steps; headline, rule, response and screen change together. */
  (function () {
    const box = $(".x-rf"); if (!box) return;
    const ix = $$(".x-rn-ix li", box), btns = $$(".x-rn-s", box), panels = $$(".x-rf-p", box), n = panels.length;
    const prev = $(".x-pf-prev", box), next = $(".x-pf-next", box), num = $(".x-pf-n b", box), stage = $(".x-rf-stage", box);
    let cur = -1;
    const set = i => { i = Math.max(0, Math.min(n - 1, i)); if (i === cur) return; box.style.setProperty("--dir", i < cur ? -1 : 1); cur = i;
      ix.forEach((li, k) => { li.classList.toggle("on", k === cur); li.classList.toggle("done", k < cur); k === cur ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current"); });
      panels.forEach((p, k) => { p.classList.toggle("on", k === cur); p.setAttribute("aria-hidden", k !== cur); p.inert = k !== cur; });
      box.style.setProperty("--p", cur / (n - 1)); prev.disabled = cur === 0; next.disabled = cur === n - 1; num.textContent = pad(cur + 1); };
    btns.forEach((b, i) => { b.addEventListener("click", () => set(i));
      b.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); set(cur + d); btns[cur].focus(); }); });
    prev.addEventListener("click", () => set(cur - 1)); next.addEventListener("click", () => set(cur + 1));
    [prev, next].forEach(b => b.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); set(cur + d); } }));
    let sx = null, sy = 0;
    stage.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") return; sx = e.clientX; sy = e.clientY; });
    stage.addEventListener("pointerup", e => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) set(cur + (dx < 0 ? 1 : -1)); });
    stage.addEventListener("pointercancel", () => { sx = null; }); stage.style.touchAction = "pan-y";
    set(0);
  })();
  /* 03 · requirements arrive one by one */
  $$(".x-req").forEach(r => once(r, () => r.classList.add("in"), { threshold: .3 }));

  /* enlarge: the original portal and the audit shots open in a modal; Esc, the backdrop or Close shut it */
  (function () {
    const dlg = document.createElement("dialog"); dlg.className = "x-lb"; dlg.setAttribute("aria-label", "Enlarged screenshot");
    dlg.innerHTML = `<div class="x-lb-bar"><p class="x-lb-t"></p><button type="button" class="x-lb-x">Close <span aria-hidden="true">✕</span></button></div><div class="x-lb-sc" tabindex="0" data-lenis-prevent><div class="x-lb-in"></div></div>`;
    document.body.appendChild(dlg);
    const t = $(".x-lb-t", dlg), sc = $(".x-lb-sc", dlg), inner = $(".x-lb-in", dlg); let opener = null;
    dlg.addEventListener("close", () => { inner.innerHTML = ""; window.__lenis && window.__lenis.start(); if (opener) opener.focus(); });
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    $(".x-lb-x", dlg).addEventListener("click", () => dlg.close());
    const open = (node, title) => { if (!node) return; opener = document.activeElement; const c = node.cloneNode(true);
      $$("button, [tabindex]", c).forEach(b => { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); }); $$("img", c).forEach(im => { im.loading = "eager"; im.classList.add("ld"); });
      inner.innerHTML = ""; inner.appendChild(c); t.textContent = title; window.__lenis && window.__lenis.stop(); dlg.showModal(); sc.scrollTop = 0; $(".x-lb-x", dlg).focus(); };
    $$(".x-zbtn[data-zoom]").forEach(b => b.addEventListener("click", () => open((() => { const d = document.createElement("div"); d.className = "ed-annot-img"; d.appendChild($(".ed-annot-img img").cloneNode()); return d; })(), "The original portal, enlarged. Details blurred.")));
    $$(".ed-shot.x-zm").forEach(f => { const fr = $(".ed-fr", f), im = $("img", f); if (!fr || !im) return; const b = document.createElement("button"); b.type = "button"; b.className = "x-zbtn x-zbtn-o"; b.textContent = "Enlarge"; b.setAttribute("aria-label", "Enlarge: " + im.alt);
      $(".mk-plate", f).appendChild(b); const go = () => open(fr, im.alt); b.addEventListener("click", go); fr.addEventListener("click", go); fr.dataset.cursor = "Enlarge"; });
  })();

  /* the design process: the reader sets the pace. A stage label, the arrows, ←/→ or a swipe on the content move
     between the four stages; the progress line, the markers, the "01 of 04" count and the content change together. */
  (function () {
    const box = $("#pf"); if (!box) return;
    const steps = $$(".x-pf-steps li", box), btns = $$(".x-pf-s", box), panels = $$(".x-pf-p", box), n = steps.length;
    const prev = $(".x-pf-prev", box), next = $(".x-pf-next", box), num = $(".x-pf-n b", box), stage = $(".x-pf-stage", box);
    let cur = 0;
    const set = i => { i = Math.max(0, Math.min(n - 1, i)); if (i === cur && box.dataset.ready) return; box.style.setProperty("--dir", i < cur ? -1 : 1); cur = i; box.dataset.ready = 1;
      steps.forEach((li, k) => { li.classList.toggle("done", k < cur); li.classList.toggle("on", k === cur); k === cur ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current"); });
      panels.forEach((p, k) => { p.classList.toggle("on", k === cur); p.setAttribute("aria-hidden", k !== cur); p.inert = k !== cur; });
      box.style.setProperty("--p", cur); box.classList.toggle("last", cur === n - 1);
      prev.disabled = cur === 0; next.disabled = cur === n - 1; num.textContent = pad(cur + 1); };
    btns.forEach((b, i) => { b.addEventListener("click", () => set(i));
      b.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); set(cur + d); btns[cur].focus(); }); });
    prev.addEventListener("click", () => set(cur - 1)); next.addEventListener("click", () => set(cur + 1));
    [prev, next].forEach(b => b.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); set(cur + d); } }));
    /* a horizontal swipe on the content steps on or back; a vertical drag stays a scroll */
    let sx = null, sy = 0;
    stage.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") return; sx = e.clientX; sy = e.clientY; });
    stage.addEventListener("pointerup", e => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) set(cur + (dx < 0 ? 1 : -1)); });
    stage.addEventListener("pointercancel", () => { sx = null; });
    stage.style.touchAction = "pan-y";
    set(0);
  })();

  /* hero only: glowing particles carried on a slow, swirling current. Each one rises, brightens and, at the end of its
     life, vaporises into a few sparks; then a new one forms. The pointer (or a finger) parts them and vaporises them
     faster; a click or tap gives off a puff. Runs only while the hero is on screen; reduced motion leaves a still scatter. */
  (function () {
    const hero = $(".x-hero"), cv = hero && $(".x-dust", hero); if (!cv || !cv.getContext) return;
    const cx = cv.getContext("2d"); let W = 0, H = 0, dpr = 1, ps = [], raf = 0, vis = false, last = 0, T = 0;
    const ptr = { x: -1e4, y: -1e4, vx: 0, vy: 0, on: false };
    const R = (a, b) => a + Math.random() * (b - a), MAX = () => W < 640 ? 260 : 620;
    /* one soft glow sprite per tint, drawn once and stamped for every particle */
    const sprite = rgb => { const s = 64, c = document.createElement("canvas"); c.width = c.height = s; const g = c.getContext("2d"), r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(.18, `rgba(${rgb},.9)`); r.addColorStop(.45, `rgba(${rgb},.25)`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, s, s); return c; };
    const SP = ["182,222,166", "221,239,212", "255,255,255", "159,208,181"].map(sprite);
    const make = (x, y, spark) => ({ x: x ?? R(0, W), y: y ?? R(0, H), r: spark ? R(1.2, 2.6) : (Math.random() < .08 ? R(4, 5.5) : R(1.8, 3.4)),
      vx: spark ? R(-1.6, 1.6) : 0, vy: spark ? R(-1.8, .4) : 0, sp: R(.55, 1.15), a: 0, peak: spark ? R(.4, .75) : R(.3, .7), t: 0,
      life: spark ? R(35, 80) : R(420, 1100), burn: 0, s: Math.random() * 4 | 0, ph: R(0, 6.28), tw: R(.02, .05), spark: !!spark });
    /* the current: a smooth, slowly changing swirl, plus a steady upward drift */
    const flow = (x, y) => { const a = Math.sin(x * .0042 + T * .0007) * 1.6 + Math.cos(y * .0051 - T * .0005) * 1.6 + Math.sin((x + y) * .0023 + T * .0003);
      return [Math.cos(a) * .45, Math.sin(a) * .3 - .32]; };
    const size = () => { const b = hero.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height;
      cv.width = W * dpr | 0; cv.height = H * dpr | 0; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(W < 640 ? 32 : 80, (W * H / 16000) | 0); ps = ps.filter(p => !p.spark).slice(0, n); while (ps.length < n) { const p = make(); p.t = R(0, p.life * .8); ps.push(p); } };
    const draw = () => { cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = "lighter";
      for (const p of ps) { if (p.a < .01) continue; const d = p.r * 4; cx.globalAlpha = Math.min(1, p.a); cx.drawImage(SP[p.s], p.x - d / 2, p.y - d / 2, d, d); }
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; };
    const vapour = (p, n) => { for (let i = 0; i < n && ps.length < MAX(); i++) ps.push(make(p.x + R(-2, 2), p.y + R(-2, 2), true)); };
    const step = now => { raf = 0; const dt = Math.min(3, (now - (last || now)) / 16.67) || 1; last = now; T += dt * 16.67;
      const RAD = W < 640 ? 80 : 130;
      for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.t += dt;
        if (!p.spark) { const [fx, fy] = flow(p.x, p.y); p.vx += (fx * p.sp - p.vx) * .03 * dt; p.vy += (fy * p.sp - p.vy) * .03 * dt; }
        else { p.vx *= Math.pow(.95, dt); p.vy = p.vy * Math.pow(.95, dt) - .02 * dt; }
        /* the pointer parts the particles and sets them vaporising */
        if (ptr.on) { const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy; if (d2 < RAD * RAD) { const d = Math.sqrt(d2) || 1, f = 1 - d / RAD;
          p.vx += (dx / d * f * 1.1 + ptr.vx * .05 * f) * dt; p.vy += (dy / d * f * 1.1 + ptr.vy * .05 * f) * dt; if (!p.spark && f > .25) p.burn = Math.max(p.burn, f); } }
        p.x += p.vx * dt; p.y += p.vy * dt; p.ph += p.tw * dt;
        const k = p.t / p.life, tw = .78 + Math.sin(p.ph) * .22;
        if (p.burn > 0) { p.burn += .02 * dt; p.r *= Math.pow(.975, dt); if (Math.random() < .15 * dt) vapour(p, 1); }
        p.a = p.peak * tw * Math.min(1, k * 5, (1 - k) * 3) * (p.burn > 0 ? Math.max(0, 1.2 - p.burn) : 1);
        /* end of life: vaporise into sparks, and a new particle forms somewhere else */
        const gone = k >= 1 || (p.burn > 0 && p.burn >= 1.2) || p.y < -30 || p.x < -30 || p.x > W + 30 || p.y > H + 30;
        if (!p.spark && k >= .97 && !p.burnt) { p.burnt = 1; vapour(p, 3 + (Math.random() * 3 | 0)); }
        if (gone) { if (p.spark) ps.splice(i, 1); else { ps[i] = make(); if (p.y < -30) { ps[i].y = H + 10; } } } }
      ptr.vx *= .8; ptr.vy *= .8; draw(); if (vis && !document.hidden) raf = requestAnimationFrame(step); };
    const run = () => { if (calm && vis && !document.hidden && !raf) { last = 0; raf = requestAnimationFrame(step); } };
    const at = e => { const b = hero.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    hero.addEventListener("pointermove", e => { const [x, y] = at(e); if (ptr.on) { ptr.vx = x - ptr.x; ptr.vy = y - ptr.y; } ptr.x = x; ptr.y = y; ptr.on = true; });
    hero.addEventListener("pointerleave", () => { ptr.on = false; });
    hero.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") ptr.on = false; });
    hero.addEventListener("pointerdown", e => { if (!calm) return; const [x, y] = at(e); vapour({ x, y }, 14); });
    const still = () => { ps.forEach(p => { p.a = p.peak * .8; }); draw(); };
    size(); if (!calm) still();
    let rt = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { size(); if (!calm) still(); }, 150); });
    new IntersectionObserver(es => { vis = es[0].isIntersecting; run(); }).observe(hero);
    document.addEventListener("visibilitychange", run);
  })();

