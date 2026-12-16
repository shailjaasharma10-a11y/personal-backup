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

    /* the requirements as a relationship map, built only from the five PRD requirements listed under it */
    const req = $("#how .x-req");
    if (req) {
      req.insertAdjacentHTML("beforebegin", `<figure class="el-d" aria-label="How the requirements connect: a base policy offers covered relations up to self plus 3, 5 or 7; a top-up covers the same members; flex is tied to choosing a top-up; each changes the premium, whose total stays visible; then the choices are reviewed and confirmed.">
        <div class="el-row">
          <div class="el-n" data-q="0"><small>Base policy</small><b>Covered relations only</b><span>up to self plus 3, 5 or 7</span></div>
          <div class="el-e"><i></i><em>same members</em></div>
          <div class="el-n" data-q="1"><small>Top-up</small><b>Covers the base policy’s members</b><span>can’t be added or removed there</span></div>
          <div class="el-e"><i></i><em>unlocks</em></div>
          <div class="el-n" data-q="2"><small>Flex</small><b>Tied to choosing a top-up</b><span>integrated flex</span></div>
        </div>
        <div class="el-drops" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="el-n el-p" data-q="3"><small>Premium · every step</small><b>A top-up, policy or flex changes it; the total stays visible</b></div>
        <div class="el-v" aria-hidden="true"><i></i></div>
        <div class="el-n el-r" data-q="4"><small>Review and submit</small><b>Reviewed before final submission, then confirmed</b></div>
        <figcaption>The five requirements below, as one system</figcaption></figure>`);
      const d = req.previousElementSibling, nodes = $$(".el-n", d), rows = $$(":scope > li", req);
      const hot = i => { nodes.forEach(n => n.classList.toggle("hot", +n.dataset.q === i)); rows.forEach((r, k) => r.classList.toggle("hot", k === i)); d.classList.toggle("focus", i !== null); };
      [...nodes, ...rows].forEach(el => { const i = el.dataset.q != null ? +el.dataset.q : rows.indexOf(el);
        el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hot(i); }); el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hot(null); }); });
      if (calm) once(d, () => d.classList.add("in"), { rootMargin: "0px 0px -15% 0px" }); else d.classList.add("in");
    }

    /* the numbers: the reach first, in its own line, then the two client datasets */
    const ng = $("#numbers .x-num-g");
    if (ng) ng.insertAdjacentHTML("beforebegin", `<div class="gx-reach"><p class="gx-72">72</p><div><p class="x-eye">Overall product reach</p><p class="gx-rs">client companies on the portal. The metrics below are from two individual client implementations, each read on its own.</p></div></div>`);
  })();
