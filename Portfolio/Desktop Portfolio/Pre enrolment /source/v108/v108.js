/* v108 · interactions layered on the reference's script: the 02.1 portal focus, staggered groups, count-ups
   and percentage bars. Everything settles to its final state under ?static or reduced motion. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stat = document.documentElement.classList.contains("static");
  const still = reduce || stat;
  const seen = (el, cb, threshold = .3) => {
    if (!el) return;
    if (still || !("IntersectionObserver" in window)) { cb(true); return; }
    new IntersectionObserver(es => es.forEach(e => cb(e.isIntersecting)), { threshold }).observe(el);
  };

  /* ---------- 02.1 · focus the portal on one issue at a time ---------- */
  const pf = document.getElementById("pfocus");
  if (pf) {
    const view = pf.querySelector(".pf-view"), cv = pf.querySelector(".pf-canvas"), hl = pf.querySelector(".pf-hl");
    const obs = [...pf.querySelectorAll(".pf-ob")], pins = [...pf.querySelectorAll(".pf-pin")];
    const now = pf.querySelector(".pf-now"), all = pf.querySelector(".pf-all");
    const RATIO = 3496 / 1798;
    let k = -1, manual = false, visible = false;

    const apply = () => {
      const fw = view.clientWidth, fh = view.clientHeight, cw = fw, ch = fw * RATIO;
      cv.style.width = cw + "px"; cv.style.height = ch + "px";
      let s, tx, ty;
      if (k < 0) { s = fh / ch; tx = (fw - cw * s) / 2; ty = 0; }
      else {
        const [l, t, w, h] = obs[k].dataset.r.split(",").map(v => +v / 100);
        s = Math.min(fw / (w * cw), fh / (h * ch)) * .9;
        s = Math.max(fh / ch, Math.min(s, 2.6));
        tx = fw / 2 - (l + w / 2) * cw * s; ty = fh / 2 - (t + h / 2) * ch * s;
        tx = cw * s <= fw ? (fw - cw * s) / 2 : Math.min(0, Math.max(fw - cw * s, tx));
        ty = Math.min(0, Math.max(fh - ch * s, ty));
        hl.style.left = l * 100 + "%"; hl.style.top = t * 100 + "%"; hl.style.width = w * 100 + "%"; hl.style.height = h * 100 + "%";
      }
      cv.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
      cv.style.setProperty("--s", s.toFixed(4));
    };
    const set = i => {
      k = i;
      pf.classList.toggle("focused", k >= 0);
      obs.forEach((o, j) => { o.classList.toggle("on", j === k); o.setAttribute("aria-pressed", j === k); });
      pins.forEach((p, j) => p.classList.toggle("on", j === k));
      all.setAttribute("aria-pressed", k < 0);
      now.textContent = k < 0 ? "The full portal" : `0${k + 1} / 0${obs.length} · ${obs[k].querySelector("p").textContent}`;
      apply();
    };
    const auto = on => pf.classList.toggle("auto", on && !manual && !still);
    const take = i => { manual = true; auto(false); set(i); };
    obs.forEach((o, j) => o.addEventListener("click", () => take(k === j ? -1 : j)));
    pins.forEach((p, j) => p.addEventListener("click", () => take(j)));
    all.addEventListener("click", () => take(-1));
    obs.forEach((o, j) => o.querySelector(".pf-t").addEventListener("animationend", () => { if (pf.classList.contains("auto")) set((j + 1) % obs.length); }));
    pf.addEventListener("pointerenter", () => pf.classList.add("hold"));
    pf.addEventListener("pointerleave", () => pf.classList.remove("hold"));
    pf.addEventListener("keydown", e => {
      if (!["ArrowDown", "ArrowUp"].includes(e.key) || !e.target.closest(".pf-ob")) return;
      e.preventDefault();
      const j = (Math.max(0, k) + (e.key === "ArrowDown" ? 1 : obs.length - 1)) % obs.length;
      take(j); obs[j].focus();
    });
    addEventListener("resize", apply);
    set(-1);
    seen(pf, v => { visible = v; if (v && !manual && !still && k < 0) setTimeout(() => { if (visible && !manual) set(0); }, 900); auto(v); }, .35);
  }

  /* ---------- stagger: children of these groups rise in turn when their block reveals ---------- */
  document.querySelectorAll(".four, .prin, .ev3, .co2, .route, .rules tbody, .reach, .learn").forEach(g => {
    g.classList.add("stg");
    [...g.children].forEach((c, i) => c.style.setProperty("--i", i));
    seen(g, v => { if (v) g.classList.add("go"); }, .15);
  });

  /* ---------- numbers count up, percentages draw a bar ---------- */
  const fmt = (v, dec) => v.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  document.querySelectorAll(".reach .big, .co2 .pct").forEach(el => {
    const raw = el.textContent.trim(), m = raw.match(/^([\d.,]+)(%?)$/);
    if (!m) return;
    const target = parseFloat(m[1].replace(/,/g, "")), dec = (m[1].split(".")[1] || "").length, pct = m[2];
    if (pct) { const bar = document.createElement("i"); bar.className = "pct-bar"; bar.style.setProperty("--v", target / 100); bar.setAttribute("aria-hidden", "true"); el.after(bar); }
    el.setAttribute("aria-label", raw);
    if (still) { el.closest(".co2, .reach")?.classList.add("drawn"); return; }
    let done = false;
    seen(el, v => {
      if (!v || done) return; done = true;
      el.closest(".co2, .reach")?.classList.add("drawn");
      const t0 = performance.now(), D = 1400;
      const step = t => { const p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(target * e, dec) + pct; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, .5);
  });
  /* ---------- before / after: show the wipe line only while it moves ---------- */
  document.querySelectorAll(".flip").forEach(fl => {
    const sc = fl.querySelector(".sc"); let was = fl.classList.contains("after"), t = 0;
    new MutationObserver(() => {
      const now = fl.classList.contains("after"); if (now === was) return; was = now;
      sc.classList.add("wiping"); clearTimeout(t); t = setTimeout(() => sc.classList.remove("wiping"), 950);
    }).observe(fl, { attributes: true, attributeFilter: ["class"] });
  });
})();
