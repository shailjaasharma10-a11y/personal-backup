  /* ================= v81 · motion, kept to what the reading needs =================
     Fields settle in as they arrive; the process timeline fills and lights the stage being read; the two rates roll
     into place; the requirements diagram draws in order and links to its list; controls answer at once. */
  (function () {
    const seen = (el, fn, m = "-12%") => calm ? once(el, fn, { rootMargin: `0px 0px ${m} 0px` }) : fn();

    /* fields: the picture settles from a slight offset as the field arrives */
    $$(".w-field").forEach(f => seen(f, () => f.classList.add("w-in"), "-8%"));

    /* the process timeline: the rule fills with the reading, each stage lights as it passes the reading line, and the
       stage names beside it follow */
    const tl = $(".w-tl");
    if (tl) { const list = $(".w-tl-l", tl), items = $$(".w-tl-i", tl), names = $$(".w-tl-n li", tl); let last = -2;
      const tick = () => { const y = innerHeight * .6, r = list.getBoundingClientRect();
        list.style.setProperty("--p", Math.min(1, Math.max(0, (y - r.top) / r.height)).toFixed(4));
        let k = -1; items.forEach((it, i) => { if (it.getBoundingClientRect().top < y) k = i; });
        if (k === last) return; last = k; items.forEach((it, i) => it.classList.toggle("on", !calm || i <= k)); names.forEach((n, i) => n.classList.toggle("on", i === Math.max(0, k))); };
      let q = 0; addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(() => { q = 0; tick(); }); }, { passive: true }); addEventListener("resize", tick); tick(); }

    /* the two companies' rates roll into place as each column arrives */
    $$(".w-rate").forEach(b => { const v = b.textContent.trim(); odo(b, v, true); seen(b, () => odo(b, v), "0%"); });

    /* the requirements diagram: drawn in reading order; hovering a box lights its requirement, and the reverse */
    const d = $(".el-d"), req = $(".w-req .x-req");
    if (d && req) { const nodes = $$(".el-n", d), rows = $$(":scope > li", req);
      const hot = i => { nodes.forEach(n => n.classList.toggle("hot", +n.dataset.q === i)); rows.forEach((r, k) => r.classList.toggle("hot", k === i)); d.classList.toggle("focus", i !== null); };
      [...nodes, ...rows].forEach(el => { const i = el.dataset.q != null ? +el.dataset.q : rows.indexOf(el);
        el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hot(i); }); el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hot(null); }); });
      seen(d, () => d.classList.add("in"), "-15%"); }

    /* press: a short squeeze on the controls, composed with whatever transform they already use */
    if (calm && Element.prototype.animate) $$(".x-pf-ar, .x-fl-play, .x-zbtn, .nav-tg, .x-fl-ch button, .x-fp-x, .x-cmp-c, .ed-pins li, .x-gal-o, .w-card").forEach(b => {
      let a = null;
      const down = () => { a && a.cancel(); a = b.animate({ scale: ["1", ".97"] }, { duration: 110, easing: "cubic-bezier(.2, 0, 0, 1)", fill: "forwards" }); };
      const up = () => { if (!a) return; a.cancel(); a = null; b.animate({ scale: [".97", "1"] }, { duration: 300, easing: "cubic-bezier(.16, 1, .3, 1)" }); };
      b.addEventListener("pointerdown", down); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, up));
    });
  })();
