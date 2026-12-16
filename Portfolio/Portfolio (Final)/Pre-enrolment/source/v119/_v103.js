  /* ================= v103 · the rail's part marker slides to the part being read =================
     _tail.js already marks the current part with .on; this only adds one marker that travels between them.
     It follows layout changes, and with reduced motion the move is instant (no transition in the CSS path). */
  (function () {
    $$(".x-rix").forEach(list => {
      const ind = document.createElement("i"); ind.className = "cs-ind"; ind.setAttribute("aria-hidden", "true");
      list.append(ind); list.classList.add("has-ind");
      if (!calm) ind.style.transition = "none";
      const place = () => { const a = $("a.on", list); if (!a) { ind.style.height = "0px"; return; }
        const r = a.getBoundingClientRect(), b = list.getBoundingClientRect();
        ind.style.translate = `0 ${(r.top - b.top + 6).toFixed(1)}px`; ind.style.height = Math.max(0, r.height - 12).toFixed(1) + "px"; };
      new MutationObserver(place).observe(list, { subtree: true, attributes: true, attributeFilter: ["class"] });
      if ("ResizeObserver" in window) new ResizeObserver(place).observe(list);
      place();
    });
  })();
