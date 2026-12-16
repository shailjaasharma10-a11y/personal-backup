  /* ================= v80 · design-file annotations, information design, tactile details =================
     Handoff UX: screenshots become selected frames with a label; rates are drawn as measured lines; a 30-second
     version opens the evidence. Tabfolio Pro: one sliding indicator for every tab bar, numbered markers, the
     findings-to-decisions map. Refi: two notes pinned to the original portal; a Jump to menu on phones.
     TrueFolio: meta rows, pull quotes. No new claims: every label below already appears on the page. */
  (function () {
    const seen = (el, fn, m = "-12%") => calm ? once(el, fn, { rootMargin: `0px 0px ${m} 0px` }) : fn();

    /* 1. selected frames: outline, corner handles and a label, the way a frame reads in the design file */
    const frame = (plate, label) => { if (!plate || plate.classList.contains("fr-sel")) return; plate.classList.add("fr-sel");
      plate.insertAdjacentHTML("beforeend", `<span class="fr-ol" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="fr-lb" aria-hidden="true"><svg viewBox="0 0 12 12"><path d="M3.5 0v12M8.5 0v12M0 3.5h12M0 8.5h12"/></svg>${esc(label)}</span>`);
      seen(plate, () => plate.classList.add("fr-on")); };
    frame($(".ed-annot .mk-plate"), "Original portal — audit");
    $$("#finds .ed-find").forEach((f, i) => frame($(".mk-plate", f), `Original portal — F${i + 1}`));
    $$(".x-pf-p").forEach((p, i) => frame($(".mk-plate", p), ["", "Original portal", "Redesign — Dependants", "Final design — Dependants"][i] || "Design"));
    $$(".x-rf-p").forEach((p, i) => frame($(".mk-plate", p), `Final design — ${JSTEPS[RULES[i].w]}`));
    $$(".x-cmp > .mk-win").forEach(w => frame(w, "Original ↔ Redesign"));
    frame($("#experience .film-box")?.closest(".mk-plate"), "Prototype — sign-in to review");
    /* a frame inside a tab that opens is selected with it */
    $$("#finds, #decs").forEach(b => b.addEventListener("tab", e => { const p = document.getElementById(e.detail); if (p) $$(".fr-sel", p).forEach(f => f.classList.add("fr-on")); }));

    /* 2. numbered markers: the portal's pins and the findings list read 01–04 */
    $$(".x-fp-ov .pin, .x-issues .pin").forEach(p => { p.textContent = pad(+p.textContent); });

    /* 3. two notes pinned to the original portal, in the page's own words; they straighten and lift under the pointer */
    const ann = $(".ed-annot");
    if (ann) ann.insertAdjacentHTML("beforeend", [["n1", "02 · Cost apart from cover", "Each premium sat in its own table; the total appeared once, at the end."],
      ["n2", "03 · The same family, twice", "Parents entered under the parental plan had to be entered again under its top-up."]]
      .map(n => `<p class="pn ${n[0]}" aria-hidden="true"><small>${n[1]}</small>${n[2]}</p>`).join(""));

    /* 4. evidence → decision: each problem thread ends in its finding and the decision it led to */
    $$(".x-p3 li a").forEach(a => { const em = $("em", a), f = +a.getAttribute("href").slice(2); if (!em || !F[f - 1]) return;
      em.classList.add("cn"); em.innerHTML = `<span class="vh">Finding F${f}, which led to decision D${F[f - 1].d}</span><b aria-hidden="true">F${f}</b><i aria-hidden="true"></i><b aria-hidden="true">D${F[f - 1].d}</b>`; });
    /* the decision tabs become a small map: finding above, decision below, joined by a line */
    $$("#decs [role=tab] > span").forEach(s => { const [f, d] = s.textContent.split(" → "); if (!d) return;
      s.classList.add("cm"); s.innerHTML = `<span class="vh">${esc(f)} led to ${esc(d)}: </span><b aria-hidden="true">${esc(f)}</b><i aria-hidden="true"></i><b aria-hidden="true">${esc(d)}</b>`; });

    /* 5. one sliding indicator for every tab bar and the section nav */
    const slide = (list, sel, kind) => { if (!list) return; const si = document.createElement("span"); si.className = "si si-" + kind; si.setAttribute("aria-hidden", "true");
      list.classList.add("has-si"); list.appendChild(si);
      const place = () => { const a = list.querySelector(sel); if (!a || !a.offsetWidth) { si.style.opacity = 0; return; }
        const r = a.getBoundingClientRect(), o = list.getBoundingClientRect();
        si.style.opacity = 1; si.style.width = r.width + "px"; si.style.height = r.height + "px"; si.style.transform = `translate(${r.left - o.left - list.clientLeft}px, ${r.top - o.top - list.clientTop}px)`; };
      new MutationObserver(place).observe(list, { subtree: true, attributes: true, attributeFilter: ["aria-selected", "aria-current"] });
      addEventListener("resize", place); (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(place);
      if ("ResizeObserver" in window) new ResizeObserver(place).observe(list); place(); };
    slide($("#links"), "a[aria-current]", "nav");
    $$(".ed-tabs-l").forEach(l => slide(l, "[aria-selected=true]", "tab"));

    /* 6. the design requirements as one system: base policy → top-up → flex, each changing the premium, then review.
       Built only from the PRD requirements listed under it; hovering either highlights the other */
    const req = $("#how .x-req");
    if (req) {
      req.insertAdjacentHTML("beforebegin", `<figure class="el-d" aria-label="How the requirements connect: a base policy offers covered relations up to self plus 3, 5 or 7; a top-up covers the same members; flex is tied to choosing a top-up; each changes the premium, whose total stays visible; then the choices are reviewed and confirmed.">
        <div class="el-row">
          <div class="el-n" data-q="0"><small>Base policy</small><b>Covered relations only</b><span>up to self plus 3, 5 or 7</span></div>
          <div class="el-e"><i></i><em>same members</em></div>
          <div class="el-n" data-q="1"><small>Top-up</small><b>Covers the base policy’s members</b><span>can’t be added or removed there</span></div>
          <div class="el-e"><i></i><em>unlocks</em></div>
          <div class="el-n" data-q="2"><small>Flex</small><b>Tied to choosing a top-up</b><span>integrated flex</span></div>
        </div>
        <div class="el-drops" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="el-n el-p" data-q="3"><small>Premium · every step</small><b>A top-up, policy or flex changes it; the total stays visible</b></div>
        <div class="el-v" aria-hidden="true"><i></i></div>
        <div class="el-n el-r" data-q="4"><small>Review and submit</small><b>Reviewed before final submission, then confirmed</b></div>
        <figcaption>The five requirements below, as one system</figcaption></figure>`);
      const d = req.previousElementSibling, nodes = $$(".el-n", d), rows = $$(":scope > li", req);
      const hot = i => { nodes.forEach(n => n.classList.toggle("hot", +n.dataset.q === i)); rows.forEach((r, k) => r.classList.toggle("hot", k === i)); d.classList.toggle("focus", i !== null); };
      [...nodes, ...rows].forEach(el => { const i = el.dataset.q != null ? +el.dataset.q : rows.indexOf(el);
        el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hot(i); }); el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hot(null); }); });
      seen(d, () => d.classList.add("in"), "-15%");
    }

    /* 7. the 30-second version: role, team, client and scope over the reach and the two client rates, each rate
       drawn to scale as a measured line */
    const hsSec = $(".x-hs"), hsG = $(".x-hs-g"), meta = $(".x-hero .x-meta");
    if (hsSec && hsG) { const box = document.createElement("div"); box.className = "wrap x30"; hsSec.insertBefore(box, hsG); hsG.classList.remove("wrap");
      box.insertAdjacentHTML("afterbegin", `<p class="x30-h"><span>The 30-second version</span></p>`); if (meta) box.appendChild(meta); box.appendChild(hsG);
      $$(".x-hs-c", hsG).forEach(c => { const v = $(".x-hs-big .x-hs-v", c); if (!v) return;
        $(".x-hs-big", c).insertAdjacentHTML("afterend", `<div class="ml" style="--f:${+v.dataset.hs}%" aria-hidden="true"><i></i><b></b><span>0</span><span>100%</span></div>`); }); }

    /* 8. phones: a Jump to menu for the parts of the section being read (the side index is hidden there) */
    const jt = document.createElement("div"); jt.className = "jt";
    jt.innerHTML = `<button type="button" class="jt-b" aria-expanded="false" aria-controls="jt-l">Jump to<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5"/></svg></button><nav class="jt-l" id="jt-l" aria-label="Parts of this section" hidden></nav>`;
    document.body.appendChild(jt);
    const jb = $(".jt-b", jt), jl = $(".jt-l", jt);
    const curRail = () => { const y = innerHeight * .4; return $$(".x-railgrid").find(g => { const r = g.closest("section").getBoundingClientRect(); return r.top < y && r.bottom > y; }); };
    const close = () => { jl.hidden = true; jb.setAttribute("aria-expanded", "false"); jt.classList.remove("open"); };
    jb.addEventListener("click", () => { if (!jl.hidden) { close(); return; } const g = curRail(); if (!g) return; const r = $(".x-rail", g);
      jl.innerHTML = `<p>${esc($(".x-rn", r)?.textContent.trim() || "")} · ${esc($(".x-rname", r)?.textContent || "")}</p>` + $$(".x-rix a", r).map(a => `<a href="${a.getAttribute("href")}">${a.innerHTML}</a>`).join("");
      jl.hidden = false; jb.setAttribute("aria-expanded", "true"); jt.classList.add("open"); $("a", jl)?.focus({ preventScroll: true }); });
    jl.addEventListener("click", e => { const a = e.target.closest("a"); if (!a) return; e.preventDefault(); const t = $(a.getAttribute("href")); close();
      if (t) { const y = t.getBoundingClientRect().top + scrollY - 76; window.__lenis ? window.__lenis.scrollTo(y, { duration: reduce ? 0 : .8 }) : scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" }); } jb.focus({ preventScroll: true }); });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && !jl.hidden) { close(); jb.focus(); } });
    document.addEventListener("click", e => { if (!jl.hidden && !jt.contains(e.target)) close(); });
    let jq = 0; addEventListener("scroll", () => { if (jq) return; jq = requestAnimationFrame(() => { jq = 0; const on = !!curRail(); jt.classList.toggle("show", on); if (!on) close(); }); }, { passive: true });
  })();
