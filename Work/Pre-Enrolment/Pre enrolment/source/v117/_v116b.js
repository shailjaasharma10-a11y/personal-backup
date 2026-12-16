
  /* ================= v116 · The numbers, told on scroll: a panel pins and holds while the reader scrolls through
     five beats; a 100-dot field reshapes for each (72 companies, Zepto 83 in 100, Everest 89 in 100, 65 of the 68
     who didn't submit), and the headline figure counts to its value. Static and reduced motion keep the cards. === */
  (() => {
    const sec = document.getElementById("numbers"); if (!sec) return;
    const still = document.documentElement.hasAttribute("data-static") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;
    const STEPS = [
      { k: "Overall product reach", big: "72", unit: "client companies on the portal", line: "The figures that follow come from two of them, each read on its own.", viz: { show: 72, on: [], mark: [30, 31] } },
      { k: "Zepto · 6,247 employees", big: "82.9%", unit: "submitted their choices", line: "5,179 submitted and 1,068 didn't. 14,294 people covered, employees included.", viz: { show: 100, on: 83 } },
      { k: "Everest Group · 612 employees", big: "88.9%", unit: "submitted their choices", line: "544 submitted and 68 didn't.", viz: { show: 100, on: 89 } },
      { k: "Everest Group · the 68 who didn't submit", big: "65", unit: "of 68 never logged in", line: "3 logged in but didn't submit. Not finishing is not the same as not knowing why.", viz: { show: 68, on: 65, ring: true } },
      { k: "How to read them", big: "2", unit: "of 72 companies", list: ["Not platform-wide performance.", "Observed, with no pre-redesign baseline: not the redesign's impact.", "Non-submission shows enrolment wasn't completed, not why."], line: "Counted per employee; Everest Group had 117 duplicate rows removed.", viz: { show: 72, on: [], mark: [30, 31], quiet: true } },
    ];
    const anchor = sec.querySelector(".x-bl"); if (!anchor) return;
    const nx = document.createElement("div"); nx.className = "nx"; nx.style.setProperty("--n", STEPS.length);
    nx.innerHTML = `<div class="nx-pin"><div class="nx-copy">
        <ol class="nx-ticks" aria-hidden="true">${STEPS.map(() => "<li></li>").join("")}</ol>
        <p class="nx-k" aria-live="polite"></p>
        <p class="nx-big"><span class="nx-fig">0</span></p>
        <p class="nx-unit"></p>
        <p class="nx-line"></p>
        <ul class="nx-list"></ul>
      </div>
      <div class="nx-viz" aria-hidden="true"><div class="nx-grid">${Array.from({ length: 100 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div><p class="nx-leg"></p></div>
      <p class="nx-hint" aria-hidden="true">Scroll</p></div>`;
    anchor.before(nx);
    sec.classList.add("has-nx");
    /* the rail's parts point into the story now */
    const b0 = sec.querySelector("#numbers-b0"), b1 = sec.querySelector("#numbers-b1");
    if (b0) { b0.removeAttribute("id"); nx.id = "numbers-b0"; }
    if (b1) { b1.removeAttribute("id"); const t = document.createElement("span"); t.id = "numbers-b1"; t.className = "nx-at"; t.style.top = (4 / STEPS.length * 100) + "%"; nx.appendChild(t); }

    const cells = [...nx.querySelectorAll(".nx-grid i")], ticks = [...nx.querySelectorAll(".nx-ticks li")];
    const $ = s => nx.querySelector(s), fig = $(".nx-fig");
    let cur = -1, raf = 0, countT = 0;
    const count = to => {
      cancelAnimationFrame(countT);
      const m = to.match(/^([\d.,]+)(%?)$/); if (!m) { fig.textContent = to; return; }
      const target = parseFloat(m[1].replace(/,/g, "")), dec = (m[1].split(".")[1] || "").length, from = parseFloat(fig.textContent.replace(/[^\d.]/g, "")) || 0, t0 = performance.now(), D = 900;
      const step = t => { const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3); fig.textContent = (from + (target - from) * e).toFixed(dec) + m[2]; if (p < 1) countT = requestAnimationFrame(step); };
      countT = requestAnimationFrame(step);
    };
    const show = k => {
      if (k === cur) return; const s = STEPS[k], dir = k > cur ? 1 : -1; cur = k;
      nx.dataset.step = k; nx.style.setProperty("--dir", dir);
      ticks.forEach((t, j) => { t.classList.toggle("on", j === k); t.classList.toggle("done", j < k); });
      ["k", "unit", "line"].forEach(f => { const el = $(".nx-" + f); el.classList.remove("swap"); void el.offsetWidth; el.textContent = s[f] || ""; el.classList.add("swap"); });
      const ul = $(".nx-list"); ul.innerHTML = (s.list || []).map((x, i) => `<li style="--i:${i}">${x}</li>`).join(""); ul.classList.toggle("has", !!s.list);
      count(s.big);
      const v = s.viz;
      cells.forEach((c, i) => {
        const shown = i < v.show, on = Array.isArray(v.on) ? v.on.includes(i) : i < v.on, mark = (v.mark || []).includes(i);
        c.className = !shown ? "off" : mark ? "mark" : on ? "on" : v.ring ? "ring" : v.quiet ? "dim" : "base";
      });
      $(".nx-leg").textContent = v.mark ? "Each dot is a client company · the two measured are lit" : v.ring ? "Each dot is one of the 68 · filled: never logged in" : `Each dot is 1 in 100 employees`;
    };
    const tick = () => {
      raf = 0;
      const r = nx.getBoundingClientRect(), pin = nx.querySelector(".nx-pin").offsetHeight, range = Math.max(1, r.height - pin);
      const p = Math.min(.999, Math.max(0, -r.top / range));
      show(Math.floor(p * STEPS.length));
      nx.style.setProperty("--p", p.toFixed(4));
      nx.classList.toggle("ended", p > .98);
    };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    addEventListener("resize", tick);
    show(0); tick();
  })();
