
  /* ================= v107 · the Utilisation case study's page furniture (utilisation-case-study.vercel.app):
     a fixed "Contents" rail on wide screens, "02 / The why" chapter markers, two-tone headlines and
     02.1-style part numbers. Copy is unchanged: words are only re-coloured, never edited. ================= */
  (() => {
    const root = document.documentElement;
    const secs = [...document.querySelectorAll("main > section.x-s")];
    if (!secs.length) return;

    /* the clause of each chapter headline that turns accent (first word of the second clause) */
    const EM = { why: ["decided", "because"], how: ["and"], design: ["to"], numbers: ["completed"], learned: ["about"] };
    const SIDE = new Set(["design", "experience", "numbers", "learned"]);

    const chapters = [{ id: "overview", n: "01", name: "Overview", subs: [] }];
    for (const s of secs) {
      const n = (s.querySelector(".x-rail .x-rn")?.textContent || "").trim();
      const name = (s.querySelector(".x-rail .x-rname")?.textContent || "").trim();
      const bls = [...s.querySelectorAll(".x-bl")];
      chapters.push({ id: s.id, n, name, subs: bls.map(b => ({ id: b.id, name: [...b.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join("").trim() })) });

      /* chapter marker above the headline */
      const head = s.querySelector(".x-head");
      if (head && !head.querySelector(".v7-mk")) {
        const mk = document.createElement("p");
        mk.className = "v7-mk";
        mk.innerHTML = `<span>${n}</span>${name}`;
        head.prepend(mk);
        if (SIDE.has(s.id)) head.classList.add("v7-side");
      }
      /* part numbers: A → 02.1 */
      bls.forEach((b, i) => { const sp = b.querySelector(":scope > span"); if (sp) { sp.textContent = `${n}.${i + 1}`; } });

      /* two-tone headlines */
      const starts = EM[s.id] || [];
      s.querySelectorAll("h2").forEach(h => {
        const words = [...h.querySelectorAll(".v-w")];
        if (words.length) {
          const k = words.findIndex(w => starts.includes(w.textContent.trim()));
          if (k > 0) words.slice(k).forEach(w => w.classList.add("v7-em"));
          return;
        }
        /* plain-text headline: wrap the clause */
        const tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        let t;
        while ((t = tw.nextNode())) {
          for (const st of starts) {
            const i = t.textContent.search(new RegExp("\\b" + st + "\\b"));
            if (i > 0) {
              const tail = t.splitText(i), em = document.createElement("span");
              em.className = "v7-em"; tail.parentNode.insertBefore(em, tail); em.appendChild(tail);
              return;
            }
          }
        }
      });
    }

    /* the fixed contents rail */
    const rail = document.createElement("nav");
    rail.className = "v7-rail";
    rail.setAttribute("aria-label", "Contents");
    rail.innerHTML = `<p class="v7-rh"><span>Contents</span><span class="v7-rc">01 / ${chapters[chapters.length - 1].n}</span></p>
      <div class="v7-rt" aria-hidden="true"><i></i></div>
      <ol class="v7-rl">${chapters.map(c => `<li data-c="${c.id}"><a href="#${c.id}"><small>${c.n}</small>${c.name}</a>${c.subs.length ? `<ol>${c.subs.map(x => `<li><a href="#${x.id}" data-s="${x.id}">${x.name}</a></li>`).join("")}</ol>` : ""}</li>`).join("")}</ol>
      <a class="v7-top" href="#page">Back to top <span aria-hidden="true">↑</span></a>`;
    document.body.appendChild(rail);
    rail.addEventListener("click", e => {
      const a = e.target.closest("a"); if (!a) return;
      const t = a.getAttribute("href") === "#page" ? document.body : document.querySelector(a.getAttribute("href"));
      if (!t) return;
      e.preventDefault();
      const y = a.getAttribute("href") === "#page" ? 0 : t.getBoundingClientRect().top + scrollY - 72;
      window.scrollTo({ top: y, behavior: root.hasAttribute("data-static") ? "auto" : "smooth" });
    });

    const items = [...rail.querySelectorAll(".v7-rl > li")], count = rail.querySelector(".v7-rc"), fill = rail.querySelector(".v7-rt i");
    const subs = [...rail.querySelectorAll("[data-s]")];
    const allBl = subs.map(a => document.getElementById(a.dataset.s));
    const why = document.getElementById("why");
    let raf = 0;
    const place = () => {
      const r = document.querySelector(".x-s .x-rail")?.getBoundingClientRect();
      if (r && r.width) { rail.style.left = r.left + "px"; rail.style.width = Math.max(180, r.width) + "px"; }
    };
    const tick = () => {
      raf = 0;
      const mid = innerHeight * .4;
      rail.classList.toggle("on", !!why && why.getBoundingClientRect().top < innerHeight * .55);
      let ci = 0;
      chapters.forEach((c, i) => { const el = document.getElementById(c.id); if (el && el.getBoundingClientRect().top <= mid) ci = i; });
      items.forEach((li, i) => { li.classList.toggle("on", i === ci); li.firstElementChild.toggleAttribute("aria-current", i === ci); });
      count.textContent = `${chapters[ci].n} / ${chapters[chapters.length - 1].n}`;
      fill.style.transform = `scaleX(${((ci + 1) / chapters.length).toFixed(3)})`;
      let si = -1;
      allBl.forEach((b, i) => { if (b && b.getBoundingClientRect().top <= mid) si = i; });
      subs.forEach((a, i) => a.classList.toggle("on", i === si && a.closest(".v7-rl > li").classList.contains("on")));
    };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    addEventListener("resize", () => { place(); tick(); });
    place(); tick();
    setTimeout(() => { place(); tick(); }, 600);
  })();
