  /* ================= v72 · the policy schedule =================
     The case study is set as the document it fixed: sections carry a hanging numeral, each block is a numbered
     clause, screenshots are exhibits, shipped decisions are endorsed with a stamp, results are a schedule with
     exclusions. Motion only when the reader allows it (calm); otherwise everything is simply there. */
  (function () {
    const E = MT.ease;
    const enter = (el, fn, m = "-10%") => once(el, fn, { rootMargin: `0px 0px ${m} 0px` });

    /* 1. sections: the side rail retires; its number hangs beside the headline (the ruler takes over navigation) */
    const SECS = [["overview", "1", "Overview", []]];
    $$(".x-railgrid").forEach(wrap => {
      const rail = $(".x-rail", wrap), head = $(".x-head", wrap), sec = wrap.closest("section"); if (!rail || !head || !sec) return;
      const n = String(parseInt($(".x-rn", rail)?.textContent || "0", 10)), k = $(".x-rname", rail)?.textContent.trim() || "";
      const sn = document.createElement("span"); sn.className = "v-sn"; sn.setAttribute("aria-hidden", "true"); sn.innerHTML = `<span>${n}</span>`;
      head.prepend(sn); sec.classList.add("v-sec"); rail.remove();
      SECS.push([sec.id, n, k, $$(".x-bl", sec).map(b => { const c = b.cloneNode(true); $$(".cl, em", c).forEach(x => x.remove()); return [b.id, c.textContent.trim(), $(".cl", b)?.textContent || n]; })]);
    });

    /* 2. type: headlines rise line by line out of a mask; lines are measured once fonts settle */
    const split = el => {
      const walk = node => [...node.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(t)); return; }
            const w = document.createElement("span"), i = document.createElement("span"); w.className = "v-w"; i.textContent = t; w.appendChild(i); f.appendChild(w); });
          c.replaceWith(f);
        } else if (c.nodeType === 1 && !c.classList.contains("v-ev-i") && !c.classList.contains("v-w")) walk(c);
      });
      walk(el); el.classList.add("v-split");
    };
    const lines = el => { let top = null, l = -1; $$(".v-w", el).forEach(w => { const t = w.getBoundingClientRect().top; if (top === null || Math.abs(t - top) > 6) { top = t; l++; } w.style.setProperty("--l", l); }); };
    const TYPE = $$(".x-h2, .x-pbig, .x-hmw2 > p, .x-reflect");
    if (calm) {
      TYPE.forEach(el => { el.removeAttribute("data-r"); el.closest(".x-hmw2")?.removeAttribute("data-r"); split(el); enter(el, () => el.classList.add("v-go")); });
      $$(".v-sn").forEach(el => enter(el, () => el.classList.add("v-go")));
      const measure = () => TYPE.forEach(lines);
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(measure);
      let rt = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(measure, 200); });
    }

    /* 3. clauses: each clause's rule draws in from the margin as it arrives */
    $$(".x-bl").forEach(b => { if (!calm) { b.classList.add("v-in"); return; } enter(b, () => b.classList.add("v-in"), "-6%"); });

    /* 4. endorsements: every status stamp lands once, the moment its clause or decision is on screen */
    $$(".ed-st").forEach(s => { s.classList.add("v-stamp"); if (!calm) { s.classList.add("v-land"); return; } enter(s, () => setTimeout(() => s.classList.add("v-land"), 260), "-12%"); });

    /* 5. exhibits: audit screenshots are captioned as the evidence they are */
    const cap = (fig, label, rest) => { if (!fig) return; let fc = $(":scope > figcaption", fig); if (!fc) { fc = document.createElement("figcaption"); fig.appendChild(fc); fc.textContent = rest || ""; }
      const ex = document.createElement("span"); ex.className = "v-ex"; ex.textContent = label; fc.prepend(ex); };
    cap($("#why .ed-annot"), "Exhibit 2.1");
    $$("#finds [role=tabpanel]").forEach((p, i) => cap($(".ed-shot", p), `Exhibit F${i + 1}`, "Original portal, details blurred."));

    /* 6. screenshots open from a clipped frame; the clip comes off afterwards so shadows and zoom behave as before */
    $$(".mk-plate").forEach(p => {
      if (!calm || p.closest("#scr, .x-hero, .x-fv") || p.querySelector("iframe")) return;
      p.classList.add("v-clip");
      p.addEventListener("transitionend", e => { if (e.propertyName === "clip-path") p.classList.add("v-done"); });
      enter(p, () => { p.classList.add("v-in"); setTimeout(() => p.classList.add("v-done"), 1400); }, "-8%");
    });

    /* 7. the dark bands open from an inset, as the numbers band already does */
    const how = $("#how");
    if (calm && how && M.scroll) M.scroll(p => { const k = Math.min(1, Math.max(0, p)), e = 1 - Math.pow(1 - k, 3), side = (1 - e) * Math.min(48, innerWidth * .04), r = (1 - e) * 28;
      how.style.clipPath = `inset(0 ${side}px 0 ${side}px round ${r}px ${r}px 0 0)`; }, { target: how, offset: ["start end", "start 30%"] });

    /* 8. reading ruler: a tick per clause, a longer tick per section, a marker that travels with the scroll and
       reads the current section; hover or focus names a tick, any tick jumps there. Desktop only. */
    (function () {
      const nav = document.createElement("nav"); nav.className = "v-ruler"; nav.setAttribute("aria-label", "Reading progress");
      const items = [];
      SECS.forEach(([id, n, k, parts]) => { items.push({ id, maj: true, n, k: `${n} ${k}` }); parts.forEach(([pid, pk, cl]) => items.push({ id: pid, maj: false, n, k: `${cl} ${pk}` })); });
      nav.innerHTML = `<ol>${items.map(it => `<li class="v-t${it.maj ? " v-maj" : ""}"><a href="#${it.id}"><span>${esc(it.k)}</span></a></li>`).join("")}</ol><span class="v-mk" aria-hidden="true"></span><span class="v-lab" aria-hidden="true"></span>`;
      document.body.appendChild(nav);
      const lis = $$("li", nav), lab = $(".v-lab", nav), hero = $("#overview");
      let ys = [], max = 1, cur = -1;
      const tick = () => { const y = scrollY, p = Math.min(1, Math.max(0, y / max));
        nav.style.setProperty("--p", p.toFixed(4));
        let i = 0; ys.forEach((v, k) => { if (v <= y + 2) i = k; });
        if (i !== cur) { cur = i; lis.forEach((li, k) => li.classList.toggle("on", k === i)); lab.textContent = items[i].n; if (calm) M.animate(lab, { opacity: [0, 1], x: [-4, 0] }, { duration: MT.std, ease: E }); }
        nav.classList.toggle("v-show", !hero || y > hero.offsetHeight * .55);
        const under = document.elementFromPoint(40, innerHeight / 2); nav.classList.toggle("v-dk", !!(under && under.closest(".x-band, .x-hero, #numbers"))); };
      const place = () => { max = Math.max(1, document.scrollingElement.scrollHeight - innerHeight);
        ys = items.map(it => { const el = document.getElementById(it.id); return el ? el.getBoundingClientRect().top + scrollY - innerHeight * .3 : 0; });
        lis.forEach((li, i) => li.style.setProperty("--y", Math.min(1, Math.max(0, ys[i] / max)).toFixed(4))); tick(); };
      let q = 0; addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(() => { q = 0; tick(); }); }, { passive: true });
      addEventListener("resize", place); addEventListener("load", place);
      if ("ResizeObserver" in window) new ResizeObserver(() => { clearTimeout(nav.__t); nav.__t = setTimeout(place, 150); }).observe(document.body);
      place();
    })();

    /* 9. press feedback: a small, immediate squeeze that settles back; it animates the individual `scale`
       property, so it composes with whatever transform a control already uses */
    if (calm && Element.prototype.animate) $$(".x-pf-ar, .x-pf-s, .x-fl-play, .x-zbtn, .nav-tg, .ed-tabs-l [role=tab], .x-fl-ch button, .x-rn-s, .x-fp-x, .x-cmp-c, .ed-pins li, .x-gal-o, .v-ruler a").forEach(b => {
      let a = null;
      const down = () => { a && a.cancel(); a = b.animate({ scale: ["1", ".96"] }, { duration: 110, easing: "cubic-bezier(.2, 0, 0, 1)", fill: "forwards" }); };
      const up = () => { if (!a) return; a.cancel(); a = null; b.animate({ scale: [".96", "1"] }, { duration: 320, easing: "cubic-bezier(.16, 1, .3, 1)" }); };
      b.addEventListener("pointerdown", down); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, up));
      b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { down(); setTimeout(up, 110); } });
    });

    /* 10. finding → decision: when a tab changes, its parts arrive in reading order (evidence, then what it led to) */
    $$("#finds, #decs").forEach(box => { let seen = false; box.addEventListener("tab", e => { if (!seen) { seen = true; return; } if (!calm) return;
      const p = document.getElementById(e.detail); if (!p) return;
      M.animate($$(".ed-find > *, .x-fd > div, .ed-dec2 > *", p), { opacity: [0, 1], y: [8, 0] }, { delay: M.stagger(.06, { startDelay: .05 }), duration: .45, ease: E }); }); });

    /* 11. schedule of figures: its rules draw as the figures count */
    const hs = $(".x-hs"); if (hs) { hs.classList.add("v-hs"); if (!calm) hs.classList.add("v-on"); else once(hs, () => hs.classList.add("v-on"), { threshold: .3 }); }
  })();
