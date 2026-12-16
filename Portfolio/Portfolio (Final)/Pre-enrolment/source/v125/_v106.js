
  /* ================= v106 · DESIGN.md: the 2px progress line on the chapter bar, and one page ground that blends
     from chapter to chapter (bone → white → pale) instead of hard-cut section backgrounds. ================= */
  (() => {
    const bar = document.querySelector(".nav-bar"), root = document.documentElement;
    const GROUND = { overview: "#FAF8F3", why: "#FAF8F3", how: "#FFFFFF", design: "#F6F8F3", experience: "#FFFFFF", numbers: "#F7F9F6", learned: "#FAF8F3" };
    const secs = [...document.querySelectorAll("main > section")];
    let raf = 0;
    const tick = () => {
      raf = 0;
      const max = document.scrollingElement.scrollHeight - innerHeight;
      if (bar) bar.style.setProperty("--prog", max > 0 ? Math.min(1, Math.max(0, scrollY / max)).toFixed(4) : "0");
      const mid = innerHeight * .5;
      let cur = secs[0];
      for (const s of secs) if (s.getBoundingClientRect().top <= mid) cur = s;
      const key = cur && (cur.id || (cur.classList.contains("x-hs") ? "stats" : ""));
      const g = GROUND[key] || (key === "stats" ? "#FFFFFF" : "#FAF8F3");
      if (root.style.getPropertyValue("--ground") !== g) root.style.setProperty("--ground", g);
    };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    addEventListener("resize", tick);
    tick();
  })();
