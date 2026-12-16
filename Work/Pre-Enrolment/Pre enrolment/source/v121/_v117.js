
  /* ================= v117 · visual layer: chapter numerals, proportion bars in the stats band, the closing band ===== */
  (() => {
    /* a large, quiet numeral beside each chapter heading, from the chapter's own number */
    document.querySelectorAll("main > section.x-s").forEach(s => {
      const n = (s.querySelector(".x-rail .x-rn")?.textContent || "").trim(), head = s.querySelector(".x-head");
      if (n && head) head.setAttribute("data-n", n);
    });
    /* the stats band: each submission rate gets a bar drawn to its value */
    document.querySelectorAll(".x-hs-big").forEach(b => {
      const v = parseFloat(b.querySelector("[data-hs]")?.dataset.hs || ""); if (!(v > 0 && v <= 100)) return;
      const bar = document.createElement("i"); bar.className = "v17-bar"; bar.style.setProperty("--v", v / 100); bar.setAttribute("aria-hidden", "true");
      b.after(bar);
      if ("IntersectionObserver" in window && !document.documentElement.hasAttribute("data-static")) {
        const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { bar.classList.add("go"); io.disconnect(); } }), { threshold: .6 });
        io.observe(bar);
      } else bar.classList.add("go");
    });
    /* the reflection and the way back up become one closing band */
    const learned = document.getElementById("learned"), refl = learned?.querySelector(".x-reflect"), foot = learned?.querySelector(".ed-foot");
    if (learned && refl) {
      const band = document.createElement("section"); band.className = "v17-close"; band.setAttribute("aria-label", "Reflection");
      band.innerHTML = `<div class="wrap"><p class="v17-close-k">Reflection</p></div>`;
      const w = band.querySelector(".wrap"); w.appendChild(refl);
      const top = document.createElement("a"); top.href = "#overview"; top.className = "v17-top"; top.textContent = "Back to the top"; w.appendChild(top);
      learned.after(band);
      const rb = learned.querySelector("#learned-b1"); if (rb) { rb.removeAttribute("id"); band.id = "learned-b1"; rb.classList.add("v17-gone"); }
      if (foot) foot.classList.add("v17-gone");
      /* the band's text starts where the chapters' text starts */
      const main = learned.querySelector(".x-main");
      const align = () => { const d = main ? main.getBoundingClientRect().left - w.getBoundingClientRect().left : 0; band.style.setProperty("--cl", Math.max(0, d) + "px"); };
      addEventListener("resize", align); align(); setTimeout(align, 800);
    }
  })();
