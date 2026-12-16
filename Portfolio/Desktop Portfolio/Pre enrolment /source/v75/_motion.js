  /* ================= v74 · motion and interaction only (layout and look unchanged) =================
     After Rauno: headlines rise out of a mask, section numbers roll up, screenshots open from a clipped frame,
     the dark bands open from an inset, a tick ruler shows reading position, controls give immediate feedback,
     tab changes arrive in reading order. After Genie: the problem and the closing line ink word by word as
     they cross the viewport. Motion only when the reader allows it (calm); otherwise everything is simply there. */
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
        } else if (c.nodeType === 1 && !c.classList.contains(cls)) walk(c);
      });
      walk(el);
    };
    if (!calm) return;

    /* 1. headlines rise line by line out of a mask; lines are measured once fonts settle */
    const TYPE = $$(".x-h2, .x-hmw2 > p:last-child");
    const lines = el => { let top = null, l = -1; $$(".v-w", el).forEach(w => { const t = w.getBoundingClientRect().top; if (top === null || Math.abs(t - top) > 6) { top = t; l++; } w.style.setProperty("--l", l); }); };
    TYPE.forEach(el => { el.removeAttribute("data-r"); words(el, "v-w", true); el.classList.add("v-split"); enter(el, () => el.classList.add("v-go")); });
    const measure = () => TYPE.forEach(lines);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(measure);
    let rt = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(measure, 200); });

    /* 2. section numbers roll up into place as their section arrives */
    $$(".x-rail .x-rn").forEach(n => { n.innerHTML = `<span class="v-roll"><span>${n.textContent}</span></span>`; enter(n, () => n.classList.add("v-go")); });

    /* 3. ink: the problem statement and the closing line darken word by word as they cross the viewport (never pinned) */
    const INK = $$(".x-pbig, .x-reflect");
    INK.forEach(el => { words(el, "v-iw", false); el.classList.add("v-inking"); });
    const ink = () => INK.forEach(el => { const r = el.getBoundingClientRect(), ws = el.__w || (el.__w = $$(".v-iw", el));
      const end = scrollY >= document.scrollingElement.scrollHeight - innerHeight - 4 || r.bottom < innerHeight * .62;
      const p = end ? 1 : Math.min(1, Math.max(0, (innerHeight * .88 - r.top) / (r.height + innerHeight * .3))), n = Math.ceil(p * ws.length * 1.08);
      if (n === el.__n) return; el.__n = n; ws.forEach((w, i) => w.classList.toggle("on", i < n)); });
    let iq = 0; addEventListener("scroll", () => { if (!iq) iq = requestAnimationFrame(() => { iq = 0; ink(); }); }, { passive: true }); addEventListener("resize", ink); ink();

    /* 4. screenshots open from a clipped frame; the clip comes off afterwards so shadows and zoom behave as before */
    $$(".mk-plate").forEach(p => {
      if (p.closest("#scr, .x-hero, .x-fv") || p.querySelector("iframe")) return;
      p.classList.add("v-clip");
      p.addEventListener("transitionend", e => { if (e.propertyName === "clip-path") p.classList.add("v-done"); });
      enter(p, () => { p.classList.add("v-in"); setTimeout(() => p.classList.add("v-done"), 1400); }, "-8%");
    });

    /* 5. the "how" band opens from an inset as it arrives, the way the numbers band already does */
    const how = $("#how");
    if (how && M.scroll) M.scroll(p => { const k = Math.min(1, Math.max(0, p)), e = 1 - Math.pow(1 - k, 3), side = (1 - e) * Math.min(48, innerWidth * .04), r = (1 - e) * 28;
      how.style.clipPath = `inset(0 ${side}px 0 ${side}px round ${r}px ${r}px 0 0)`; }, { target: how, offset: ["start end", "start 30%"] });

    /* 6. reading ruler: a tick per part, a longer tick per section, a marker that travels with the scroll and
       shows the section number; hover or focus names a tick, any tick jumps there. Desktop only. */
    (function () {
      const items = [{ id: "overview", maj: true, n: "01", k: "Overview" }];
      $$(".x-rail").forEach(r => { const sec = r.closest("section"); if (!sec) return; const n = r.querySelector(".x-rn")?.textContent.trim() || "", k = r.querySelector(".x-rname")?.textContent.trim() || "";
        items.push({ id: sec.id, maj: true, n, k: `${n} ${k}` });
        $$(".x-rix a", r).forEach(a => { const c = a.cloneNode(true); $$("span", c).forEach(x => x.remove()); items.push({ id: a.dataset.b, maj: false, n, k: c.textContent.trim() }); }); });
      const nav = document.createElement("nav"); nav.className = "v-ruler"; nav.setAttribute("aria-label", "Reading progress");
      nav.innerHTML = `<ol>${items.map(it => `<li class="v-t${it.maj ? " v-maj" : ""}"><a href="#${it.id}"><span>${esc(it.k)}</span></a></li>`).join("")}</ol><span class="v-mk" aria-hidden="true"></span><span class="v-lab" aria-hidden="true"></span>`;
      document.body.appendChild(nav);
      const lis = $$("li", nav), lab = $(".v-lab", nav), hero = $("#overview");
      let ys = [], max = 1, cur = -1;
      const tick = () => { const y = scrollY; nav.style.setProperty("--p", Math.min(1, Math.max(0, y / max)).toFixed(4));
        let i = 0; ys.forEach((v, k) => { if (v <= y + 2) i = k; });
        if (i !== cur) { cur = i; lis.forEach((li, k) => li.classList.toggle("on", k === i)); lab.textContent = items[i].n; M.animate(lab, { opacity: [0, 1], x: [-4, 0] }, { duration: MT.std, ease: E }); }
        nav.classList.toggle("v-show", !hero || y > hero.offsetHeight * .55);
        const under = document.elementFromPoint(40, innerHeight / 2); nav.classList.toggle("v-dk", !!(under && under.closest(".x-band, .x-hero, #numbers"))); };
      const place = () => { max = Math.max(1, document.scrollingElement.scrollHeight - innerHeight);
        ys = items.map(it => { const el = document.getElementById(it.id); return el ? el.getBoundingClientRect().top + scrollY - innerHeight * .3 : 0; });
        lis.forEach((li, i) => li.style.setProperty("--y", Math.min(1, Math.max(0, ys[i] / max)).toFixed(4))); tick(); };
      let q = 0; addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(() => { q = 0; tick(); }); }, { passive: true });
      addEventListener("resize", place); addEventListener("load", place);
      if ("ResizeObserver" in window) new ResizeObserver(() => { clearTimeout(nav.__t); nav.__t = setTimeout(place, 150); }).observe(document.body);
      place();
    })();

    /* 7. press feedback: a small, immediate squeeze that settles back; it animates the individual `scale`
       property, so it composes with whatever transform a control already uses */
    if (Element.prototype.animate) $$(".x-pf-ar, .x-pf-s, .x-fl-play, .x-zbtn, .nav-tg, .ed-tabs-l [role=tab], .x-fl-ch button, .x-rn-s, .x-fp-x, .x-cmp-c, .ed-pins li, .x-gal-o, .x-rix a, .v-ruler a").forEach(b => {
      let a = null;
      const down = () => { a && a.cancel(); a = b.animate({ scale: ["1", ".96"] }, { duration: 110, easing: "cubic-bezier(.2, 0, 0, 1)", fill: "forwards" }); };
      const up = () => { if (!a) return; a.cancel(); a = null; b.animate({ scale: [".96", "1"] }, { duration: 320, easing: "cubic-bezier(.16, 1, .3, 1)" }); };
      b.addEventListener("pointerdown", down); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, up));
      b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { down(); setTimeout(up, 110); } });
    });

    /* 8. finding → decision: when a tab changes, its parts arrive in reading order (evidence, then what it led to) */
    $$("#finds, #decs").forEach(box => { let seen = false; box.addEventListener("tab", e => { if (!seen) { seen = true; return; }
      const p = document.getElementById(e.detail); if (!p) return;
      M.animate($$(".ed-find > *, .x-fd > div, .ed-dec2 > *", p), { opacity: [0, 1], y: [8, 0] }, { delay: M.stagger(.06, { startDelay: .05 }), duration: .45, ease: E }); }); });

    /* 9. hero stats: the dividers between overall reach and each client draw in as the figures count */
    const hs = $(".x-hs"); if (hs) { hs.classList.add("v-hs"); once(hs, () => hs.classList.add("v-on"), { threshold: .3 }); }
  })();
