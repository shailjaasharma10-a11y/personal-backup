  /* ================= v85 · graphic direction: layered hero, requirement map, reach before the two datasets =================
     The hero's three real screens arrive back to front and then hold still; they shift a few pixels with the pointer
     and drift apart slightly as the hero scrolls away, so the layers read as depth rather than decoration. */
  (function () {
    /* hero layers: a screen opens its step in the flow; a tag lights the screen it describes */
    const stack = $(".gx-stack");
    if (stack) {
      const layers = $$(".gx-l", stack), tags = $$(".gx-t", stack);
      layers.forEach(l => l.addEventListener("click", () => { const box = $("#scr"); if (!box || !box.__go) return; box.__go(+l.dataset.go); box.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); }));
      tags.forEach(t => { const l = $("." + t.dataset.for, stack);
        t.addEventListener("pointerenter", () => l && l.classList.add("lit")); t.addEventListener("pointerleave", () => l && l.classList.remove("lit")); });
      layers.forEach(l => { const ts = tags.filter(t => t.dataset.for && l.classList.contains(t.dataset.for));
        l.addEventListener("pointerenter", () => ts.forEach(t => t.classList.add("lit"))); l.addEventListener("pointerleave", () => ts.forEach(t => t.classList.remove("lit"))); });
      if (calm) {
        /* entrance: back screens, then the front one, then the tags */
        stack.classList.add("gx-pre"); requestAnimationFrame(() => requestAnimationFrame(() => { stack.classList.remove("gx-pre"); stack.classList.add("gx-in"); }));
        /* depth: a few pixels with the pointer (fine pointers only), a slight spread with the scroll */
        const hero = $(".x-hero"); let px = 0, py = 0, q = 0;
        const set = () => { q = 0; const s = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight || 1)));
          stack.style.setProperty("--px", px.toFixed(3)); stack.style.setProperty("--py", py.toFixed(3)); stack.style.setProperty("--sy", s.toFixed(3)); };
        if (matchMedia("(pointer: fine)").matches) hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5; if (!q) q = requestAnimationFrame(set); });
        hero.addEventListener("pointerleave", () => { px = 0; py = 0; if (!q) q = requestAnimationFrame(set); });
        addEventListener("scroll", () => { if (scrollY < innerHeight * 1.5 && !q) q = requestAnimationFrame(set); }, { passive: true });
      }
    }

    /* the numbers: the reach first, in its own line, then the two client datasets */
    const ng = $("#numbers .x-num-g");
    if (ng) ng.insertAdjacentHTML("beforebegin", `<div class="gx-reach"><p class="gx-72">72</p><div><p class="x-eye">Overall product reach</p><p class="gx-rs">client companies on the portal. The metrics below are from two individual client implementations, each read on its own.</p></div></div>`);
  })();
