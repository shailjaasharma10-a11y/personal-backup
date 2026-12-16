  /* ================= v89 · after Viewfolio: one accent phrase per headline, the reach before the two datasets ================= */
  (function () {
    /* each chapter headline carries one emphasised phrase in the accent italic: the clause after its comma, or its
       closing two words. Typography only, so it applies with or without motion */
    $$(".x-h2").forEach(h => { if (h.childElementCount) return; const t = h.textContent.trim(), c = t.indexOf(", ");
      let a, b; if (c > 0) { a = t.slice(0, c + 1) + " "; b = t.slice(c + 2); } else { const w = t.split(" "); if (w.length < 2) { a = ""; b = t; } else { b = w.slice(-2).join(" "); a = w.slice(0, -2).join(" ") + " "; } }
      h.innerHTML = `${esc(a)}<em class="vf-em">${esc(b)}</em>`; });
    /* the numbers: the 72-company reach stated first, apart from the two client datasets */
    const ng = $("#numbers .x-num-g");
    if (ng) ng.insertAdjacentHTML("beforebegin", `<div class="vf-reach"><p class="vf-72">72</p><div><p class="x-eye">Overall product reach</p><p>client companies on the portal. The metrics below are from two individual client implementations, each read on its own.</p></div></div>`);
  })();
