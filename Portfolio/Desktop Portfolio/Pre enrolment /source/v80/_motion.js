  /* ================= v79 · one motion system (after ClearPath's calm, Rauno's precision) =================
     Headlines resolve out of a soft blur word by word; the clause after a comma takes the quieter tone. Statements
     ink from faint to full as they cross the screen. Screenshots open from a clipped frame while the image settles.
     The dark bands rise on a curved edge that flattens as they arrive. Numbers roll into place. Controls answer
     at once. All of it rides the reader's own scroll: nothing pins, nothing loops, nothing makes the reader wait. */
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

    /* 0. two-tone headlines: the clause after the first comma steps back to the quieter tone, on its own line.
       Typography only, so it applies with or without motion */
    $$(".x-h2").forEach(h => { const n = [...h.childNodes]; if (n.length !== 1 || n[0].nodeType !== 3) return; const t = n[0].textContent, i = t.indexOf(", ");
      if (i < 0) return; h.innerHTML = `${esc(t.slice(0, i + 1))} <span class="cp-tone">${esc(t.slice(i + 2))}</span>`; });
    if (!calm) return;

    /* 1. headlines resolve word by word out of a soft blur, a short rise with each */
    $$(".x-h2, .x-hmw2 > p:last-child").forEach(el => { el.removeAttribute("data-r"); words(el, "v-w", false);
      $$(".v-w", el).forEach((w, i) => w.style.setProperty("--w", Math.min(i, 14))); el.classList.add("v-split"); enter(el, () => el.classList.add("v-go")); });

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

    /* 4. screenshots open from a clipped frame while the picture settles from a slight zoom; the clip comes off
       afterwards so shadows and the zoom controls behave as before */
    $$(".mk-plate").forEach(p => {
      if (p.closest("#scr, .x-hero, .x-fv") || p.classList.contains("fr-sel") || p.querySelector("iframe")) return;
      p.classList.add("v-clip");
      p.addEventListener("transitionend", e => { if (e.propertyName === "clip-path") p.classList.add("v-done"); });
      enter(p, () => { p.classList.add("v-in"); setTimeout(() => p.classList.add("v-done"), 1500); }, "-8%");
    });

    /* 5. the dark bands rise on a curved edge: an arc that flattens as the band reaches the upper third */
    $$(".x-band").forEach(b => { let last = -1;
      const draw = () => { const r = b.getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return;
        const k = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .7))), e = 1 - Math.pow(1 - k, 3), s = Math.round((1 - e) * Math.min(140, r.width * .1));
        if (s === last) return; last = s;
        b.style.clipPath = s ? `path("M0 ${s} Q ${r.width / 2} ${-s} ${r.width} ${s} L ${r.width} ${r.height} L 0 ${r.height} Z")` : ""; };
      let q = 0; addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(() => { q = 0; draw(); }); }, { passive: true }); addEventListener("resize", () => { last = -1; draw(); }); draw(); });

    /* 6. press feedback: a small, immediate squeeze that settles back; it animates the individual `scale`
       property, so it composes with whatever transform a control already uses */
    if (Element.prototype.animate) $$(".x-pf-ar, .x-pf-s, .x-fl-play, .x-zbtn, .nav-tg, .ed-tabs-l [role=tab], .x-fl-ch button, .x-rn-s, .x-fp-x, .x-cmp-c, .ed-pins li, .x-gal-o, .x-rix a, .ed-card").forEach(b => {
      let a = null;
      const down = () => { a && a.cancel(); a = b.animate({ scale: ["1", ".97"] }, { duration: 110, easing: "cubic-bezier(.2, 0, 0, 1)", fill: "forwards" }); };
      const up = () => { if (!a) return; a.cancel(); a = null; b.animate({ scale: [".97", "1"] }, { duration: 320, easing: "cubic-bezier(.16, 1, .3, 1)" }); };
      b.addEventListener("pointerdown", down); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, up));
      b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { down(); setTimeout(up, 110); } });
    });

    /* 7. finding → decision: when a tab changes, its parts arrive in reading order (evidence, then what it led to) */
    $$("#finds, #decs").forEach(box => { let seen = false; box.addEventListener("tab", e => { if (!seen) { seen = true; return; }
      const p = document.getElementById(e.detail); if (!p) return;
      M.animate($$(".ed-find > *, .x-fd > div, .ed-dec2 > *", p), { opacity: [0, 1], y: [10, 0], filter: ["blur(4px)", "blur(0px)"] }, { delay: M.stagger(.06, { startDelay: .04 }), duration: .5, ease: E }); }); });

    /* 8. the audit: once the portal is on screen its numbered findings arrive one after another, and the list
       beside it follows in the same order, so the eye is led rather than handed everything at once */
    const iss = $(".x-issues"); if (iss) { iss.classList.add("cp-seq"); enter(iss, () => iss.classList.add("cp-in"), "-12%"); }
    const ann = $(".ed-annot"); if (ann) enter(ann, () => setTimeout(() => ann.classList.add("cp-pd"), 1600));

    /* 9. the numbers band: each company's rate rolls into place as its card arrives */
    $$(".x-co3 .x-big").forEach(b => { const v = b.textContent.trim(); odo(b, v, true); enter(b, () => odo(b, v), "-12%"); });

    /* 10. hero stats: the dividers between overall reach and each client draw in as the figures roll */
    const hs = $(".x-hs"); if (hs) { hs.classList.add("v-hs"); once(hs, () => hs.classList.add("v-on"), { threshold: .3 }); }
  })();
