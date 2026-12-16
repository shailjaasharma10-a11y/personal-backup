
  /* ================= v118 · From rules to design decisions: tab changes move in the direction of travel, and the
     decision's parts arrive in sequence (label, headline, the three reasons, then the visual) ================= */
  (() => {
    const box = document.getElementById("decs"); if (!box) return;
    const panels = [...box.querySelectorAll(":scope > .ed-tabs-p > [role=tabpanel]")];
    let prev = panels.findIndex(p => !p.hidden);
    box.addEventListener("tab", e => {
      const i = panels.findIndex(p => p.id === e.detail); if (i < 0) return;
      const dir = prev < 0 || i === prev ? 1 : (i > prev || (prev === panels.length - 1 && i === 0) ? 1 : -1);
      prev = i;
      const p = panels[i]; p.style.setProperty("--dir", dir);
      p.classList.remove("v18-in"); void p.offsetWidth; p.classList.add("v18-in");
    });
    /* the interaction / before-and-after switch: the outgoing view fades, the incoming one settles in */
    document.querySelectorAll(".ed-dec2-v").forEach(v => {
      new MutationObserver(() => { v.classList.remove("v18-sw"); void v.offsetWidth; v.classList.add("v18-sw"); }).observe(v, { attributes: true, attributeFilter: ["data-view"] });
    });
  })();
