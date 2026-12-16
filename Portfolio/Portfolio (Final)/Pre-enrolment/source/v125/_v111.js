
  /* ================= v111 · part markers draw their hairline as they arrive ================= */
  (() => {
    const bls = [...document.querySelectorAll(".x-bl")];
    const still = document.documentElement.hasAttribute("data-static") || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window);
    if (still) { bls.forEach(b => b.classList.add("v11-in")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("v11-in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
    bls.forEach(b => io.observe(b));
  })();
