  /* ================= v73 · Genie Studio world, Rauno motion =================
     Centred statements on pastel fields; headlines rise out of a mask; key statements ink from grey to black as
     they pass through the viewport; screenshots open from a clipped frame; a ruler shows where you are. Motion only
     when the reader allows it (calm); otherwise everything is simply there. */
  (function () {
    const E = MT.ease;
    const enter = (el, fn, m = "-10%") => once(el, fn, { rootMargin: `0px 0px ${m} 0px` });
    const words = (el, cls, inner) => {
      const walk = node => [...node.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(t)); return; }
            const w = document.createElement("span"); w.className = cls; if (inner) { const i = document.createElement("span"); i.textContent = t; w.appendChild(i); } else w.textContent = t; f.appendChild(w); });
          c.replaceWith(f);
        } else if (c.nodeType === 1 && !c.classList.contains("v-ev-i") && !c.classList.contains(cls)) walk(c);
      });
      walk(el);
    };

    /* 1. headlines rise line by line out of a mask; lines are measured once fonts settle */
    const TYPE = $$(".g-h2, .g-hmw .g-q");
    const lines = el => { let top = null, l = -1; $$(".v-w", el).forEach(w => { const t = w.getBoundingClientRect().top; if (top === null || Math.abs(t - top) > 6) { top = t; l++; } w.style.setProperty("--l", l); }); };
    if (calm) {
      TYPE.forEach(el => { el.closest("[data-r]")?.removeAttribute("data-r"); words(el, "v-w", true); el.classList.add("v-split"); enter(el, () => el.classList.add("v-go")); });
      const measure = () => TYPE.forEach(lines);
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(measure);
      let rt = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(measure, 200); });
    }

    /* 2. ink: the problem and the closing line darken word by word as they cross the viewport (never pinned) */
    const INK = $$(".g-ink");
    if (calm) {
      INK.forEach(el => { el.closest("[data-r]")?.removeAttribute("data-r"); words(el, "g-iw", false); el.classList.add("g-inking"); });
      const ink = () => INK.forEach(el => { const r = el.getBoundingClientRect(), ws = el.__w || (el.__w = $$(".g-iw", el));
        /* a statement that can no longer travel further (end of page, or wholly in the upper screen) finishes inking */
        const end = scrollY >= document.scrollingElement.scrollHeight - innerHeight - 4 || r.bottom < innerHeight * .62;
        const p = end ? 1 : Math.min(1, Math.max(0, (innerHeight * .88 - r.top) / (r.height + innerHeight * .3))), n = Math.ceil(p * ws.length * 1.08);
        if (n === el.__n) return; el.__n = n; ws.forEach((w, i) => w.classList.toggle("on", i < n)); el.classList.toggle("g-inked", n >= ws.length); });
      let q = 0; addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(() => { q = 0; ink(); }); }, { passive: true }); addEventListener("resize", ink); ink();
    }

    /* 3. screenshots open from a clipped frame; the clip comes off afterwards so shadows and zoom behave as before */
    $$(".mk-plate").forEach(p => {
      if (!calm || p.closest("#scr, .g-hero, .x-fv, .g-film") || p.querySelector("iframe")) return;
      p.classList.add("v-clip");
      p.addEventListener("transitionend", e => { if (e.propertyName === "clip-path") p.classList.add("v-done"); });
      enter(p, () => { p.classList.add("v-in"); setTimeout(() => p.classList.add("v-done"), 1400); }, "-8%");
    });

    /* 4. reading ruler: a tick per part, a longer tick per section, a marker that travels with the scroll;
       hovering or focusing a tick names it, any tick jumps there. Desktop only. */
    (function () {
      const SEC = [["overview", "Overview"], ["why", "Why"], ["how", "How"], ["design", "Design"], ["experience", "Experience"], ["numbers", "Numbers"], ["learned", "Learnt"]];
      const items = [];
      SEC.forEach(([id, k]) => { const sec = document.getElementById(id); if (!sec) return; items.push({ id, maj: true, k });
        $$(".g-h3[id]", sec).forEach(h => { const c = h.cloneNode(true); $$("em", c).forEach(x => x.remove()); items.push({ id: h.id, maj: false, k: c.textContent.trim() }); }); });
      const nav = document.createElement("nav"); nav.className = "v-ruler"; nav.setAttribute("aria-label", "Reading progress");
      nav.innerHTML = `<ol>${items.map(it => `<li class="v-t${it.maj ? " v-maj" : ""}"><a href="#${it.id}"><span>${esc(it.k)}</span></a></li>`).join("")}</ol><span class="v-mk" aria-hidden="true"></span>`;
      document.body.appendChild(nav);
      const lis = $$("li", nav), hero = $("#overview");
      let ys = [], max = 1, cur = -1;
      const tick = () => { const y = scrollY; nav.style.setProperty("--p", Math.min(1, Math.max(0, y / max)).toFixed(4));
        let i = 0; ys.forEach((v, k) => { if (v <= y + 2) i = k; });
        if (i !== cur) { cur = i; lis.forEach((li, k) => li.classList.toggle("on", k === i)); }
        nav.classList.toggle("v-show", !hero || y > hero.offsetHeight * .55); };
      const place = () => { max = Math.max(1, document.scrollingElement.scrollHeight - innerHeight);
        ys = items.map(it => { const el = document.getElementById(it.id); return el ? el.getBoundingClientRect().top + scrollY - innerHeight * .3 : 0; });
        lis.forEach((li, i) => li.style.setProperty("--y", Math.min(1, Math.max(0, ys[i] / max)).toFixed(4))); tick(); };
      let q = 0; addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(() => { q = 0; tick(); }); }, { passive: true });
      addEventListener("resize", place); addEventListener("load", place);
      if ("ResizeObserver" in window) new ResizeObserver(() => { clearTimeout(nav.__t); nav.__t = setTimeout(place, 150); }).observe(document.body);
      place();
    })();

    /* 5. press feedback: a small, immediate squeeze that settles back; it animates the individual `scale`
       property, so it composes with whatever transform a control already uses */
    if (calm && Element.prototype.animate) $$(".g-btn, .x-fl-play, .x-zbtn, .nav-tg, .x-fl-ch button, .x-fp-x, .x-cmp-c, .ed-pins li, .x-gal-o, .v-ruler a, .x-pf-ar").forEach(b => {
      let a = null;
      const down = () => { a && a.cancel(); a = b.animate({ scale: ["1", ".96"] }, { duration: 110, easing: "cubic-bezier(.2, 0, 0, 1)", fill: "forwards" }); };
      const up = () => { if (!a) return; a.cancel(); a = null; b.animate({ scale: [".96", "1"] }, { duration: 320, easing: "cubic-bezier(.16, 1, .3, 1)" }); };
      b.addEventListener("pointerdown", down); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, up));
      b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { down(); setTimeout(up, 110); } });
    });

    /* 6. hero: the three step-card chips in the title arrive one after another, just after the title lines */
    const chips = $$(".g-chips i");
    if (calm && chips.length) M.animate(chips, { opacity: [0, 1], scale: [.4, 1], rotate: [-12, 0] }, { delay: M.stagger(.08, { startDelay: .45 }), duration: .6, ease: [.16, 1, .3, 1] });
  })();
