(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const motion = document.documentElement.classList.contains("motion");
  /* figures count up once on arrival; the final value is already in the page */
  const count = el => { const txt = el.textContent.trim(), m = txt.match(/^([\d,.]+)(.*)$/); if (!m) return; const end = parseFloat(m[1].replace(/,/g, "")), dec = (m[1].split(".")[1] || "").length, suf = m[2], t0 = performance.now(), D = 1200;
    const fmt = v => v.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    const tick = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 4); el.textContent = k < 1 ? fmt(end * e) : txt; if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };

  /* reveal: siblings arrive a beat apart, once */
  if (motion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const el = e.target; el.classList.add("in"); io.unobserve(el); $$(".reach-n, .co-big, .strip b", el).forEach(count); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".rv").forEach(el => { const sib = [...el.parentElement.children].filter(c => c.classList.contains("rv")); el.style.setProperty("--d", Math.min(sib.indexOf(el), 4) * 80 + "ms"); io.observe(el); });
  } else $$(".rv").forEach(el => el.classList.add("in"));

  /* bar: current section name, reading progress, contents menu */
  const secs = $$("main section[data-name]"), now = $(".bar-now"), prog = $(".bar-prog i"), btn = $(".bar-menu"), menu = $("#menu"), links = $$("a", menu);
  let cur = "";
  const onScroll = () => {
    const y = innerHeight * .35; let s = secs[0]; secs.forEach(x => { if (x.getBoundingClientRect().top < y) s = x; });
    if (s.id !== cur) { cur = s.id; now.textContent = s.dataset.name; links.forEach(a => a.getAttribute("href") === "#" + cur ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current")); }
    const h = document.documentElement.scrollHeight - innerHeight; prog.style.setProperty("--p", h > 0 ? Math.min(1, scrollY / h) : 0);
  };
  let q = 0; addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(() => { q = 0; onScroll(); }); }, { passive: true }); onScroll();
  const setMenu = open => { menu.hidden = !open; btn.setAttribute("aria-expanded", String(open)); if (open) ($("a[aria-current]", menu) || links[0]).focus(); };
  btn.addEventListener("click", () => setMenu(menu.hidden));
  menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); btn.focus(); } });
  document.addEventListener("pointerdown", e => { if (!menu.hidden && !e.target.closest(".menu, .bar-menu")) setMenu(false); });

  /* original portal: an issue scrolls the frame to its area and dims the rest */
  const portal = $(".portal"), fr = $(".portal-fr"), hl = $(".portal-hl"), iss = $$(".issues button");
  const focus = b => { iss.forEach(x => x.setAttribute("aria-pressed", String(x === b))); if (!b) { portal.classList.remove("focus"); return; }
    const [x, y, w, h] = b.dataset.reg.split(",").map(Number); Object.assign(hl.style, { left: x + "%", top: y + "%", width: w + "%", height: h + "%" }); portal.classList.add("focus");
    const H = $(".portal-img", fr).offsetHeight, top = H * y / 100, hh = H * h / 100; fr.scrollTo({ top: Math.max(0, top + hh / 2 - fr.clientHeight / 2), behavior: motion ? "smooth" : "auto" }); };
  iss.forEach(b => b.addEventListener("click", () => focus(b.getAttribute("aria-pressed") === "true" ? null : b)));
  $$(".pin", fr).forEach((p, k) => p.addEventListener("click", () => focus(iss[k])));
  $(".portal-all").addEventListener("click", () => { focus(null); fr.scrollTo({ top: 0, behavior: motion ? "smooth" : "auto" }); });

  /* decisions: tabs (arrow keys move between them), original / redesign switch in each panel */
  const tabs = $$("#decisions [role=tab]"), panels = tabs.map(t => document.getElementById(t.getAttribute("aria-controls")));
  const pick = (i, foc) => { tabs.forEach((t, k) => { const on = k === i; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; panels[k].hidden = !on; });
    panels[i].classList.remove("swap"); void panels[i].offsetWidth; panels[i].classList.add("swap"); if (foc) tabs[i].focus(); const tl = tabs[i].parentElement; tl.scrollTo({ left: tabs[i].offsetLeft - 16, behavior: motion ? "smooth" : "auto" }); };
  tabs.forEach((t, i) => { t.addEventListener("click", () => pick(i)); t.addEventListener("keydown", e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + tabs.length) % tabs.length, true); } }); });
  $$(".find-to").forEach(a => a.addEventListener("click", () => pick(+a.dataset.d)));
  $$(".ab").forEach(ab => { const bs = $$(".ab-sw button", ab), fr = $(".ab-fr", ab); let t = 0;
    const set = i => { if (ab.classList.contains("b") === (i === 1)) return; ab.classList.toggle("b", i === 1); bs.forEach((x, k) => x.setAttribute("aria-pressed", String(k === i))); ab.classList.add("wipe"); clearTimeout(t); t = setTimeout(() => ab.classList.remove("wipe"), 700); };
    bs.forEach((b, i) => b.addEventListener("click", () => set(i))); });

  /* rules row: arrows step one card */
  const row = $(".rules-row");
  $$(".rules-ar .rnd").forEach(b => b.addEventListener("click", () => { const c = $(".rule", row); row.scrollBy({ left: +b.dataset.dir * (c.offsetWidth + 24), behavior: motion ? "smooth" : "auto" }); }));

  /* every screen: stages, prev / next, keyboard arrows on the frame */
  const HS = [["Sign-in", [[118, "Email or phone", "Sign in with a one-time code: enter your work email or phone."], [119, "Enter the code", "The six-digit code goes to the masked phone and email."]]],
    ["Confirm details", [[104, "Confirm details", "Details from HR, the policy dates and the parents’ lock-in, confirmed before any cover."]]],
    ["Base policy", [[96, "Cover, top-up and dependants", "Cover and premium beside the top-up slider, then the family, counted against the limit."], [125, "Choose how to pay", "The premium in 3, 6, 9 or 12 months, with the total alongside."]]],
    ["Optional policies", [[98, "Optional policies", "Parental, parent-in-law and sibling policies, each listing whom it covers."], [97, "Parental policy added", "The parental policy turned on, with one shared sum insured for the parents."]]],
    ["Flex benefits", [[99, "Standalone flex", "Critical illness cover added for a chosen member."]]],
    ["Review", [[127, "Sum insured details", "Every member, policy, cover and premium, before submitting."]]]];
  const SQ = HS.flatMap((g, st) => g[1].map((x, k) => ({ n: x[0], t: x[1], d: x[2], st, k, m: g[1].length })));
  const st = $(".stages"), vImg = $("#vImg"), vfr = $(".viewer-fr"), vN = $(".viewer-n"), vT = $("#vT"), vD = $("#vD"), vO = $("#vO"), [vPrev, vNext] = $$(".viewer-ar .rnd");
  st.innerHTML = HS.map((g, i) => `<button type="button" aria-pressed="${!i}"><span>${String(i + 1).padStart(2, "0")}</span>${g[0]}</button>`).join("");
  const sb = $$("button", st); let vi = 0;
  const show = i => { const dir = i >= vi ? 1 : -1; vfr.style.setProperty("--dir", dir); vi = Math.max(0, Math.min(SQ.length - 1, i)); const s = SQ[vi];
    const set = () => { vImg.src = `img/sc-${s.n}.jpg`; vImg.alt = `Design file screen: ${s.t}`; vfr.scrollTop = 0; vImg.classList.remove("fade"); };
    if (motion) { vImg.classList.add("fade"); setTimeout(set, 180); } else set();
    vN.textContent = `Stage ${s.st + 1} of ${HS.length} · ${HS[s.st][0]}${s.m > 1 ? ` · screen ${s.k + 1} of ${s.m}` : ""}`; vT.textContent = s.t; vD.textContent = s.d; vO.href = `img/sc-${s.n}.jpg`;
    sb.forEach((b, k) => b.setAttribute("aria-pressed", String(k === s.st))); vPrev.disabled = vi === 0; vNext.disabled = vi === SQ.length - 1;
    st.scrollTo({ left: sb[s.st].offsetLeft - 16, behavior: motion ? "smooth" : "auto" }); };
  sb.forEach((b, k) => b.addEventListener("click", () => show(SQ.findIndex(s => s.st === k))));
  vPrev.addEventListener("click", () => show(vi - 1)); vNext.addEventListener("click", () => show(vi + 1));
  vfr.addEventListener("keydown", e => { if (e.key === "ArrowRight") show(vi + 1); if (e.key === "ArrowLeft") show(vi - 1); });
  SQ.forEach(s => { const im = new Image(); im.src = `img/sc-${s.n}.jpg`; });
  show(0);

  /* lightbox for evidence and comparisons */
  const lb = $(".lb"), lbImg = document.createElement("img");
  const open = (src, alt) => { if (!lbImg.isConnected) lb.appendChild(lbImg); lbImg.src = src; lbImg.alt = alt || ""; lb.showModal(); };
  $$(".zoom").forEach(z => z.addEventListener("click", () => open(z.dataset.zoom, $("img", z).alt)));
  $$(".ab-fr").forEach(f => f.addEventListener("click", () => { const ab = f.closest(".ab"), im = $$("img", f)[ab.classList.contains("b") ? 1 : 0]; open(im.src, im.alt); }));
  $(".lb-x").addEventListener("click", () => lb.close());
  lb.addEventListener("click", e => { if (e.target === lb) lb.close(); });
})();
