  /* ================= BEHAVIOUR · v15: motion explains cause and effect ================= */
  const M = MO(), calm = !!M;
  const once = (el, fn, opts = {}) => { if (!el) return; if (!("IntersectionObserver" in window)) return fn(); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), opts); io.observe(el); };

  /* reveal: fade + short rise, staggered among siblings */
  $$("[data-r]").forEach(el => { const sib = [...el.parentElement.children].filter(c => c.hasAttribute("data-r")); el.style.setProperty("--d", Math.min(sib.indexOf(el), 3) * 70 + "ms"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -8% 0px" }); });

  /* hero: label → title → copy → product, then a light parallax */
  if (calm) {
    M.animate($("[data-h=meta]"), { opacity: [0, 1] }, { duration: .5 });
    M.animate($$("[data-h=copy]"), { opacity: [0, 1], y: [12, 0] }, { duration: .6, ease: [.25, .1, .25, 1], delay: M.stagger(.07, { startDelay: .1 }) });
    M.animate($("[data-h=shot]"), { opacity: [0, 1], y: [36, 0] }, { duration: .9, ease: [.22, 1, .36, 1], delay: .45 });
    M.scroll(M.animate($(".e-parallax"), { y: [0, -28] }, { ease: "linear" }), { target: $("#overview"), offset: ["start start", "end start"] });
  }

  /* 02 evidence: pins arrive in order; a pin and its line light up together */
  (function () {
    const fig = $(".ed-annot"); if (!fig) return; const pins = $$(".ed-annot .pin"), items = $$(".ed-pins li");
    const set = i => { pins.forEach((p, k) => p.classList.toggle("hot", k === i)); items.forEach((l, k) => l.classList.toggle("hot", k === i)); fig.classList.toggle("focus", i !== null); };
    [...pins, ...items].forEach(el => { const i = +el.dataset.pin; el.addEventListener("mouseenter", () => set(i)); el.addEventListener("focus", () => set(i)); el.addEventListener("mouseleave", () => set(null)); el.addEventListener("blur", () => set(null)); el.addEventListener("click", () => set(i)); });
    once(fig, () => { fig.classList.add("pins-in"); if (!calm) return; let k = 0; const step = () => { if (k > 0 && fig.matches(":hover")) return set(null); set(k < pins.length ? k : null); if (k++ < pins.length) setTimeout(step, 900); }; setTimeout(step, 600); }, { threshold: .35 });
  })();

  /* 04 old → new: tabs swap with a wipe; plays once when seen, then it's the reader's */
  (function () {
    const box = $(".ed-swap"); if (!box) return; const tabs = $$("[role=tab]", box); let touched = false;
    const set = v => { box.dataset.mode = v; tabs.forEach(t => { const on = t.dataset.v === v; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; }); };
    tabs.forEach(t => { t.addEventListener("click", () => { touched = true; set(t.dataset.v); });
      t.addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault(); const o = tabs.find(x => x !== t); touched = true; set(o.dataset.v); o.focus(); }); });
    set("old"); once(box, () => { if (calm) setTimeout(() => { if (!touched) set("new"); }, 1400); else set("new"); }, { threshold: .55 });
  })();

  /* 04 finding → decision: the rail lights the finding each decision answers, and fills as you read */
  (function () {
    const rail = $(".ed-rail"); if (!rail) return; const fs = $$(".ed-rail-f", rail), decs = $$(".ed-dec"), fillEl = $(".ed-rail-p i", rail);
    const set = d => { const f = d.dataset.f; fs.forEach(p => p.classList.toggle("on", p.dataset.f === f)); decs.forEach(x => x.classList.toggle("cur", x === d)); fillEl.style.transform = `scaleY(${(decs.indexOf(d) + 1) / decs.length})`; };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(e.target); }), { rootMargin: "-45% 0px -50% 0px" });
    decs.forEach(d => io.observe(d)); set(decs[0]);
  })();
  /* each decision: before and after share one stage; it plays the change once, then the reader toggles */
  $$(".ed-ba").forEach((ba, n) => {
    const figs = $$(".ed-shot", ba); if (figs.length !== 2) return; ba.classList.add("js");
    const labels = figs.map(f => ($(".ed-tag", f)?.textContent || "").trim()), caps = figs.map((f, i) => $("figcaption", f).textContent.slice(labels[i].length).trim());
    const uniq = labels[0] !== labels[1], names = uniq ? labels.map(l => l[0] + l.slice(1).toLowerCase()) : caps;
    const stage = document.createElement("div"); stage.className = "ed-ba-stage"; figs.forEach(f => stage.appendChild(f));
    const seg = document.createElement("div"); seg.className = "ed-seg"; seg.setAttribute("role", "tablist"); seg.setAttribute("aria-label", "Compare screens");
    seg.innerHTML = names.map((t, i) => `<button type="button" role="tab" id="ba${n}t${i}" aria-controls="ba${n}p${i}">${esc(t)}</button>`).join("") + '<span class="ind" aria-hidden="true"></span>';
    const cap = document.createElement("p"); cap.className = "ed-ba-cap"; cap.setAttribute("aria-live", "polite");
    figs.forEach((f, i) => { f.id = `ba${n}p${i}`; f.setAttribute("role", "tabpanel"); f.setAttribute("aria-labelledby", `ba${n}t${i}`); });
    ba.append(seg, stage, cap); const tabs = $$("button", seg); let cur = -1, touched = false;
    const fit = () => { if (cur >= 0) stage.style.height = figs[cur].offsetHeight + "px"; }; if ("ResizeObserver" in window) new ResizeObserver(fit).observe(stage.parentElement); figs.forEach(f => $("img", f).addEventListener("load", fit));
    const set = (i, wipe) => { if (i === cur) return; cur = i; seg.dataset.i = i; tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      figs.forEach((f, k) => { f.classList.toggle("on", k === i); f.classList.toggle("wipe", k === i && !!wipe); f.setAttribute("aria-hidden", String(k !== i)); });
      fit();
      cap.innerHTML = (uniq ? `<span class="ed-tag">${esc(labels[i])}</span>` : "") + esc(uniq ? caps[i] : $("img", figs[i]).alt); };
    tabs.forEach((t, i) => { t.addEventListener("click", () => { touched = true; set(i, true); });
      t.addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault(); const j = 1 - i; touched = true; set(j, true); tabs[j].focus(); }); });
    set(0); if (uniq) once(stage, () => { if (calm) setTimeout(() => { if (!touched) set(1, true); }, 1500); }, { threshold: .6 });
  });

  /* "answers F2" links: jump back to the evidence and flash it */
  $$(".ed-dn a").forEach(a => a.addEventListener("click", () => { const f = $(a.getAttribute("href")); if (!f) return; setTimeout(() => { f.classList.remove("flash"); void f.offsetWidth; f.classList.add("flash"); }, 500); }));

  /* screens strip: drag to scroll on desktop, arrow keys via native focus scrolling */
  (function () {
    const s = $(".ed-strip"); if (!s) return; let x0 = 0, l0 = 0, down = false, moved = false;
    s.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = false; x0 = e.clientX; l0 = s.scrollLeft; s.classList.add("drag"); });
    addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 3) moved = true; s.scrollLeft = l0 - dx; });
    addEventListener("pointerup", () => { down = false; s.classList.remove("drag"); });
    s.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  })();

  /* transitions: screens unmask once; the numbers band opens out */
  if (calm) {
    $$(".ed-finds .ed-fr, .ed-film .ed-fr").forEach(el => { el.classList.add("tx-mask"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -10% 0px" }); });
    const res = $("#numbers");
    M.scroll(p => { const k = Math.min(1, Math.max(0, p)), e = 1 - Math.pow(1 - k, 3), side = (1 - e) * Math.min(48, innerWidth * .04), r = (1 - e) * 28;
      res.style.clipPath = `inset(0 ${side}px 0 ${side}px round ${r}px ${r}px 0 0)`; }, { target: res, offset: ["start end", "start 30%"] });
  }

  /* bars fill and numbers count once, then settle on the exact figure */
  $$(".ed-bar-t").forEach(b => once(b, () => b.classList.add("in"), { threshold: .5 }));
  $$("[data-count]").forEach(el => once(el, () => { const v = +el.dataset.count, f = el.dataset.fmt; if (!calm) { el.textContent = fmtMetric(v, f); return; }
    const t0 = performance.now(), D = 1200; const tick = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = fmtMetric(v * e, f); if (k < 1) requestAnimationFrame(tick); else el.textContent = fmtMetric(v, f); }; requestAnimationFrame(tick); }, { threshold: .6 }));

  /* nav: active section, dark-band contrast, and a hairline reading progress */
  const prog = document.createElement("div"); prog.className = "ed-progress"; prog.setAttribute("aria-hidden", "true"); document.body.appendChild(prog);
  const secs = NAV.flatMap(g => g[1]).map(id => $("#" + id)).filter(Boolean), links = $$("#links a"); let lastG = -1;
  const onScroll = () => { const y = scrollY + innerHeight * .35; let id = "overview"; secs.forEach(s => { if (s.offsetTop <= y) id = s.id; });
    const gi = NAV.findIndex(g => g[1].includes(id)); if (gi !== lastG) { lastG = gi; links.forEach((a, k) => k === gi ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); const cur = links[gi]; if (cur && cur.parentElement.parentElement.scrollWidth > cur.parentElement.parentElement.clientWidth) cur.parentElement.parentElement.scrollTo({ left: cur.offsetLeft - 40, behavior: "smooth" }); }
    document.documentElement.classList.toggle("on-dark", id === "numbers");
    prog.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true }); onScroll();
