
  /* ================= v124 · the dots fill in order as each company's figure arrives ================= */
  (() => {
    const cards = [...document.querySelectorAll("#numbers .x-co3")]; if (!cards.length) return;
    cards.forEach(c => c.querySelectorAll(".x-waf i, .x-dots i").forEach((d, i) => d.style.setProperty("--k", i)));
    const still = document.documentElement.hasAttribute("data-static") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still || !("IntersectionObserver" in window)) { cards.forEach(c => c.classList.add("v24-go")); return; }
    cards.forEach(c => c.classList.add("v24-wait"));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("v24-go"); io.unobserve(e.target); } }), { threshold: .35 });
    cards.forEach(c => io.observe(c));
  })();
