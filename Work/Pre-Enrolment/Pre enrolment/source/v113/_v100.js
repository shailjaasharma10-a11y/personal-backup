  /* ================= v100 · motion (after Rauno Freiberg) =================
     One grammar, three verbs: text rises (y + opacity), evidence opens (clip), state changes travel in the direction
     the reader moved. 200–600 ms, one ease. Only what starts below the fold is staged, everything plays once, and
     without motion (or JS) every element is simply in place. */
  (function () {
    if (!calm) return;
    const once1 = (el, fn, m = "-10%") => once(el, fn, { rootMargin: `0px 0px ${m} 0px` });
    const below = el => el.getBoundingClientRect().top > innerHeight * .92;
    const stage = (el, cls, d) => { el.classList.add(cls); el.style.setProperty("--md", d || 0); };
    const next2 = fn => requestAnimationFrame(() => requestAnimationFrame(fn));

    /* 1. hero: the title rises line by line out of its mask, then the kicker and lead, then the facts */
    const h1 = $(".x-h1");
    if (h1) { $$(".ln", h1).forEach((l, i) => l.style.setProperty("--l", i)); h1.classList.add("m-h1"); next2(() => h1.classList.add("m-go")); }
    [".x-hero .x-eye-l", ".x-lead-h", ".x-lead-s"].forEach((s, i) => { const el = $(s); if (el) stage(el, "m-up", 3 + i); });
    $$(".x-meta > div").forEach((el, i) => stage(el, "m-up", 6 + i * .6));
    next2(() => $$(".x-hero .m-up").forEach(el => el.classList.add("m-in")));

    /* 2. sections: the heading rises (the existing line split), its hairline draws, then the sub-line and the parts
       list; then each block in reading order. Text rises; evidence opens from a clip; card lists step in 60 ms apart. */
    $$(".x-s").forEach(sec => {
      const head = $(".x-head", sec), rail = $(".x-rail", sec);
      if (head && below(head)) { const sub = $(".x-sub", head); if (sub) { stage(sub, "m-up", 4); once1(head, () => sub.classList.add("m-in")); } }
      if (rail && below(rail)) { $$(".x-rname, .x-rix li", rail).forEach((el, i) => stage(el, "m-up", 2 + i)); once1(rail, () => $$(".m-up", rail).forEach(e => e.classList.add("m-in"))); }
    });
    const TEXT = ".x-bl, .x-step, .x-note, .x-appr, .x-prob-p > .x-eye, .x-hmw2, .x-read, .x-reflect";
    const EVID = ".x-why, .x-panel, .el-d, .x-pf, .x-rf, .gx-reach, .x-flow";
    const LIST = [".x-p3 > li", ".x-req > li", ".x-ls > li", ".x-num-g > .x-co3"];
    $$(EVID).forEach(el => { if (below(el) && !el.parentElement.closest(".m-clip")) { stage(el, "m-clip"); once1(el, () => el.classList.add("m-in"), "-6%"); } });
    $$(TEXT).forEach(el => { if (below(el) && !el.parentElement.closest(".m-up, .m-clip")) { stage(el, "m-up"); once1(el, () => el.classList.add("m-in")); } });
    LIST.forEach(sel => { const items = $$(sel); if (!items.length || !below(items[0])) return;
      items.forEach((el, i) => stage(el, "m-up", i % 4));
      once1(items[0].parentElement, () => items.forEach(el => el.classList.add("m-in"))); });

    /* 3. the original portal: each numbered pin lands as it scrolls into view, with the area it marks */
    const annot = $(".x-why .ed-annot");
    if (annot) { annot.classList.add("m-pins"); $$(".pin", annot).forEach(p => once(p, () => p.classList.add("pin-in"), { rootMargin: "0px 0px -15% 0px" })); }

    /* 6. before / after: when a comparison first arrives, or its decision is picked, the handle travels from the
       original toward the middle, so the change is shown being made. Any touch, drag or key stops it at once. */
    const sweep = scope => {
      const box = scope && $(".x-cmp", scope); if (!box || box.__sw) return; const input = $("input", box); if (!input) return;
      let raf = 0, t0 = 0; box.__sw = 1;
      const evs = ["pointerdown", "keydown", "input"];
      const stop = () => { cancelAnimationFrame(raf); box.__sw = 0; box.classList.remove("m-sweep"); evs.forEach(ev => box.removeEventListener(ev, stop, true)); };
      evs.forEach(ev => box.addEventListener(ev, stop, true));
      const from = 88, to = 50, D = 600, ease = t => 1 - Math.pow(1 - t, 4);
      box.classList.add("m-sweep");
      const tick = t => { if (!t0) t0 = t; const k = Math.min(1, (t - t0) / D), v = from + (to - from) * ease(k);
        box.style.setProperty("--pos", v + "%"); input.value = Math.round(v); input.setAttribute("aria-valuetext", Math.round(100 - v) + "% redesign showing");
        if (k < 1) raf = requestAnimationFrame(tick); else stop(); };
      raf = requestAnimationFrame(tick);
    };

    /* 4. finding → decision: on a tab change the evidence wipes in from the side the reader moved toward, the reasoning
       follows (existing), and what it led to is underlined. Both states stay legible; nothing is hidden past 520 ms. */
    $$("#finds, #decs").forEach(box => {
      const tabs = $$("[role=tab]", box); let prev = Math.max(0, tabs.findIndex(t => t.getAttribute("aria-selected") === "true"));
      box.addEventListener("tab", e => { const p = document.getElementById(e.detail); if (!p) return;
        let now = tabs.findIndex(t => t.getAttribute("aria-controls") === e.detail); if (now < 0) now = tabs.findIndex(t => t.getAttribute("aria-selected") === "true");
        const dir = now < prev ? -1 : 1; if (now === prev) return; prev = now;
        const shot = $(".ed-find > div:first-child, .x-cmp-st", p);
        if (shot && Element.prototype.animate) shot.animate({ clipPath: [dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)", "inset(0 0 0 0)"] }, { duration: 520, easing: "cubic-bezier(.16, 1, .3, 1)" });
        const led = $(".x-fd > div:last-child dd, .ed-dec2-g dl > div:nth-child(2) dd", p);
        if (led) { led.classList.remove("m-mark"); void led.offsetWidth; led.classList.add("m-mark"); }
        sweep(p);
      });
    });
    const firstCmp = $("#decs .x-cmp");
    if (firstCmp) once(firstCmp, () => sweep(firstCmp.parentElement), { threshold: .45 });

    /* 5. steppers (design process, rule rows): the box eases to the new step's height while the content travels in
       the direction of travel; markers, line and count change with it (their logic is untouched) */
    $$("#pf, .x-rf").forEach(box => {
      const st = $(".x-pf-stage, .x-rf-stage", box); if (!st || !Element.prototype.animate) return;
      let h = st.offsetHeight;
      new MutationObserver(() => { const nh = st.offsetHeight; if (nh === h) return; st.animate({ height: [h + "px", nh + "px"] }, { duration: 420, easing: "cubic-bezier(.16, 1, .3, 1)" }); h = nh; })
        .observe(st, { subtree: true, attributes: true, attributeFilter: ["class"] });
      addEventListener("resize", () => { h = st.offsetHeight; });
    });

    /* 7. hero stats: the figures count (existing, 72 first, then each client); each label follows its figure */
    const hs = $(".x-hs"); if (hs) hs.classList.add("m-hs");

    /* 8. press feedback reaches the controls the earlier pass missed */
    if (Element.prototype.animate) $$(".x-p3 a, .x-gal-o, .links a, .x-cmp-c, .x-fl-play, .back-home").forEach(b => {
      b.addEventListener("pointerdown", () => b.animate({ scale: ["1", ".97", "1"] }, { duration: 260, easing: "cubic-bezier(.2, 0, 0, 1)" })); });

    /* a jump (nav link, fast flick) can pass a block before its observer fires: anything at or above the fold is shown */
    document.addEventListener("transitionend", e => { if (e.propertyName === "clip-path" && e.target.classList.contains("m-clip")) e.target.classList.add("m-done"); });
    let q = 0;
    const show = () => { q = 0; $$(".m-up:not(.m-in), .m-clip:not(.m-in)").forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("m-in"); }); };
    addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(show); }, { passive: true });
  })();
