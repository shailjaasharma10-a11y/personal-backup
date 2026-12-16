  /* ================= v87 · one entrance system (the effects skill, applied to this page) =================
     Groups, not elements: a section's heading and copy arrive together, each media block and each card collection on
     its own. Copy and mixed groups fade up 12px (8px on phones); standalone media fades in from 0.98 scale. Hero
     groups run on mount for 0.8s with no delay; every other group runs once, for 1s, 0.1s after 15% of it is in view
     (any part of it, for groups taller than the screen). Only the four process stages, which read as steps, follow one
     another, 0.1s apart. Reduced motion: html.anim is never set, so every rule below is inert and the page is still. */
  (function () {
    const G = new Map(); /* element → "copy" | "media" */
    const add = (el, kind = "copy") => { if (el && !G.has(el)) G.set(el, kind); };

    /* every old reveal target hands over to its group */
    $$("[data-r]").forEach(el => {
      const head = el.closest(".x-head"), ls = el.closest(".x-ls"), cos = el.closest(".x-num-g");
      if (head) add(head); else if (ls) add(ls); else if (cos) add(cos);
      else if (el.querySelector(".film-box")) add(el, "media");
      else add(el);
      el.removeAttribute("data-r"); el.classList.remove("in");
    });
    /* groups that never had a reveal */
    add($(".x-hs .x-hs-g")); add($(".gx-reach")); $$(".x-band .x-note").forEach(n => add(n));

    /* the four process stages are steps: they follow one another; elsewhere nothing staggers */
    const steps = $$(".gx-ps > li"); steps.forEach((li, i) => li.style.setProperty("--fx-s", i * .1 + "s"));

    /* the hero: its copy and its layered screens, on mount */
    const heroCopy = $$(".x-hero .x-eye-l, .x-hero .x-h1, .x-hero .x-lead, .x-hero .x-meta"), heroMedia = $(".x-hero .gx-stack");

    if (!calm) return;
    heroCopy.forEach(el => el.classList.add("fx", "fx-h"));
    if (heroMedia) heroMedia.classList.add("fx", "fx-h", "fx-m");
    requestAnimationFrame(() => requestAnimationFrame(() => [...heroCopy, heroMedia].forEach(el => el && el.classList.add("fx-on"))));

    G.forEach((kind, el) => { if (el.closest(".x-hero")) return; el.classList.add("fx"); if (kind === "media") el.classList.add("fx-m");
      const tall = el.offsetHeight > innerHeight;
      const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.disconnect(); el.classList.add("fx-on"); }), { threshold: tall ? 0 : .15 });
      io.observe(el); });

    /* press and hover feedback: controls that had none get 1.01 on hover and 0.99 on press; controls with a
       working hover keep it and get the press only; the hero screens, whose transform carries their angle and
       depth, answer the press with opacity */
    $$(".x-zbtn, .x-fp-x, .x-cmp-c, .x-fl-play, .ed-pins li").forEach(b => b.classList.add("fx-press"));
    $$(".x-pf-ar, .ed-tabs-l [role=tab], .x-rn-s, .x-fl-ch button, .nav-tg").forEach(b => b.classList.add("fx-tap"));
  })();
