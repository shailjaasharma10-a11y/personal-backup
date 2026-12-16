  /* ================= v76 · editorial case study =================
     The contents list follows the reader: the section being read is marked, and links jump with the page's
     own smooth scroll. Everything else is the existing behaviour (portal pins, comparisons, the flow). */
  (function () {
    const toc = $(".e-toc"); if (!toc) return;
    const links = $$("a", toc), secs = links.map(a => $(a.getAttribute("href"))).filter(Boolean);
    const set = id => links.forEach(a => { const on = a.getAttribute("href") === "#" + id; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"); });
    const pick = () => { const y = innerHeight * .3; let id = secs[0].id; secs.forEach(s => { if (s.getBoundingClientRect().top <= y) id = s.id; }); set(id); };
    let q = 0; addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(() => { q = 0; pick(); }); }, { passive: true }); pick();
  })();
