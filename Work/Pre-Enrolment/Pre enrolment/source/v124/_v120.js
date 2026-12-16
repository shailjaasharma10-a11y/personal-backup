
  /* ================= v120 · The numbers: context first (72 companies, the 2 measured), then two cards with one
     rhythm (dots + rate, a submitted/didn't bar, one fact), then the caveats as three numbered notes ========== */
  (() => {
    const sec = document.getElementById("numbers"); if (!sec) return;
    const grid = sec.querySelector(".x-num-g"); if (!grid || sec.querySelector(".v20-reach")) return;
    /* 72 companies, the two measured lit */
    const reach = document.createElement("div"); reach.className = "v20-reach";
    reach.innerHTML = `<div class="v20-reach-t"><p class="v20-k">Overall product reach</p><p class="v20-72"><b>72</b> client companies on the portal</p><p class="v20-s">Two of them are measured here, each read on its own.</p></div>
      <div class="v20-reach-d" aria-hidden="true">${Array.from({ length: 72 }, (_, i) => `<i${i === 0 || i === 1 ? ' class="on"' : ""}></i>`).join("")}</div>`;
    grid.before(reach);
    /* each card: a bar that splits submitted from didn't, under the rate */
    grid.querySelectorAll(".x-co3").forEach(card => {
      const sp = card.querySelector(".x-split"); if (!sp) return;
      const n = [...sp.querySelectorAll("b")].map(b => parseFloat(b.textContent.replace(/,/g, "")));
      if (n.length < 2) return;
      const bar = document.createElement("div"); bar.className = "v20-split"; bar.setAttribute("aria-hidden", "true");
      bar.style.setProperty("--a", n[0] / (n[0] + n[1]));
      bar.innerHTML = `<i></i><i></i>`;
      sp.after(bar);
    });
    /* the caveats: three numbered notes */
    sec.querySelectorAll(".x-read li").forEach((li, i) => li.setAttribute("data-i", String(i + 1).padStart(2, "0")));
    /* bars and dots draw as they arrive */
    const still = document.documentElement.hasAttribute("data-static") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const els = [reach, ...grid.querySelectorAll(".x-co3")];
    if (still || !("IntersectionObserver" in window)) { els.forEach(e => e.classList.add("v20-go")); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("v20-go"); io.unobserve(e.target); } }), { threshold: .3 });
    els.forEach(e => io.observe(e));
  })();
