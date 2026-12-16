  /* ================= v102 (as kept in v103) · the sign-off wordmark and the film's room =================
     v103 retires v102's dash fields, the scroll-scaled hero stage and the lifted letters (no perpetual or
     decorative motion). What stays: the wordmark is fitted to its column, and the film sits on the page's stage tone. */
  (function () {
    const mark = $(".p-mark");
    if (mark) {
      const fit = () => { mark.style.removeProperty("--g-fs"); const w = mark.clientWidth, sw = mark.scrollWidth, fs = parseFloat(getComputedStyle(mark).fontSize);
        if (w && sw) mark.style.setProperty("--g-fs", Math.min(240, fs * w / sw * .995).toFixed(1) + "px"); };
      fit(); (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
      if ("ResizeObserver" in window) { let q = 0; new ResizeObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(fit); }).observe(mark.parentElement); }
    }

    /* the flow film is its own page with a cream room; on this page it sits on the stage tone */
    const film = $('iframe[src*="portal-film"]');
    if (film) { const tone = getComputedStyle(document.documentElement).getPropertyValue("--cs-stage").trim() || "#F2F1EC";
      const tint = () => { try { const d = film.contentDocument; if (d && d.documentElement) { d.documentElement.style.setProperty("--cream", tone); d.body && (d.body.style.background = tone); } } catch (e) {} };
      film.addEventListener("load", tint); tint(); }
  })();
