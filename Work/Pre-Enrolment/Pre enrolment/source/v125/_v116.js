
  /* ================= v116 · each decision: the reasoning on the left, one visual on the right with a switch
     between the interaction (the Stageshow demo) and the before/after compare ================= */
  (() => {
    document.querySelectorAll(".ed-dec2-v").forEach((v, n) => {
      const demo = v.querySelector(".pd-slot"), cmp = v.querySelector(".x-cmp, .ed-ba");
      if (!demo || !cmp || v.querySelector(".v16-sw")) return;
      const sw = document.createElement("div");
      sw.className = "v16-sw"; sw.setAttribute("role", "group"); sw.setAttribute("aria-label", "Show");
      sw.innerHTML = `<button type="button" aria-pressed="true" data-v="demo">The interaction</button><button type="button" aria-pressed="false" data-v="cmp">Before and after</button><i aria-hidden="true"></i>`;
      v.prepend(sw);
      const set = which => {
        v.dataset.view = which;
        sw.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === which));
        if (which === "cmp") dispatchEvent(new Event("resize"));
      };
      sw.addEventListener("click", e => { const b = e.target.closest("button"); if (b) set(b.dataset.v); });
      set("demo");
    });
  })();
