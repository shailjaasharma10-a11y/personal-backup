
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
        <ol class="nx-ticks" aria-label="Steps">${STEPS.map((x, i) => `<li><button type="button" aria-label="Step ${i + 1}: ${x.k}"><i></i></button></li>`).join("")}</ol>
        <p class="nx-k" aria-live="polite"></p>
        <p class="nx-big"><span class="nx-fig">0</span></p>
        <p class="nx-unit"></p>
        <p class="nx-line"></p>
        <ul class="nx-list"></ul>
      </div>
      <div class="nx-viz" aria-hidden="true"><div class="nx-grid">${Array.from({ length: 100 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div><p class="nx-leg"></p></div>
      <button type="button" class="nx-play" aria-pressed="false">Pause</button></div>`;
    anchor.before(nx);
    sec.classList.add("has-nx");
    /* the rail's parts point into the story now */
    const b0 = sec.querySelector("#numbers-b0"), b1 = sec.querySelector("#numbers-b1");
    if (b0) { b0.removeAttribute("id"); nx.id = "numbers-b0"; }
    if (b1) { b1.removeAttribute("id"); const t = document.createElement("span"); t.id = "numbers-b1"; t.className = "nx-at"; nx.appendChild(t); }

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
    /* plays itself while on screen: the active tick fills over each beat, then the next beat comes in.
       Hover holds it; a tick jumps there; Pause stops it; arrow keys step. */
    let vis = false, paused = false;
    const run = () => nx.classList.toggle("run", vis && !paused);
    const go = k => { show((k + STEPS.length) % STEPS.length); const t = ticks[cur].querySelector("i"); t.style.animation = "none"; void t.offsetWidth; t.style.animation = ""; };
    ticks.forEach((t, j) => {
      t.querySelector("i").addEventListener("animationend", e => { if (e.pseudoElement || e.animationName !== "nxBeat") return; if (nx.classList.contains("run") && j === cur) go(cur + 1); });
      t.querySelector("button").addEventListener("click", () => go(j));
    });
    const pb = nx.querySelector(".nx-play");
    pb.addEventListener("click", () => { paused = !paused; pb.setAttribute("aria-pressed", paused); pb.textContent = paused ? "Play" : "Pause"; run(); });
    nx.addEventListener("pointerenter", () => nx.classList.add("hold"));
    nx.addEventListener("pointerleave", () => nx.classList.remove("hold"));
    nx.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); go(cur + d); } });
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; run(); }), { threshold: .55 }).observe(nx);
    show(0);
  })();
