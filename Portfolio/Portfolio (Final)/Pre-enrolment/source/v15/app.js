
(function () {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MO = () => (!reduce && window.Motion) ? window.Motion : null;
  const small = () => matchMedia("(max-width: 900px)").matches;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const lac = n => n ? `${n / 100000} Lac` : "Nil";
  const L = n => `₹${(n / 100000).toFixed(n % 100000 ? 1 : 0)}L`;
  const SOFT = { type: "spring", stiffness: 170, damping: 26 }, SNAPPY = { type: "spring", stiffness: 420, damping: 38 }, TEXT = { duration: .8, ease: [.22, 1, .36, 1] };
  const ICON = { arrowL: '<path d="M19 12H5M11 6l-6 6 6 6"/>', arrowsH: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>', home: '<path d="M19 12H5M11 6l-6 6 6 6"/>' };
  const icon = (n, cls = "") => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n] || ""}</svg>`;
  const CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg>';
  const words = (s, cls = "w") => esc(s).split(" ").map(w => `<span class="${cls}">${w}</span>`).join(" ");

  /* 3D scenes arrive asynchronously; calls queue until they're ready */
  const SC = {}; const pending = [];
  const scene = (name, fn) => { if (SC[name]) fn(SC[name]); else pending.push([name, fn]); };
  function mountScenes() {
    const S = window.Scenes; if (!S) return;
    [["hero", "heroScene", "#heroCanvas"], ["family", "familyScene", "#famCanvas"], ["cover", "coverScene", "#coverCanvas"], ["floater", "floaterScene", "#poolCanvas"], ["coins", "coinScene", "#coinCanvas"]]
      .forEach(([k, f, sel]) => { const c = $(sel); if (c && !SC[k]) { try { SC[k] = S[f](c); } catch (e) { console.warn("3D scene skipped:", k, e); } } });
    pending.splice(0).forEach(([n, fn]) => SC[n] && fn(SC[n]));
  }
  if (window.Scenes) setTimeout(mountScenes); else addEventListener("scenes-ready", mountScenes);

  /* number transitions + gentle settle */
  function setNum(el, to, fmt, settle = false) {
    if (!el) return; const from = el._v ?? to; el._v = to; const m = MO();
    if (!m || from === to) { el.textContent = fmt(to); return; }
    el._a?.stop?.(); el._a = m.animate(from, to, { duration: .55, ease: [.22, 1, .36, 1], onUpdate: v => { el.textContent = fmt(v); } });
    clearTimeout(el._f); el._f = setTimeout(() => { if (el._v === to) el.textContent = fmt(to); }, 650);
    if (settle) m.animate(el, { y: [-4, 0] }, SNAPPY);
  }
  function grow(el, show, done) {
    const m = MO(); if (!m) { el.style.display = show ? "" : "none"; done && done(); return; }
    if (show) { el.style.display = ""; const h = el.scrollHeight; el.style.overflow = "hidden";
      m.animate(el, { height: [0, h], opacity: [0, 1], y: [8, 0] }, { duration: .36, ease: [.22, 1, .36, 1] }).then(() => { el.style.height = ""; el.style.overflow = ""; done && done(); }); }
    else { const h = el.offsetHeight; el.style.overflow = "hidden"; m.animate(el, { height: [h, 0], opacity: [1, 0] }, { duration: .28, ease: [.4, 0, .2, 1] }).then(() => done && done()); }
  }
  const toggleHTML = (id, label, checked = false, disabled = false) => `<span class="p-toggle"><input type="checkbox" role="switch" id="${id}" aria-label="${esc(label)}"${checked ? " checked" : ""}${disabled ? " disabled" : ""}><span class="tr"></span><span class="th"></span></span>`;
  const fill = r => r.style.setProperty("--fill", ((r.value - r.min) / (r.max - r.min) * 100) + "%");
  let tt; function toast(msg) { let el = $("#toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); } el.textContent = msg; el.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => el.classList.remove("show"), 3200); }

  /* product data: only values visible in the shipped screens (img/real-*.png).
     Base ₹5,00,000 at ₹0 · top-up stops Nil/2/3/4/5 Lac, rate shown only for 3 Lac (₹4,500) ·
     integrated flex ₹2,613 / ₹6,104 · parental ₹5,00,000 at ₹0 · "Members: 2 of 3". Unknown rates stay unknown. */
  const TOP = [0, 200000, 300000, 400000, 500000], TOP_P = [0, null, 4500, null, null], SI = [500000], PAR_P = 0, PAR_SI = 500000;
  const FLEX = [{ k: "room", name: "Double the Room Rent Limit", p: 2613 }, { k: "hospi", name: "Hospi-Cash: fixed per day allowance beyond 3 days of hospital stay", p: 2613 },
    { k: "care", name: "Family Care: plan to cater to specific needs of Women & Child", p: 2613 }, { k: "child", name: "Additional Child Cover: option to cover 3rd and 4th child", p: 6104 }];
  const LIMIT = 3, NAMES = { Spouse: "Rohan Mehta", "Child 1": "Myra Mehta", "Child 2": "Kabir Mehta", Father: "Suresh Rao", Mother: "Lata Rao", "Father In Law": "Anil Mehta", "Mother In Law": "Usha Mehta" };
  const ELIG = ["Spouse", "Child 1", "Child 2", "Father", "Mother", "Father In Law", "Mother In Law"];
  const known = v => v !== null && v !== undefined;
  const inrU = v => known(v) ? inr(v) : "Rate not shown";

  /* ================= PORTAL ENGINE ================= */
  const ALLVIEWS = { details: { card: "Check details", sub: "Pre-filled from HR" }, base: { card: "Base policy", sub: "Sum insured and top-up" }, family: { card: "Dependants", sub: "Members on the policy" },
    extra: { card: "Optional & flex", sub: "Parental policy, flex" }, review: { card: "Review", sub: "Sum insured details" } };
  function portalShell(id, keys, label) {
    return `<div class="app" id="${id}" role="region" aria-label="${esc(label)}">
      <div class="p-head-band"><div class="p-top"><img class="p-logo" src="img/vidal-logo.png" alt="Vidal Health"><div class="p-user"><b>Ananya Mehta</b>Window closes in: <em>2 Days</em></div></div>
        <div class="p-cards">${keys.map((k, i) => `<button type="button" class="p-card" data-i="${i}" tabindex="-1">${String(i + 1).padStart(2, "0")} ${esc(ALLVIEWS[k].card)}<small>${esc(ALLVIEWS[k].sub)}</small></button>`).join("")}</div></div>
      <div class="p-body"><div class="p-view"></div></div>
      <div class="p-foot"><button type="button" class="p-btn ghost p-back">Back</button><button type="button" class="p-btn p-next">Save and proceed</button>
        <span class="p-total">Total Premium <b class="p-prem">₹0</b> <small class="p-yr">yearly</small></span></div><p class="vh" aria-live="polite"></p></div>`;
  }
  function mountPortal(root, keys, opts = {}) {
    const S = { step: 0, confirmed: !!opts.confirmed, si: SI[0], topOn: true, top: 2, members: ["Spouse", "Child 1"], parental: false, flex: {}, submitted: false };
    const body = $(".p-body", root), cards = $$(".p-card", root), next = $(".p-next", root), back = $(".p-back", root), live = $(".vh", root), prem = $(".p-prem", root), yr = $(".p-yr", root);
    const top = () => S.topOn ? TOP[S.top] : 0, topP = () => S.topOn ? TOP_P[S.top] : 0, cover = () => S.si + top();
    const flexOn = () => S.topOn ? FLEX.filter(f => S.flex[f.k]) : [];
    const pending = () => !known(topP());
    const premium = () => (known(topP()) ? topP() : 0) + (S.parental ? PAR_P : 0) + flexOn().reduce((a, f) => a + f.p, 0);
    const snap = () => ({ step: S.step, key: S.submitted ? "done" : keys[S.step], cover: cover(), base: S.si, topOn: S.topOn, top: top(), topP: topP(), members: [...S.members], parental: S.parental, flex: flexOn().map(f => f.name.split(":")[0]), premium: premium(), pending: pending(), confirmed: S.confirmed, submitted: S.submitted });
    const changed = () => opts.onChange && opts.onChange(snap());
    const syncTotal = () => { setNum(prem, premium(), inr, true); yr.textContent = pending() ? "yearly + top-up rate" : "yearly"; changed(); };
    const memberRow = rel => `<li class="p-m" data-rel="${esc(rel)}"><div><span><span class="rel">${esc(rel)}</span><span class="nm">${esc(NAMES[rel])}</span></span><button type="button" class="p-del" aria-label="Delete ${esc(rel)}">Delete</button></div></li>`;
    const V = {
      details: () => `<div class="p-section"><div class="p-sec-h"><div><h4>Hey, Ananya Mehta</h4><a>Welcome to your health benefits portal</a></div></div>
          <div class="p-fields">${[["Employee ID", "12345"], ["Date of birth", "14/03/1991"], ["Gender", "Female"], ["Age", "35"], ["E-mail", "ananya.mehta@company.com"], ["Mobile number", "+91 91111xxxxx", 1], ["Emergency contact", "+91 91111xxxxx", 1], ["Date of joining", "10/04/2024"]].map(f => `<label class="p-field${f[2] ? " edit" : ""}">${esc(f[0])}<span>${esc(f[1])}</span></label>`).join("")}</div></div>
        <label class="p-check"><input type="checkbox" class="p-confirm"${S.confirmed ? " checked" : ""}><span class="p-box">${CHECK}</span>Yes, I confirm that I have read and understood the parents lock-in period condition.</label>`,
      base: () => `<div class="p-section"><div class="p-sec-h"><div><h4>Base Policy</h4><a>View description</a></div><div style="text-align:right"><span class="p-badge">FLOATER POLICY</span><div style="font-size:12px;margin-top:8px;color:var(--p-body)"><b style="color:var(--p-ink)">Members:</b> Self + ${LIMIT}</div></div></div>
          <div class="p-rel"><b>Eligible relations</b><span>Spouse</span><span>Children</span><span>Father</span><span>Mother</span><span>Father In Law</span><span>Mother In Law</span></div>
          <div class="p-row"><label for="${root.id}-si">Sum insured</label><select class="p-select" id="${root.id}-si">${SI.map(v => `<option value="${v}"${v === S.si ? " selected" : ""}>${inr(v)} (Premium: ₹0)</option>`).join("")}</select></div>
          <div class="p-row"><label for="${root.id}-ton">Do you want to opt top up?</label>${toggleHTML(root.id + "-ton", "Opt for top up", S.topOn)}</div>
          <div class="p-collapse${S.topOn ? " open" : ""}" style="background:var(--p-grey)"><div><div class="p-topup"><div><h5>Increase your cover</h5><input type="range" class="p-range" id="${root.id}-top" min="1" max="4" step="1" value="${Math.max(1, S.top)}" aria-label="Top up amount" aria-valuetext="${lac(TOP[Math.max(1, S.top)])}"><div class="p-ticks">${TOP.slice(1).map((v, i) => `<span data-i="${i + 1}">${lac(v)}</span>`).join("")}</div></div>
            <div><div class="p-kv">Coverage <b class="pCovTop">${inr(top())}</b></div><div class="p-kv">Premium <b class="pTopP">${inrU(topP())}</b></div><p class="p-rate"${pending() ? "" : " hidden"}>Only the 3 Lac rate appears in the shipped screens.</p></div></div></div></div></div>
        <div class="p-strip"><div><small>Base Coverage</small><b class="sBase">${inr(S.si)}</b><em>Premium: ₹0</em></div><span class="op">+</span><div><small>Top Up Coverage</small><b class="sTop">${inr(top())}</b><em class="sTopP">Premium: ${inrU(topP())}</em></div><span class="op">=</span><div><small>Total Coverage</small><b class="sTot" data-share="cover">${inr(cover())}</b><em>Shared by the family</em></div></div>`,
      family: () => `<div class="p-section"><div class="p-members-h"><h4>Add Dependants</h4><span class="p-count">Members: <b class="pCount">${S.members.length} of ${LIMIT}</b> added</span></div>
          <div style="padding:0 18px 12px;font-size:12.5px;color:var(--p-body)">Total coverage <b data-share="cover" style="display:inline-block;color:var(--p-ink)">${inr(cover())}</b> · floater, shared by everyone below${S.topOn ? " · the top-up covers the same members" : ""}</div>
          <ul class="p-mlist"><li class="p-m self"><div>Ananya Mehta | 35 years | Self</div></li>${S.members.map(memberRow).join("")}</ul>
          <div class="p-add"><button type="button" class="p-btn p-addbtn" aria-expanded="false"${S.members.length >= LIMIT ? " disabled" : ""}>+ Add Another Member</button><div class="p-menu" hidden></div><p class="p-limit" aria-live="polite">${S.members.length >= LIMIT ? "Limit reached for this policy." : ""}</p></div></div>`,
      extra: () => `<div class="p-section"><div class="p-pol-h"><h4>Parental Policy <span class="p-badge">FLOATER POLICY</span></h4>${toggleHTML(root.id + "-pp-par", "Parental Policy", S.parental)}</div>
          <div class="p-rel"><b>Eligible relations (Self + 2 Dependants)</b><span>Father</span><span>Mother</span></div>
          <div class="p-collapse${S.parental ? " open" : ""}"><div><div class="p-row"><label>Sum insured</label><span class="p-select" style="display:inline-block">${inr(PAR_SI)} (Premium: ${inr(PAR_P)})</span></div></div></div></div>
        <div class="p-section"><div class="p-pol-h"><h4>Integrated Flex Options</h4></div><div class="p-flex${S.topOn ? "" : " locked"}"><p class="p-flex-note">${S.topOn ? "Enhance your base policy." : "📌 Add top up to unlock flex"}</p>
          ${FLEX.map(f => `<div class="p-flex-row"><span>I wish to opt ${esc(f.name)} <em>@ ${inr(f.p)}</em></span>${toggleHTML(root.id + "-pf-" + f.k, f.name, !!S.flex[f.k] && S.topOn, !S.topOn)}</div>`).join("")}</div></div>`,
      review: () => { const rows = [["Base", ["Self", ...S.members].join(", "), inr(S.si), "₹0"], ["Top up", S.topOn ? ["Self", ...S.members].join(", ") : "–", S.topOn ? inr(top()) : "–", S.topOn ? inrU(topP()) : "–"],
            ["Parental", S.parental ? "Father, Mother" : "–", S.parental ? inr(PAR_SI) : "–", S.parental ? inr(PAR_P) : "–"], ...(flexOn().length ? flexOn().map(f => ["Flex · " + f.name.split(":")[0], "As per base", "–", inr(f.p)]) : [["Flex", "–", "–", "–"]])];
        return `<div class="p-review"><h4 class="p-rv-h">Sum insured details</h4><table class="p-tbl"><thead><tr><th>Policies opted</th><th>Relation covered</th><th>Cover</th><th>Premium</th></tr></thead>
          <tbody>${rows.map(r => `<tr${r[1] === "–" ? ' class="off"' : ""}>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody>
          <tfoot><tr><td colspan="3">Total Premium</td><td data-share="prem">${inr(premium())}${pending() ? " + top-up rate" : ""}</td></tr></tfoot></table></div>`; },
      done: () => `<div class="p-done"><span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17 19 7"/></svg></span><b>Submitted</b><p>Prototype end state: the shipped confirmation screen isn't in the source files.</p>${opts.driven ? "" : '<button type="button" class="p-btn p-restart" style="justify-self:center;margin-top:6px">Start again</button>'}</div>`
    };
    function layoutCards(anim) {
      const m = anim ? MO() : null, i0 = S.submitted ? keys.length - 1 : S.step, W = cards[0].parentElement.clientWidth, cw = cards[0].offsetWidth, slots = { "-1": 0, "0": (W - cw) / 2, "1": W - cw };
      cards.forEach((c, i) => { const k = i - i0, vis = Math.abs(k) <= 1, pos = { x: vis ? slots[k] : k < 0 ? -cw * .4 : W - cw * .6, y: k === 0 ? 0 : 10, scale: k === 0 ? 1 : .96, opacity: vis ? 1 : 0 };
        c.classList.toggle("on", k === 0); c.classList.toggle("done", i < i0 || S.submitted); c.style.zIndex = k === 0 ? 3 : vis ? 2 : 1; c.style.pointerEvents = vis && !opts.driven ? "" : "none";
        if (m) m.animate(c, pos, SOFT); else { c.style.transform = `translate(${pos.x}px, ${pos.y}px) scale(${pos.scale})`; c.style.opacity = pos.opacity; } });
    }
    function render(dir) {
      const key = S.submitted ? "done" : keys[S.step], m = dir !== undefined ? MO() : null;
      const vs = $$(".p-view", body); vs.slice(0, -1).forEach(v => v.remove()); const old = vs[vs.length - 1];
      const oldShare = old && $("[data-share]", old), from = oldShare ? oldShare.getBoundingClientRect() : null;
      const h0 = body.offsetHeight, nv = document.createElement("div"); nv.className = "p-view"; nv.innerHTML = V[key]();
      if (m && old) {
        const cs = getComputedStyle(body); Object.assign(old.style, { position: "absolute", left: cs.paddingLeft, right: cs.paddingRight, top: cs.paddingTop });
        body.appendChild(nv); const h1 = body.offsetHeight; if (oldShare) oldShare.style.visibility = "hidden";
        const ns = $("[data-share]", nv), to = ns ? ns.getBoundingClientRect() : null;
        m.animate(old, { x: [0, -40 * dir], opacity: [1, 0] }, { duration: .22, ease: [.4, 0, .2, 1] }).then(() => old.remove());
        m.animate(nv, { x: [44 * dir, 0], opacity: [0, 1] }, SOFT);
        m.animate(body, { height: [h0 + "px", h1 + "px"] }, SOFT).then(() => { body.style.height = ""; });
        if (from && to) m.animate(ns, { x: [from.left - to.left - 44 * dir, 0], y: [from.top - to.top, 0], scale: [from.height / Math.max(1, to.height), 1] }, { type: "spring", stiffness: 210, damping: 28 });
        if (key === "done") m.animate($(".tick svg", nv), { strokeDashoffset: [30, 0] }, { duration: .5, delay: .2, ease: [.22, 1, .36, 1] });
      } else { body.innerHTML = ""; body.appendChild(nv); const tk = $(".tick svg", nv); if (tk) tk.style.strokeDashoffset = 0; }
      wire(nv); layoutCards(dir !== undefined); syncFoot(); live.textContent = S.submitted ? "Choices submitted." : `Step ${S.step + 1} of ${keys.length}: ${ALLVIEWS[keys[S.step]].card}.`;
    }
    function syncFoot() { back.style.visibility = S.step > 0 && !S.submitted ? "visible" : "hidden"; next.style.display = S.submitted ? "none" : ""; next.textContent = S.step === keys.length - 1 ? "Submit" : "Save and proceed";
      next.disabled = keys[S.step] === "details" && !S.confirmed; next.title = next.disabled ? "Confirm the lock-in condition first" : ""; syncTotal(); }
    function go(to, dir) { if (to < 0 || to > keys.length - 1) return; const d = dir ?? (to > S.step ? 1 : -1); if (to === S.step && !S.submitted) return; S.step = to; render(d); }
    function wire(v) {
      const id = root.id, q = s => $(s, v);
      const conf = q(".p-confirm"); if (conf) conf.addEventListener("change", () => { S.confirmed = conf.checked; syncFoot(); });
      const si = q(`#${id}-si`); if (si) si.addEventListener("change", () => { S.si = +si.value; upd(); });
      const ton = q(`#${id}-ton`); if (ton) ton.addEventListener("change", () => { S.topOn = ton.checked; if (S.topOn && !S.top) S.top = 2; q(".p-collapse").classList.toggle("open", S.topOn); upd(); });
      const rg = q(`#${id}-top`); if (rg) { fill(rg); rg.addEventListener("input", () => { S.top = +rg.value; fill(rg); rg.setAttribute("aria-valuetext", lac(TOP[S.top])); upd(); }); }
      function upd() { setNum(q(".sBase"), S.si, inr); setNum(q(".sTop"), top(), inr); setNum(q(".sTot"), cover(), inr, true); q(".sTopP").textContent = `Premium: ${inrU(topP())}`;
        setNum(q(".pCovTop"), top(), inr); q(".pTopP").textContent = inrU(topP()); q(".p-rate").hidden = !pending(); $$(".p-ticks span", v).forEach(s => s.classList.toggle("on", S.topOn && +s.dataset.i === S.top)); syncTotal(); }
      if (rg) $$(".p-ticks span", v).forEach(s => s.classList.toggle("on", S.topOn && +s.dataset.i === S.top));
      const list = q(".p-mlist"), add = q(".p-addbtn"), menu = q(".p-menu");
      if (add) { const refresh = () => { setNum(q(".pCount"), S.members.length, n => `${Math.round(n)} of ${LIMIT}`, true); const full = S.members.length >= LIMIT; add.disabled = full; q(".p-limit").textContent = full ? "Limit reached for this policy." : "";
          menu.innerHTML = ELIG.filter(r => !S.members.includes(r)).map(r => `<button type="button" data-rel="${esc(r)}">${esc(r)}</button>`).join(""); if (full) { menu.hidden = true; add.setAttribute("aria-expanded", "false"); } changed(); };
        add.addEventListener("click", () => { menu.hidden = !menu.hidden; add.setAttribute("aria-expanded", String(!menu.hidden)); const m = MO(); if (!menu.hidden) { if (m) m.animate($$("button", menu), { opacity: [0, 1], y: [-6, 0] }, { delay: m.stagger(.03), duration: .2 }); $("button", menu)?.focus(); } });
        menu.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; S.members.push(b.dataset.rel); menu.hidden = true; add.setAttribute("aria-expanded", "false"); const t = document.createElement("ul"); t.innerHTML = memberRow(b.dataset.rel); const li = t.firstElementChild; li.style.display = "none"; list.appendChild(li); grow(li, true); refresh(); (add.disabled ? $(".p-del", li) : add).focus(); });
        list.addEventListener("click", e => { const b = e.target.closest(".p-del"); if (!b) return; const li = b.closest(".p-m"); S.members = S.members.filter(r => r !== li.dataset.rel); grow(li, false, () => li.remove()); refresh(); add.focus(); });
        refresh(); }
      const pp = q(`#${id}-pp-par`); if (pp) pp.addEventListener("change", () => { S.parental = pp.checked; pp.closest(".p-section").querySelector(".p-collapse").classList.toggle("open", pp.checked); syncTotal(); });
      FLEX.forEach(f => { const tg = q(`#${id}-pf-${f.k}`); if (tg) tg.addEventListener("change", () => { S.flex[f.k] = tg.checked; syncTotal(); }); });
      const rs = q(".p-restart"); if (rs) rs.addEventListener("click", () => { S.submitted = false; S.step = 0; render(-1); });
    }
    next.addEventListener("click", () => { if (S.step === keys.length - 1) { S.submitted = true; render(1); } else go(S.step + 1); });
    back.addEventListener("click", () => go(S.step - 1));
    cards.forEach(c => c.addEventListener("click", () => { const i = +c.dataset.i; if (opts.driven) return; if (i <= S.step || (i === S.step + 1 && !next.disabled)) { S.submitted = false; go(i); } }));
    render(); addEventListener("resize", () => layoutCards(false));
    return { go(i) { S.submitted = false; if (i > 0 && !S.confirmed) { if (S.step !== 0) go(0); else render(); const c = $(".p-confirm", root); c && c.focus({ preventScroll: true }); return; } if (i === S.step) render(); else go(i); }, state: snap };
  }

  /* ================= PAGE · v15 editorial (Archivo, hairlines, the prototype at the centre) ================= */
  const pad = n => String(n).padStart(2, "0");
  const img = (src, alt) => `<img src="${src}" alt="${esc(alt)}" loading="lazy" draggable="false">`;
  const shot = (src, alt, cap, cls = "") => `<figure class="ed-shot ${cls}"><div class="ed-fr">${img(src, alt)}</div>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  const head = (n, k, h, lede = "") => `<header class="ed-h"><p class="ed-k"><span>${n}</span>${k}</p><div class="ed-h-r"><h2 data-r>${h}</h2>${lede ? `<p class="ed-lede" data-r>${lede}</p>` : ""}</div></header>`;
  const tag = t => `<span class="ed-tag">${t}</span>`;

  /* 01 overview */
  const s1 = `<section class="ed-s ed-over" id="overview"><div class="wrap">
      <p class="ed-k" data-h="meta"><span>01</span>Overview</p>
      <h1 class="ed-h1" data-h="copy">Pre-Enrolment Portal</h1>
      <div class="ed-over-g">
        <p class="ed-one" data-h="copy">Where employees choose health cover for themselves and their family, once a year.</p>
        <p class="ed-intro" data-h="copy">In a short annual window, employees confirm their details, pick a sum insured, add family, choose optional benefits and submit. I redesigned that journey so every rule and cost appears at the choice it affects. <a href="#experience" class="ed-link">Try the prototype</a></p>
      </div>
      <dl class="ed-facts" data-h="copy"><div><dt>Role</dt><dd>Product designer · UX and UI</dd></div><div><dt>Team</dt><dd>2 PMs, engineering</dd></div><div><dt>Client</dt><dd>Bajaj Finserv Health · Vidal Health TPA</dd></div><div><dt>Scale</dt><dd>74+ companies, one portal</dd></div></dl>
      <figure class="ed-hero" data-h="shot"><div class="e-parallax"><div class="ed-fr">${img("img/real-base.png", "The redesigned Base Policy step: eligible relations, sum insured, top-up slider, and base, top-up and total coverage side by side.")}</div></div></figure>
    </div></section>`;

  /* 02 the why */
  const PINS = [[52, 25, "Every plan repeats the same wall of tables."], [58, 31, "Cover, top-up and premium sit in separate columns."], [22, 44, "Family is re-entered under each plan."], [38, 86, "Lock-in rules hide in notes above Confirm."]];
  const s2 = `<section class="ed-s" id="why"><div class="wrap">
      ${head("02", "The why", "Important decisions, hard to read.", "Every year, employees choose insurance for their whole family in a few days. At Zepto, one in six didn't submit.")}
      <div class="ed-bar" data-r role="img" aria-label="Zepto: 6,247 employees; 5,179 submitted (82.9%), 1,068 did not submit.">
        <div class="ed-bar-h"><span>Zepto · 6,247 employees</span><b>82.9% submitted</b></div>
        <div class="ed-bar-t"><span class="a" style="--f:${(5179 / 6247 * 100).toFixed(2)}%">5,179 submitted</span><span class="b">1,068 didn't</span></div>
        <p class="ed-note">The data shows where to look, not why people stopped.</p></div>
      <div class="ed-why-g">
        <figure class="ed-annot" data-r><div class="ed-annot-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables for each plan, a block of notes and a Confirm button.")}${PINS.map((p, i) => `<button type="button" class="pin" data-pin="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-label="Issue ${i + 1}: ${esc(p[2])}">${i + 1}</button>`).join("")}</div><figcaption>The original portal. Company and personal details blurred.</figcaption></figure>
        <div class="ed-why-r"><ol class="ed-pins">${PINS.map((p, i) => `<li data-pin="${i}" tabindex="0"><span class="pin">${i + 1}</span>${p[2]}</li>`).join("")}</ol>
          <div class="ed-ps"><p class="ed-k">Problem</p><p>Employees had to make important insurance decisions, but the policy rules, eligibility and costs behind them were hard to understand and act on.</p></div>
          <div class="ed-ps"><p class="ed-k">How might we</p><p>make pre-enrolment easier to complete, while helping employees make informed coverage decisions?</p></div></div>
      </div>
    </div></section>`;

  /* 03 the how */
  const F = [
    ["Rules arrived before the choices they affected.", "img/compare-before.png", "The login pop-up: six rules in red, the parents' lock-in among them.", "Show each rule at the step it governs."],
    ["Cover and its cost were never in one place.", "img/old-cost.png", "Sum insured, top-up, deductible and premium in separate tables.", "Keep cover, top-up, total and premium together."],
    ["Eligibility changed by company and by policy.", "img/old-dup.png", "The same family re-entered under the top-up.", "Drive eligibility from configuration, not separate flows."]];
  const s3 = `<section class="ed-s" id="how"><div class="wrap">
      ${head("03", "The how", "Three sources, three findings.", "I read the Zepto MIS, walked the old journey screen by screen, and mapped the PRD's policy and eligibility rules to where each one met the employee.")}
      <ol class="ed-finds">${F.map((f, i) => `<li class="ed-find" id="f${i + 1}" data-r><p class="ed-fn">F${i + 1}</p><h3>${f[0]}</h3>${shot(f[1], f[2], f[2])}<p class="ed-impl"><span>So</span>${f[3]}</p></li>`).join("")}</ol>
      <p class="ed-src">Sources: Zepto enrolment report (30 Sep 2026), the old portal and the PRD. No user interviews or usability tests were run.</p>
    </div></section>`;

  /* 04 the design */
  const D = [
    { f: 1, h: "Conditions before choices", p: "The lock-in rule was one bullet in a login pop-up.", r: "It gets its own checkbox on the welcome page, confirmed before any cover is picked.", w: "The one choice that can't be undone is read first.",
      v: `<div class="ed-ba">${shot("img/compare-before.png", "The original pop-up of six rules.", `${tag("Before")}Six rules at login`)}${shot("img/real-consent.png", "The shipped welcome page with the lock-in checkbox.", `${tag("After")}Lock-in confirmed on its own`)}</div>` },
    { f: 2, h: "Cover and cost, together", p: "Sum insured, top-up and premium lived in separate tables.", r: "Base, top-up and total sit side by side and move with the slider, the premium beside them.", w: "You see what a top-up adds, and costs, where you choose it.",
      v: `<div class="ed-sum" aria-label="From the shipped screen: ₹5L base plus ₹3L top-up equals ₹8L total cover, ₹4,500 premium."><span><b>₹5L</b>base</span><i>+</i><span><b>₹3L</b>top-up</span><i>=</i><span class="t"><b>₹8L</b>total cover</span><span class="p"><b>₹4,500</b>premium</span></div>
        <div class="ed-ba">${shot("img/old-cost.png", "Old: cover, top-up, deductible and premium in separate tables.", `${tag("Before")}Four tables`)}${shot("img/real-topup.png", "New: coverage and premium move together with the top-up.", `${tag("After")}One panel, moving together`)}</div>` },
    { f: 3, h: "Eligibility built into the family step", p: "Family was re-entered under each plan, with no limit shown.", r: "Only relations this policy covers are offered, with a live count against the member limit.", w: "Nobody discovers a rule by breaking it.",
      v: `<div class="ed-ba">${shot("img/old-dup.png", "Old: parents listed again under the top-up.", `${tag("Before")}The same family, twice`)}${shot("img/real-members.png", "New: add dependants with Members: 2 of 3 added.", `${tag("After")}One list, counted against the limit`)}</div>` },
    { f: 3, h: "One journey, configured per company", p: "74+ companies, each with its own policies and dependencies.", r: "Every difference is a setting. Flex stays visible but locked until a top-up is chosen, with the reason.", w: "The steps stay predictable while each employer's rules change.",
      v: `<div class="ed-logic" aria-label="If a top-up is selected, integrated flex unlocks; if not, it stays locked with the message Add top up to unlock flex."><span class="q">Top-up selected?</span><span><i class="y">Yes</i>Integrated flex unlocks</span><span><i class="n">No</i>Flex stays visible, locked: “Add top up to unlock flex”</span></div>
        <div class="ed-ba">${shot("img/real-flexlock.png", "Shipped: integrated flex locked until a top-up is added.", `${tag("Shipped")}The dependency, stated`)}${shot("img/real-optional.png", "Shipped: each optional policy lists its eligible relations.", `${tag("Shipped")}Eligibility per policy`)}</div>` }];
  const s4 = `<section class="ed-s ed-design" id="design"><div class="wrap">
      ${head("04", "The design", "Four decisions, each tied to a finding.")}
      <div class="ed-swap" data-r data-mode="old" role="group" aria-label="Compare the original portal with the redesign">
        <div class="ed-swap-tabs" role="tablist" aria-label="Portal version"><button type="button" role="tab" aria-selected="true" data-v="old">Original portal</button><button type="button" role="tab" aria-selected="false" data-v="new">Redesign</button><span class="ind" aria-hidden="true"></span></div>
        <div class="ed-swap-stage"><div class="ed-swap-old">${img("img/old-portal.png", "The original portal: every plan as a long block of tables.")}</div><div class="ed-swap-new">${img("img/real-base.png", "The redesigned base policy step.")}</div></div>
        <p class="ed-swap-cap"><span class="o">One long page of tables, rules at the end.</span><span class="n">One decision per step, its rules and cost beside it.</span></p></div>
      <div class="ed-dec-wrap">
        <aside class="ed-rail" aria-hidden="true"><p class="ed-k">Finding → decision</p>${F.map((f, i) => `<p class="ed-rail-f" data-f="${i + 1}"><b>F${i + 1}</b>${f[0]}</p>`).join("")}<span class="ed-rail-p"><i></i></span></aside>
        <div class="ed-decs">${D.map((d, i) => `<article class="ed-dec" data-f="${d.f}" id="d${i + 1}"><div class="ed-dec-t" data-r><p class="ed-dn">${pad(i + 1)} <a href="#f${d.f}">answers F${d.f}</a></p><h3>${d.h}</h3>
            <dl><div><dt>Problem</dt><dd>${d.p}</dd></div><div><dt>Change</dt><dd>${d.r}</dd></div><div><dt>Why</dt><dd>${d.w}</dd></div></dl></div>
          <div class="ed-dec-v" data-r>${d.v}</div></article>`).join("")}</div>
      </div>
    </div></section>`;

  /* 05 the final experience: the working prototype first */
  const J = [["Sign in", "img/real-login.png", "Username and password, then a one-time code."],
    ["Confirm details", "img/j-details.jpg", "Pre-filled from HR; the lock-in confirmed first."],
    ["Base policy", "img/j-cover.jpg", "A top-up shows its cover and premium as you slide."],
    ["Dependants", "img/j-family.jpg", "Eligible relations only, counted against the limit."],
    ["Optional policies", "img/j-extras.jpg", "Each policy lists who it covers before opting in."],
    ["Flex benefits", "img/real-flex.png", "Members and sum insured per option."],
    ["Review", "img/j-review.jpg", "Every member, policy and premium in one breakdown."]];
  const TRY = [["Confirm the lock-in", "Save and proceed stays disabled until you do.", 0], ["Slide the top-up", "Cover and premium move together.", 1], ["Fill the family", "At 3 of 3, adding stops and says why.", 2], ["Switch the top-up off", "Then open extras: flex locks, with the reason.", 1]];
  const s5 = `<section class="ed-s ed-final" id="experience"><div class="wrap">
      ${head("05", "The final experience", "Use it, don't just look at it.", "The redesigned flow, rebuilt with the shipped screens' rules and only the prices they show.")}
      <div class="ed-proto" data-r>
        <div class="ed-proto-app" id="tportal-wrap"></div>
        <aside class="ed-sel" aria-label="Your selection, live">
          <p class="ed-k">Your selection</p>
          <div class="ed-sel-cov"><span>Total cover</span><b class="selCov">₹8,00,000</b></div>
          <div class="ed-sel-row"><span>Members</span><ul class="selMem chips"></ul></div>
          <div class="ed-sel-row"><span>Extras</span><ul class="selExt chips"></ul></div>
          <div class="ed-sel-prem"><span>Total premium</span><b class="selPrem">₹4,500</b><small class="selPend" hidden>+ top-up rate not in the source screens</small></div>
          <ol class="ed-try">${TRY.map((t, i) => `<li><button type="button" data-go="${t[2]}"><b>${t[0]}</b>${t[1]}</button></li>`).join("")}</ol>
        </aside>
      </div>
      <p class="ed-src">Prototype data: ₹5,00,000 base at ₹0, 3 Lac top-up at ₹4,500, flex at ₹2,613 and ₹6,104 and a three-member limit, all from the shipped screens. The 2, 4 and 5 Lac top-up rates aren't shown in them, so they stay blank. Names are placeholders.</p>
      <div class="ed-strip-h"><p class="ed-k">The shipped screens</p><ol class="ed-flow">${J.map((j, i) => `<li><span>${pad(i + 1)}</span>${j[0]}</li>`).join("")}</ol></div>
      <div class="ed-strip" tabindex="0" role="region" aria-label="Shipped screens, scroll sideways">${J.map((j, i) => `<figure class="ed-scr">${`<div class="ed-fr">${img(j[1], j[0] + ": " + j[2])}</div>`}<figcaption><b>${pad(i + 1)} ${j[0]}</b>${j[2]}</figcaption></figure>`).join("")}</div>
      <div class="ed-film" data-r><div class="ed-film-k"><p class="ed-k">The whole flow, in motion</p><p class="ed-cap">Product film · example data</p></div>
        <div class="ed-fr"><div class="film-box"><iframe src="img/portal-film.html" title="Pre-Enrolment Portal film: sign-in to review" loading="lazy"></iframe></div></div></div>
    </div></section>`;

  /* 06 the numbers: two companies, kept apart */
  const s6 = `<section class="ed-s ed-num" id="numbers"><div class="wrap">
      ${head("06", "The numbers", "Two companies, counted by employee.", "Each dataset is read on its own. Neither has a pre-redesign baseline, so these describe enrolment, not the redesign's impact.")}
      <div class="ed-num-g">
        <article class="ed-co" data-r><p class="ed-k">Zepto · employee-level file</p>
          <p class="ed-big"><b data-count="82.9" data-fmt="pct">82.9%</b><span>of 6,247 employees submitted</span></p>
          <div class="ed-bar-t dk"><span class="a" style="--f:${(5179 / 6247 * 100).toFixed(2)}%">5,179</span><span class="b">1,068</span></div>
          <dl class="ed-kv"><div><dt>Members declared</dt><dd>14,294</dd></div><div><dt>In submitted enrolments</dt><dd>12,751</dd></div><div><dt>Members per submission</dt><dd>2.46</dd></div></dl>
          <p class="ed-cap">One row per employee, no duplicate IDs.</p></article>
        <article class="ed-co" data-r><p class="ed-k">Everest Group · member-level file</p>
          <p class="ed-big"><b data-count="88.9" data-fmt="pct">88.9%</b><span>of 612 employees submitted</span></p>
          <div class="ed-bar-t dk"><span class="a" style="--f:${(544 / 612 * 100).toFixed(2)}%">544</span><span class="b">68</span></div>
          <dl class="ed-kv"><div><dt>Non-submitters who never logged in</dt><dd>65 of 68</dd></div><div><dt>Members in submitted enrolments</dt><dd>1,858</dd></div><div><dt>Members per submission</dt><dd>3.42</dd></div></dl>
          <p class="ed-cap">One row per member: 2,164 rows, 117 exact duplicates removed before counting.</p></article>
      </div>
      <div class="ed-num-f" data-r><p><b>What this suggests, not proves.</b> At Everest, nearly every non-submitter never opened the portal, so reach and reminders matter as much as the screens.</p>
        <p class="ed-next"><span>Measure next</span>Step-level drop-off · time to complete · eligibility errors · support queries · the same figures next window</p></div>
      <p class="ed-src">Enrolment reports of 30 Sep 2026. Company-level only, not platform-wide.</p>
    </div></section>`;

  /* 07 what I learnt */
  const LS = [["Policy rules", "A rule belongs at the decision it governs.", "The lock-in moved from a login pop-up to the step before cover is chosen."],
    ["Benefit selection", "The price is part of the choice.", "Cover, top-up and premium now move together; locked flex says why it's locked."],
    ["Dependants", "Limits should be visible before they're hit.", "Only eligible relations are offered, with a live count against the limit."],
    ["Configurable systems", "Variation is a setting, not a screen.", "One set of steps serves 74+ companies; each difference is configured."]];
  const s7 = `<section class="ed-s ed-learn" id="learned"><div class="wrap">
      ${head("07", "What I learnt", "Four things I'd carry forward.")}
      <ol class="ed-ls">${LS.map((l, i) => `<li data-r><p class="ed-k"><span>${pad(i + 1)}</span>${l[0]}</p><h3>${l[1]}</h3><p>${l[2]}</p></li>`).join("")}</ol>
      <p class="ed-reflect" data-r>Complex benefits aren't hard because there's too much information; they're hard when it arrives at the wrong moment.</p>
      <footer class="ed-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer>
    </div></section>`;

  $("#page").innerHTML = s1 + s2 + s3 + s4 + s5 + s6 + s7;
  const NAV = [["Overview", ["overview"]], ["Why", ["why"]], ["How", ["how"]], ["Design", ["design"]], ["Experience", ["experience"]], ["Numbers", ["numbers"]], ["Learnt", ["learned"]]];
  $("#links").innerHTML = NAV.map(g => `<li><a href="#${g[1][0]}">${g[0]}</a></li>`).join("");

  /* mount the prototype and mirror its state into the selection panel */
  $("#tportal-wrap").innerHTML = portalShell("tportal", ["details", "base", "family", "extra", "review"], "Interactive prototype of the redesigned enrolment flow");
  const selCov = $(".selCov"), selPrem = $(".selPrem"), selPend = $(".selPend"), selMem = $(".selMem"), selExt = $(".selExt");
  function chips(ul, items) {
    const m = MO(), have = $$("li", ul), keep = new Set(items);
    const first = new Map(have.map(li => [li.dataset.k, li.getBoundingClientRect()]));
    have.forEach(li => { if (!keep.has(li.dataset.k)) { if (m) m.animate(li, { opacity: [1, 0], scale: [1, .8] }, { duration: .18 }).then(() => li.remove()); else li.remove(); } });
    items.forEach(k => { let li = have.find(x => x.dataset.k === k); if (li) { ul.appendChild(li); return; } li = document.createElement("li"); li.dataset.k = k; li.textContent = k; ul.appendChild(li); if (m) m.animate(li, { opacity: [0, 1], scale: [.8, 1] }, SNAPPY); });
    have.forEach(li => { if (!keep.has(li.dataset.k)) ul.appendChild(li); });
    if (m) $$("li", ul).forEach(li => { const a = first.get(li.dataset.k); if (!a) return; const b = li.getBoundingClientRect(); if (a.left !== b.left || a.top !== b.top) m.animate(li, { x: [a.left - b.left, 0], y: [a.top - b.top, 0] }, SOFT); });
    ul.classList.toggle("empty", !items.length);
  }
  const portal = mountPortal($("#tportal"), ["details", "base", "family", "extra", "review"], { onChange: s => {
    setNum(selCov, s.cover, inr, true); setNum(selPrem, s.premium, inr, true); selPend.hidden = !s.pending;
    chips(selMem, ["Self", ...s.members]); chips(selExt, [...(s.topOn ? [`Top-up ${lac(s.top)}`] : []), ...(s.parental ? ["Parental policy"] : []), ...s.flex]);
    $$(".ed-try button").forEach(b => b.classList.toggle("on", +b.dataset.go === s.step && !s.submitted)); } });
  $$(".ed-try button").forEach(b => b.addEventListener("click", () => { portal.go(+b.dataset.go); $("#tportal").scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" }); }));
  function fmtMetric(v, f) { return f === "pct" ? v.toFixed(1) + "%" : f === "dec2" ? v.toFixed(2) : f === "k" ? Math.round(v) + "K+" : f === "lakh" ? v.toFixed(2) + "L+" : f === "plus" ? Math.round(v) + "+" : Math.round(v).toLocaleString("en-US"); }
  /* ================= BEHAVIOUR · v15: motion explains cause and effect ================= */
  const M = MO(), calm = !!M;
  const once = (el, fn, opts = {}) => { if (!el) return; if (!("IntersectionObserver" in window)) return fn(); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), opts); io.observe(el); };

  /* reveal: fade + short rise, staggered among siblings */
  $$("[data-r]").forEach(el => { const sib = [...el.parentElement.children].filter(c => c.hasAttribute("data-r")); el.style.setProperty("--d", Math.min(sib.indexOf(el), 3) * 70 + "ms"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -8% 0px" }); });

  /* hero: label → title → copy → product, then a light parallax */
  if (calm) {
    M.animate($("[data-h=meta]"), { opacity: [0, 1] }, { duration: .5 });
    M.animate($$("[data-h=copy]"), { opacity: [0, 1], y: [12, 0] }, { duration: .6, ease: [.25, .1, .25, 1], delay: M.stagger(.07, { startDelay: .1 }) });
    M.animate($("[data-h=shot]"), { opacity: [0, 1], y: [36, 0] }, { duration: .9, ease: [.22, 1, .36, 1], delay: .45 });
    M.scroll(M.animate($(".e-parallax"), { y: [0, -28] }, { ease: "linear" }), { target: $("#overview"), offset: ["start start", "end start"] });
  }

  /* 02 evidence: pins arrive in order; a pin and its line light up together */
  (function () {
    const fig = $(".ed-annot"); if (!fig) return; const pins = $$(".ed-annot .pin"), items = $$(".ed-pins li");
    const set = i => { pins.forEach((p, k) => p.classList.toggle("hot", k === i)); items.forEach((l, k) => l.classList.toggle("hot", k === i)); fig.classList.toggle("focus", i !== null); };
    [...pins, ...items].forEach(el => { const i = +el.dataset.pin; el.addEventListener("mouseenter", () => set(i)); el.addEventListener("focus", () => set(i)); el.addEventListener("mouseleave", () => set(null)); el.addEventListener("blur", () => set(null)); el.addEventListener("click", () => set(i)); });
    once(fig, () => { fig.classList.add("pins-in"); if (!calm) return; let k = 0; const step = () => { if (k > 0 && fig.matches(":hover")) return set(null); set(k < pins.length ? k : null); if (k++ < pins.length) setTimeout(step, 900); }; setTimeout(step, 600); }, { threshold: .35 });
  })();

  /* 04 old → new: tabs swap with a wipe; plays once when seen, then it's the reader's */
  (function () {
    const box = $(".ed-swap"); if (!box) return; const tabs = $$("[role=tab]", box); let touched = false;
    const set = v => { box.dataset.mode = v; tabs.forEach(t => { const on = t.dataset.v === v; t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; }); };
    tabs.forEach(t => { t.addEventListener("click", () => { touched = true; set(t.dataset.v); });
      t.addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault(); const o = tabs.find(x => x !== t); touched = true; set(o.dataset.v); o.focus(); }); });
    set("old"); once(box, () => { if (calm) setTimeout(() => { if (!touched) set("new"); }, 1400); else set("new"); }, { threshold: .55 });
  })();

  /* 04 finding → decision: the rail lights the finding each decision answers, and fills as you read */
  (function () {
    const rail = $(".ed-rail"); if (!rail) return; const fs = $$(".ed-rail-f", rail), decs = $$(".ed-dec"), fillEl = $(".ed-rail-p i", rail);
    const set = d => { const f = d.dataset.f; fs.forEach(p => p.classList.toggle("on", p.dataset.f === f)); decs.forEach(x => x.classList.toggle("cur", x === d)); fillEl.style.transform = `scaleY(${(decs.indexOf(d) + 1) / decs.length})`; };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(e.target); }), { rootMargin: "-45% 0px -50% 0px" });
    decs.forEach(d => io.observe(d)); set(decs[0]);
  })();
  /* each decision: before and after share one stage; it plays the change once, then the reader toggles */
  $$(".ed-ba").forEach((ba, n) => {
    const figs = $$(".ed-shot", ba); if (figs.length !== 2) return; ba.classList.add("js");
    const labels = figs.map(f => ($(".ed-tag", f)?.textContent || "").trim()), caps = figs.map((f, i) => $("figcaption", f).textContent.slice(labels[i].length).trim());
    const uniq = labels[0] !== labels[1], names = uniq ? labels.map(l => l[0] + l.slice(1).toLowerCase()) : caps;
    const stage = document.createElement("div"); stage.className = "ed-ba-stage"; figs.forEach(f => stage.appendChild(f));
    const seg = document.createElement("div"); seg.className = "ed-seg"; seg.setAttribute("role", "tablist"); seg.setAttribute("aria-label", "Compare screens");
    seg.innerHTML = names.map((t, i) => `<button type="button" role="tab" id="ba${n}t${i}" aria-controls="ba${n}p${i}">${esc(t)}</button>`).join("") + '<span class="ind" aria-hidden="true"></span>';
    const cap = document.createElement("p"); cap.className = "ed-ba-cap"; cap.setAttribute("aria-live", "polite");
    figs.forEach((f, i) => { f.id = `ba${n}p${i}`; f.setAttribute("role", "tabpanel"); f.setAttribute("aria-labelledby", `ba${n}t${i}`); });
    ba.append(seg, stage, cap); const tabs = $$("button", seg); let cur = -1, touched = false;
    const fit = () => { if (cur >= 0) stage.style.height = figs[cur].offsetHeight + "px"; }; if ("ResizeObserver" in window) new ResizeObserver(fit).observe(stage.parentElement); figs.forEach(f => $("img", f).addEventListener("load", fit));
    const set = (i, wipe) => { if (i === cur) return; cur = i; seg.dataset.i = i; tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      figs.forEach((f, k) => { f.classList.toggle("on", k === i); f.classList.toggle("wipe", k === i && !!wipe); f.setAttribute("aria-hidden", String(k !== i)); });
      fit();
      cap.innerHTML = (uniq ? `<span class="ed-tag">${esc(labels[i])}</span>` : "") + esc(uniq ? caps[i] : $("img", figs[i]).alt); };
    tabs.forEach((t, i) => { t.addEventListener("click", () => { touched = true; set(i, true); });
      t.addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault(); const j = 1 - i; touched = true; set(j, true); tabs[j].focus(); }); });
    set(0); if (uniq) once(stage, () => { if (calm) setTimeout(() => { if (!touched) set(1, true); }, 1500); }, { threshold: .6 });
  });

  /* "answers F2" links: jump back to the evidence and flash it */
  $$(".ed-dn a").forEach(a => a.addEventListener("click", () => { const f = $(a.getAttribute("href")); if (!f) return; setTimeout(() => { f.classList.remove("flash"); void f.offsetWidth; f.classList.add("flash"); }, 500); }));

  /* screens strip: drag to scroll on desktop, arrow keys via native focus scrolling */
  (function () {
    const s = $(".ed-strip"); if (!s) return; let x0 = 0, l0 = 0, down = false, moved = false;
    s.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = false; x0 = e.clientX; l0 = s.scrollLeft; s.classList.add("drag"); });
    addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 3) moved = true; s.scrollLeft = l0 - dx; });
    addEventListener("pointerup", () => { down = false; s.classList.remove("drag"); });
    s.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  })();

  /* transitions: screens unmask once; the numbers band opens out */
  if (calm) {
    $$(".ed-finds .ed-fr, .ed-film .ed-fr").forEach(el => { el.classList.add("tx-mask"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -10% 0px" }); });
    const res = $("#numbers");
    M.scroll(p => { const k = Math.min(1, Math.max(0, p)), e = 1 - Math.pow(1 - k, 3), side = (1 - e) * Math.min(48, innerWidth * .04), r = (1 - e) * 28;
      res.style.clipPath = `inset(0 ${side}px 0 ${side}px round ${r}px ${r}px 0 0)`; }, { target: res, offset: ["start end", "start 30%"] });
  }

  /* bars fill and numbers count once, then settle on the exact figure */
  $$(".ed-bar-t").forEach(b => once(b, () => b.classList.add("in"), { threshold: .5 }));
  $$("[data-count]").forEach(el => once(el, () => { const v = +el.dataset.count, f = el.dataset.fmt; if (!calm) { el.textContent = fmtMetric(v, f); return; }
    const t0 = performance.now(), D = 1200; const tick = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = fmtMetric(v * e, f); if (k < 1) requestAnimationFrame(tick); else el.textContent = fmtMetric(v, f); }; requestAnimationFrame(tick); }, { threshold: .6 }));

  /* nav: active section, dark-band contrast, and a hairline reading progress */
  const prog = document.createElement("div"); prog.className = "ed-progress"; prog.setAttribute("aria-hidden", "true"); document.body.appendChild(prog);
  const secs = NAV.flatMap(g => g[1]).map(id => $("#" + id)).filter(Boolean), links = $$("#links a"); let lastG = -1;
  const onScroll = () => { const y = scrollY + innerHeight * .35; let id = "overview"; secs.forEach(s => { if (s.offsetTop <= y) id = s.id; });
    const gi = NAV.findIndex(g => g[1].includes(id)); if (gi !== lastG) { lastG = gi; links.forEach((a, k) => k === gi ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); const cur = links[gi]; if (cur && cur.parentElement.parentElement.scrollWidth > cur.parentElement.parentElement.clientWidth) cur.parentElement.parentElement.scrollTo({ left: cur.offsetLeft - 40, behavior: "smooth" }); }
    document.documentElement.classList.toggle("on-dark", id === "numbers");
    prog.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true }); onScroll();
  function smooth() {
    const start = () => { if (reduce || !window.Lenis || !matchMedia("(pointer: fine)").matches || window.__lenis) return; const l = window.__lenis = new window.Lenis({ lerp: .1 });
      const raf = t => { l.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
      document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute("href"); if (id.length < 2) return; const tg = document.querySelector(id); if (!tg) return; e.preventDefault(); l.scrollTo(tg, { offset: -80, duration: 1.2 }); history.replaceState(null, "", id); }); };
    if (window.Lenis) start(); else addEventListener("load", start);
  }
  smooth();
})();
