
  /* ================= v109 · v105 restored, plus v108's walk through the original portal: when 02 A comes into
     view, the frame focuses each finding in turn (a progress line runs on its card), pauses while the pointer is
     over the figure or the cards, and stops for good once the reader picks a finding, a pin or "Full portal". ===== */
  (() => {
    const fig = document.querySelector(".ed-annot"), list = document.querySelector(".ed-pins.x-issues");
    if (!fig || !list) return;
    const pins = [...fig.querySelectorAll(".x-fp .pin")], items = [...list.querySelectorAll("li")];
    const still = document.documentElement.hasAttribute("data-static") || /[?&]static/.test(location.search) || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!pins.length || still) return;
    items.forEach(li => { const t = document.createElement("i"); t.className = "v9-t"; t.setAttribute("aria-hidden", "true"); li.appendChild(t); });
    let k = -1, manual = false, robot = false, vis = false, wait = 0;
    const go = i => { k = i; robot = true; pins[i].click(); robot = false; items.forEach((l, j) => l.classList.toggle("v9-on", j === i)); };
    const run = on => { fig.classList.toggle("v9-auto", on); list.classList.toggle("v9-auto", on); };
    const stop = () => { if (manual) return; manual = true; clearTimeout(wait); run(false); items.forEach(l => l.classList.remove("v9-on")); };
    items.forEach((li, j) => li.querySelector(".v9-t").addEventListener("animationend", () => { if (!manual && vis && k === j) go((j + 1) % items.length); }));
    [fig, list].forEach(el => {
      el.addEventListener("pointerenter", () => { fig.classList.add("v9-hold"); list.classList.add("v9-hold"); });
      el.addEventListener("pointerleave", () => { fig.classList.remove("v9-hold"); list.classList.remove("v9-hold"); });
      el.addEventListener("click", () => { if (!robot) stop(); }, true);
      el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") stop(); }, true);
    });
    new IntersectionObserver(es => es.forEach(e => {
      vis = e.isIntersecting;
      if (manual) return;
      run(vis);
      if (vis && k < 0) wait = setTimeout(() => { if (vis && !manual) go(0); }, 900);
    }), { threshold: .3 }).observe(fig);
  })();

  /* ================= v109 · small reveals the v105 page lacked: screenshots settle in, cards lift ================= */
  (() => {
    if (document.documentElement.hasAttribute("data-static") || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const els = [...document.querySelectorAll(".x-gal-v, .x-rf-shot, .x-pf-shot, .ed-shot, .x-num-g > *, .x-ls > li, .x-req li")].filter(e => !e.closest(".x-hero"));
    els.forEach((e, i) => { e.classList.add("v9-rv"); e.style.setProperty("--v9i", i % 4); });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("v9-in"); io.unobserve(e.target); } }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
    els.forEach(e => io.observe(e));
  })();
