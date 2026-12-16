
  /* ================= v123 · each company's figure as one component: the rate, then the dots with their key ===== */
  (() => {
    document.querySelectorAll("#numbers .x-co3").forEach(card => {
      const m = card.querySelector(".x-co3-m"), sp = card.querySelector(".x-split"); if (!m || !sp || m.querySelector(".v23-key")) return;
      const n = [...sp.querySelectorAll("b")].map(b => b.textContent.trim()); if (n.length < 2) return;
      const key = document.createElement("dl"); key.className = "v23-key";
      key.innerHTML = `<div><dt><i class="on"></i>Submitted</dt><dd>${n[0]}</dd></div><div><dt><i></i>Didn't</dt><dd>${n[1]}</dd></div><p class="v23-note">Each dot is 1 in 100 employees</p>`;
      m.appendChild(key);
      sp.classList.add("v23-gone");
    });
  })();
