
  /* ================= v112 · the original portal beside its four issues. The frame shows the whole page; picking an
     issue zooms the frame to that area and outlines it. It walks the issues on its own while in view (a line fills
     on the active one), pauses under the pointer, and stops once the reader picks an issue. ================= */
  (() => {
    const pv = document.getElementById("pv"); if (!pv) return;
    const view = pv.querySelector(".pv-view"), cv = pv.querySelector(".pv-canvas"), hls = [...pv.querySelectorAll(".pv-hl")];
    const its = [...pv.querySelectorAll(".pv-it")], now = pv.querySelector(".pv-now"), all = pv.querySelector(".pv-all");
    const R = 3496 / 1798, reg = hls.map(h => ["left", "top", "width", "height"].map(k => parseFloat(h.style[k]) / 100));
    const still = document.documentElement.hasAttribute("data-static") || matchMedia("(prefers-reduced-motion: reduce)").matches;
    let k = -1, manual = false, vis = false, wait = 0;
    const paint = () => {
      const fw = view.clientWidth, fh = view.clientHeight, cw = fw, ch = fw * R; if (!fw) return;
      cv.style.width = cw + "px"; cv.style.height = ch + "px";
      let s, tx, ty;
      if (k < 0) { s = fh / ch; tx = (fw - cw * s) / 2; ty = 0; }
      else {
        const [l, t, w, h] = reg[k];
        s = Math.max(fh / ch, Math.min(1.6, Math.min(fw / (w * cw), fh / (h * ch)) * .9));
        tx = fw / 2 - (l + w / 2) * cw * s; ty = fh / 2 - (t + h / 2) * ch * s;
        tx = cw * s <= fw ? (fw - cw * s) / 2 : Math.min(0, Math.max(fw - cw * s, tx));
        ty = Math.min(0, Math.max(fh - ch * s, ty));
      }
      cv.style.transform = `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${s.toFixed(4)})`;
      cv.style.setProperty("--s", s.toFixed(4));
    };
    const set = i => {
      k = i;
      pv.classList.toggle("focused", k >= 0);
      its.forEach((b, j) => { b.classList.toggle("on", j === k); b.setAttribute("aria-pressed", j === k); });
      hls.forEach((h, j) => h.classList.toggle("on", j === k));
      all.setAttribute("aria-pressed", k < 0);
      now.textContent = k < 0 ? "The whole page · 4 issues" : `Issue ${k + 1} of 4 · ${its[k].querySelector("b").textContent}`;
      paint();
    };
    const auto = on => pv.classList.toggle("auto", on && !manual && !still);
    const take = i => { manual = true; clearTimeout(wait); auto(false); set(i); };
    /* hover previews an issue; a click pins it, so it stays when the pointer leaves. Touch uses the click alone. */
    let pinned = -1, hoverT = 0;
    const preview = j => { clearTimeout(hoverT); hoverT = setTimeout(() => { if (!manual) { manual = true; clearTimeout(wait); auto(false); } if (k !== j) set(j); }, 70); };
    const release = () => { clearTimeout(hoverT); hoverT = setTimeout(() => { if (manual && k !== pinned) set(pinned); }, 160); };
    its.forEach((b, j) => {
      b.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") preview(j); });
      b.addEventListener("focus", () => { if (b.matches(":focus-visible")) preview(j); });
      b.addEventListener("click", () => { pinned = pinned === j ? -1 : j; take(pinned); });
    });
    hls.forEach((h, j) => {
      h.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") preview(j); });
      h.addEventListener("click", e => { e.stopPropagation(); pinned = j; take(j); });
    });
    pv.querySelector(".pv-list").addEventListener("pointerleave", e => { if (e.pointerType === "mouse") release(); });
    pv.querySelector(".pv-view").addEventListener("pointerleave", e => { if (e.pointerType === "mouse") release(); });
    all.addEventListener("click", () => { pinned = -1; take(-1); });
    view.addEventListener("click", e => { if (!e.target.closest(".pv-hl") && k >= 0) { pinned = -1; take(-1); } });
    its.forEach((b, j) => b.querySelector(".pv-t").addEventListener("animationend", () => { if (pv.classList.contains("auto") && k === j) set((j + 1) % its.length); }));
    pv.addEventListener("pointerenter", () => pv.classList.add("hold"));
    pv.addEventListener("pointerleave", () => pv.classList.remove("hold"));
    pv.addEventListener("keydown", e => {
      if (!["ArrowDown", "ArrowUp"].includes(e.key) || !e.target.closest(".pv-it")) return;
      e.preventDefault(); const j = (Math.max(0, k) + (e.key === "ArrowDown" ? 1 : its.length - 1)) % its.length; take(j); its[j].focus();
    });
    addEventListener("resize", paint);
    if (window.ResizeObserver) new ResizeObserver(paint).observe(view);
    set(-1);
    if (still || !("IntersectionObserver" in window)) return;
    new IntersectionObserver(es => es.forEach(e => {
      vis = e.isIntersecting; if (manual) return; auto(vis);
      if (vis && k < 0) wait = setTimeout(() => { if (vis && !manual) set(0); }, 1100);
    }), { threshold: .45 }).observe(view);
  })();
