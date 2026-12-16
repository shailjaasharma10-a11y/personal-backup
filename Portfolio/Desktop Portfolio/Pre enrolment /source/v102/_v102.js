  /* ================= v102 · after Google Antigravity: dash fields, the hero stage settling in, a lifted sign-off =================
     Decoration only: every canvas is aria-hidden and pointer-transparent, and with reduced motion each field is
     drawn once and holds still. */
  (function () {
    /* a field of short radial dashes on rings around a centre; it turns slowly and parts around the pointer */
    const field = (host, o) => {
      if (!host) return;
      const c = document.createElement("canvas"); c.className = "g-field"; c.setAttribute("aria-hidden", "true"); host.prepend(c);
      const ctx = c.getContext("2d"); if (!ctx) return;
      let W = 0, H = 0, cx = 0, cy = 0, R = 1, parts = [], mx = -1e4, my = -1e4, raf = 0, live = false;
      const seed = () => {
        parts = []; const n = Math.min(900, Math.round(W * H / o.area));
        for (let i = 0; i < n; i++) {
          const r = R * (o.r0 + (1 - o.r0) * Math.sqrt(Math.random()));
          parts.push({ r, a: Math.random() * Math.PI * 2, s: .6 + Math.random() * .8, c: o.cols[i % o.cols.length], al: .3 + Math.random() * .6, l: 2 + Math.random() * 3.2, ox: 0, oy: 0 });
        }
      };
      const size = () => {
        const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
        if (!r.width || !r.height) return;
        W = r.width; H = r.height; c.width = Math.round(W * d); c.height = Math.round(H * d); ctx.setTransform(d, 0, 0, d, 0, 0);
        cx = W * o.cx; cy = H * o.cy; R = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * o.reach;
        seed(); draw(0);
      };
      const draw = t => {
        ctx.clearRect(0, 0, W, H); ctx.lineCap = "round"; ctx.lineWidth = o.w;
        for (const p of parts) {
          const a = p.a + t * .000035 * p.s * (o.dir || 1) * (R / (p.r + R * .2));
          const ca = Math.cos(a), sa = Math.sin(a);
          let x = cx + ca * p.r, y = cy + sa * p.r * o.sq;
          const dx = x - mx, dy = y - my, dd = Math.hypot(dx, dy);
          const push = dd < 140 ? (1 - dd / 140) * 22 : 0;
          p.ox += ((push ? dx / dd * push : 0) - p.ox) * .08; p.oy += ((push ? dy / dd * push : 0) - p.oy) * .08;
          x += p.ox; y += p.oy;
          const k = (p.r / R - o.r0) / .18, fade = k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
          if (fade <= 0) continue;
          ctx.globalAlpha = p.al * fade; ctx.strokeStyle = p.c;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + ca * p.l, y + sa * p.l * o.sq); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      };
      const loop = t => { draw(t); raf = live ? requestAnimationFrame(loop) : 0; };
      size();
      if ("ResizeObserver" in window) { let q = 0; new ResizeObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(size); }).observe(c); }
      if (!calm) return;
      if (matchMedia("(pointer: fine)").matches) {
        host.addEventListener("pointermove", e => { const r = c.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
        host.addEventListener("pointerleave", () => { mx = my = -1e4; });
      }
      new IntersectionObserver(es => es.forEach(e => { live = e.isIntersecting; if (live && !raf) raf = requestAnimationFrame(loop); })).observe(c);
    };

    const light = ["#457628", "#153D3D", "#ADD396", "#6E9F4E"], dark = ["#ADD396", "#6E9F4E", "#FFFFFF", "#ADD396"];
    field($(".x-hero"), { cols: light, cx: .5, cy: .24, r0: .2, reach: .82, sq: .78, area: 2100, w: 1.6 });
    field($(".x-hero-v"), { cols: dark, cx: .5, cy: 1.08, r0: .08, reach: .9, sq: .62, area: 1500, w: 1.4, dir: -1 });
    field($(".x-hmw2"), { cols: dark, cx: .5, cy: 1.15, r0: .12, reach: .95, sq: .55, area: 1700, w: 1.4 });

    /* the hero stage starts a little inset and settles to full width as the page begins to scroll */
    const stage = $(".x-hero-v");
    if (stage && calm) {
      let q = 0;
      const set = () => { q = 0; const k = Math.min(1, Math.max(0, scrollY / (innerHeight * .55))); stage.style.setProperty("--g-hs", (.93 + .07 * (1 - Math.pow(1 - k, 3))).toFixed(4)); };
      set(); addEventListener("scroll", () => { if (scrollY < innerHeight * 1.2 && !q) q = requestAnimationFrame(set); }, { passive: true });
    }

    /* the sign-off: the wordmark's last letters float up as it arrives (Antigravity's lifted "ty") */
    const mark = $(".p-mark");
    if (mark) {
      const word = mark.textContent, n = word.length;
      mark.innerHTML = [...word].map((ch, i) => i >= n - 2 ? `<span class="g-up" style="--g-u:${i === n - 1 ? .26 : .14}">${ch}</span>` : `<span>${ch}</span>`).join("");
      /* fit the word to the column it signs off */
      const fit = () => { mark.style.removeProperty("--g-fs"); const w = mark.clientWidth, sw = mark.scrollWidth, fs = parseFloat(getComputedStyle(mark).fontSize);
        if (w && sw) mark.style.setProperty("--g-fs", Math.min(240, fs * w / sw * .995).toFixed(1) + "px"); };
      fit(); (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
      if ("ResizeObserver" in window) { let q = 0; new ResizeObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(fit); }).observe(mark.parentElement); }
      if (calm) {
        let q = 0;
        const set = () => { q = 0; const r = mark.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * .6))); mark.style.setProperty("--g-k", k.toFixed(3)); };
        mark.style.setProperty("--g-k", 0); set();
        addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(set); }, { passive: true });
      }
    }

    /* the flow film is its own page with a cream room; on this page it sits on the neutral stage grey */
    const film = $('iframe[src*="portal-film"]');
    if (film) { const tint = () => { try { const d = film.contentDocument; if (d && d.documentElement) { d.documentElement.style.setProperty("--cream", "#F5F6F4"); d.body && (d.body.style.background = "#F5F6F4"); } } catch (e) {} };
      film.addEventListener("load", tint); tint(); }
  })();
