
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
    return `<div class="app" id="${id}" role="region" aria-label="${esc(label)}"><div class="p-prog" aria-hidden="true"><i></i></div>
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
        <label class="p-check"><input type="checkbox" class="p-confirm"${S.confirmed ? " checked" : ""}><span class="p-box">${CHECK}</span>Yes, I confirm that I have read and understood the parents lock-in period condition.</label>
        <button type="button" class="p-more" aria-expanded="false" aria-controls="${root.id}-cond">View condition</button>
        <div class="p-collapse p-cond" id="${root.id}-cond"><div><p class="p-note"><b>Parents lock-in period</b>In case of exit from Parental Cover, Top Up and Flex, re-entry is not allowed ever.<small>Wording from the original enrolment notice.</small></p></div></div>`,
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
      wire(nv); layoutCards(dir !== undefined); $(".p-prog i", root).style.transform = `scaleX(${S.submitted ? 1 : (S.step + 1) / (keys.length + 1)})`; syncFoot(); live.textContent = S.submitted ? "Choices submitted." : `Step ${S.step + 1} of ${keys.length}: ${ALLVIEWS[keys[S.step]].card}.`;
    }
    function syncFoot() { back.style.visibility = S.step > 0 && !S.submitted ? "visible" : "hidden"; next.style.display = S.submitted ? "none" : ""; next.textContent = S.step === keys.length - 1 ? "Submit" : "Save and proceed";
      next.disabled = keys[S.step] === "details" && !S.confirmed; next.title = next.disabled ? "Confirm the lock-in condition first" : ""; syncTotal(); }
    function go(to, dir) { if (to < 0 || to > keys.length - 1) return; const d = dir ?? (to > S.step ? 1 : -1); if (to === S.step && !S.submitted) return; S.step = to; render(d); }
    function wire(v) {
      const id = root.id, q = s => $(s, v);
      const more = q(".p-more"); if (more) more.addEventListener("click", () => { const c = q(".p-cond"), o = !c.classList.contains("open"); c.classList.toggle("open", o); more.setAttribute("aria-expanded", String(o)); more.textContent = o ? "Hide condition" : "View condition"; });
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
    return { reset() { Object.assign(S, { step: 0, confirmed: !!opts.confirmed, si: SI[0], topOn: true, top: 2, members: ["Spouse", "Child 1"], parental: false, flex: {}, submitted: false }); render(-1); }, go(i) { S.submitted = false; if (i > 0 && !S.confirmed) { if (S.step !== 0) go(0); else render(); const c = $(".p-confirm", root); c && c.focus({ preventScroll: true }); return; } if (i === S.step) render(); else go(i); }, state: snap };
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
      <h1 class="ed-h1" aria-label="Pre-Enrolment Portal">${["Pre-Enrolment", "Portal"].map(w => `<span class="ln"><span data-h="line">${w}</span></span>`).join(" ")}</h1>
      <div class="ed-over-g"><p class="ed-one" data-h="copy">Where employees choose health cover for their family, once a year.</p>
        <dl class="ed-facts" data-h="copy"><div><dt>Role</dt><dd>Product designer</dd></div><div><dt>Client</dt><dd>Bajaj Finserv Health</dd></div><div><dt>Scale</dt><dd>74+ companies</dd></div></dl></div>
      <figure class="ed-hero"><div class="e-parallax"><div class="ed-fr" data-h="shot">${img("img/real-base.png", "The redesigned Base Policy step: eligible relations, sum insured, top-up slider, and base, top-up and total coverage side by side.")}</div></div></figure>
      <a class="ed-nextsec" href="#why"><span class="ed-k">Next · 02 The why</span><b>Why the old enrolment needed a redesign</b><i aria-hidden="true">↓</i></a>
    </div></section>`;

  /* 02 the why */
  const PINS = [[52, 25, "The same wall of tables, per plan"], [58, 31, "Cover and price in separate columns"], [22, 44, "Family re-entered under each plan"], [38, 86, "Lock-in rules buried above Confirm"]];
  const s2 = `<section class="ed-s" id="why"><div class="wrap">
      ${head("02", "The why", "At Zepto, 1 in 6 employees never submitted their insurance choices.", "The old portal put a year's family cover behind one long page of tables. Here is what employees faced.")}
      <div class="ed-bar" data-r role="img" aria-label="Zepto: 6,247 employees; 5,179 submitted (82.9%), 1,068 did not submit.">
        <div class="ed-bar-h"><span>Zepto · 6,247 employees</span><b>82.9% submitted</b></div>
        <div class="ed-bar-t"><span class="a" style="--f:${(5179 / 6247 * 100).toFixed(2)}%">5,179 submitted</span><span class="b">1,068 didn't</span></div></div>
      <div class="ed-why-g">
        <figure class="ed-annot" data-r><div class="ed-annot-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables for each plan, a block of notes and a Confirm button.")}${PINS.map((p, i) => `<button type="button" class="pin" data-pin="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-label="Issue ${i + 1}: ${esc(p[2])}">${i + 1}</button>`).join("")}</div><figcaption>The original portal, details blurred.</figcaption></figure>
        <div class="ed-why-r"><ol class="ed-pins">${PINS.map((p, i) => `<li data-pin="${i}" tabindex="0"><span class="pin">${i + 1}</span>${p[2]}</li>`).join("")}</ol></div>
      </div>
      <div class="ed-problem" data-r>
        <p class="ed-k">Problem statement</p>
        <p class="ed-problem-t">Employees needed to make important insurance decisions, but <a class="mk" href="#f1" data-f="1">policy rules</a>, <a class="mk" href="#f3" data-f="3">eligibility requirements</a> and <a class="mk" href="#f2" data-f="2">financial implications</a> needed to be easier to understand and act on.</p>
        <ol class="ed-problem-k"><li><b>Policy rules</b>Lock-ins and conditions, read too late <span>→ F1</span></li><li><b>Eligibility</b>Who can be covered, by company and policy <span>→ F3</span></li><li><b>Cost</b>What each choice adds to the premium <span>→ F2</span></li></ol>
        <div class="ed-hmw"><p class="ed-k">How might we</p><p>make employee pre-enrolment easier to understand and complete, while helping employees make informed coverage decisions?</p></div>
      </div>
      <a class="ed-nextsec" href="#how"><span class="ed-k">Next · 03 The how</span><b>What exactly went wrong in the old portal</b><i aria-hidden="true">↓</i></a>
    </div></section>`;

  /* 03 the how */
  const F = [
    ["Key rules appeared at login, long before the choice they affected", "img/compare-before.png", "The login pop-up of six rules.", "Show each rule at the step it governs"],
    ["Cover amounts and their premiums sat in separate tables", "img/old-cost.png", "Sum insured, top-up and premium in separate tables.", "Keep cover and price in one place"],
    ["Who could be covered changed by company, and the portal didn't say so", "img/old-dup.png", "The same family re-entered under the top-up.", "Set eligibility per company, in one flow"]];
  const s3 = `<section class="ed-s" id="how"><div class="wrap">
      ${head("03", "The how", "What went wrong in the old portal: three findings.", "From the Zepto MIS, a screen-by-screen review of the old portal and the PRD's rules. No user interviews were run.")}
      <ol class="ed-finds">${F.map((f, i) => `<li class="ed-find" id="f${i + 1}" data-r><p class="ed-fn">F${i + 1}</p><h3>${f[0]}</h3>${shot(f[1], f[2])}<p class="ed-impl">→ ${f[3]}</p></li>`).join("")}</ol>
      <a class="ed-nextsec" href="#design"><span class="ed-k">Next · 04 The design</span><b>How each finding became a design decision</b><i aria-hidden="true">↓</i></a>
    </div></section>`;

  /* 04 the design */
  const D = [
    { f: 1, h: "Show the lock-in rule before anyone chooses cover", r: "The lock-in gets its own checkbox, before any cover is picked.",
      v: `<div class="ed-ba">${shot("img/compare-before.png", "The original pop-up of six rules.", `${tag("Before")}Six rules at login`)}${shot("img/real-consent.png", "The shipped welcome page with the lock-in checkbox.", `${tag("After")}Lock-in, confirmed on its own`)}</div>` },
    { f: 2, h: "Show cover and premium side by side", r: "Base, top-up, total and premium move as one.",
      v: `<div class="ed-sum ed-asm" aria-label="From the shipped screen: ₹5L base plus ₹3L top-up equals ₹8L total cover, ₹4,500 premium."><span><b>₹5L</b>base</span><i>+</i><span><b>₹3L</b>top-up</span><i>=</i><span class="t"><b>₹8L</b>cover</span><span class="p"><b>₹4,500</b>premium</span></div>
        <div class="ed-ba">${shot("img/old-cost.png", "Old: cover, top-up, deductible and premium in separate tables.", `${tag("Before")}Four tables`)}${shot("img/real-topup.png", "New: coverage and premium move together with the top-up.", `${tag("After")}One panel`)}</div>` },
    { f: 3, h: "Only offer family members the policy actually covers", r: "Only eligible relations, counted against the limit.",
      v: `<div class="ed-ba">${shot("img/old-dup.png", "Old: parents listed again under the top-up.", `${tag("Before")}The same family, twice`)}${shot("img/real-members.png", "New: add dependants with Members: 2 of 3 added.", `${tag("After")}One list, 2 of 3`)}</div>` },
    { f: 3, h: "One flow that adapts to each company's rules", r: "Differences are settings. Flex locks until a top-up, and says why.",
      v: `<div class="ed-logic ed-asm" aria-label="If a top-up is selected, integrated flex unlocks; if not, it stays locked with the message Add top up to unlock flex."><span class="q">Top-up?</span><span><i class="y">Yes</i>Flex unlocks</span><span><i class="n">No</i>“Add top up to unlock flex”</span></div>
        <div class="ed-ba">${shot("img/real-flexlock.png", "Shipped: integrated flex locked until a top-up is added.", `${tag("Shipped")}Locked flex`)}${shot("img/real-optional.png", "Shipped: each optional policy lists its eligible relations.", `${tag("Shipped")}Eligibility per policy`)}</div>` }];
  const s4 = `<section class="ed-s ed-design" id="design"><div class="wrap">
      ${head("04", "The design", "Four design decisions, each fixing a finding.", "First the whole page, old against new. Then each decision, with the screen it changed.")}
      <div class="ed-swap" data-r data-mode="old" role="group" aria-label="Compare the original portal with the redesign">
        <div class="ed-swap-tabs" role="tablist" aria-label="Portal version"><button type="button" role="tab" aria-selected="true" data-v="old">Original portal</button><button type="button" role="tab" aria-selected="false" data-v="new">Redesign</button><span class="ind" aria-hidden="true"></span></div>
        <div class="ed-swap-stage"><div class="ed-swap-old">${img("img/old-portal.png", "The original portal: every plan as a long block of tables.")}</div><div class="ed-swap-new">${img("img/real-base.png", "The redesigned base policy step.")}</div></div></div>
      <div class="ed-dec-wrap">

        <div class="ed-decs"><span class="ed-thread" aria-hidden="true"><i></i></span>${D.map((d, i) => `<article class="ed-dec" data-f="${d.f}" id="d${i + 1}"><div class="ed-dec-t" data-r><p class="ed-dn">${pad(i + 1)} <a href="#f${d.f}">answers F${d.f}</a></p><h3>${d.h}</h3><p class="ed-dec-one">${d.r}</p></div>
          <div class="ed-dec-v" data-i="${i}">${d.v}</div></article>`).join("")}</div>
        <div class="ed-stage" aria-live="off"><div class="ed-stage-in"></div></div>
      </div>
      <a class="ed-nextsec" href="#experience"><span class="ed-k">Next · 05 The final experience</span><b>See all four decisions working together</b><i aria-hidden="true">↓</i></a>
    </div></section>`;

  /* 05 the final experience: the prototype plays itself until you take over */
  const J = [["Sign in", "img/real-login.png"], ["Confirm details", "img/j-details.jpg"], ["Base policy", "img/j-cover.jpg"], ["Dependants", "img/j-family.jpg"], ["Optional policies", "img/j-extras.jpg"], ["Flex benefits", "img/real-flex.png"], ["Review", "img/j-review.jpg"]];
  const s5 = `<section class="ed-s ed-final" id="experience"><div class="wrap">
      ${head("05", "The final experience", "The redesigned enrolment flow, working.", "It plays through on its own. Click anywhere inside to try it yourself.")}
      <div class="ed-tour" data-r><div class="ed-tour-segs" aria-hidden="true">${[0, 1, 2, 3, 4].map(() => "<i><b></b></i>").join("")}</div>
        <p class="ed-tour-cap" aria-live="polite">The redesigned flow, playing itself.</p><button type="button" class="ed-tour-btn" aria-pressed="false">Pause</button></div>
      <div class="ed-proto" data-r>
        <div class="ed-proto-app" id="tportal-wrap"><span class="ed-cursor" aria-hidden="true"></span></div>
        <aside class="ed-sel" aria-label="Your selection, live">
          <p class="ed-k">Your selection</p>
          <div class="ed-sel-cov"><span>Total cover</span><b class="selCov">₹8,00,000</b></div>
          <div class="ed-sel-row"><span>Members</span><ul class="selMem chips"></ul></div>
          <div class="ed-sel-row"><span>Extras</span><ul class="selExt chips"></ul></div>
          <div class="ed-sel-prem"><span>Total premium</span><b class="selPrem">₹4,500</b><small class="selPend" hidden>+ top-up rate not in the source screens</small></div>
        </aside>
      </div>
      <p class="ed-src">Prices and limits from the shipped screens only; names are placeholders.</p>
      <div class="ed-strip-h"><p class="ed-k">The shipped screens</p></div>
      <div class="ed-strip" tabindex="0" role="region" aria-label="Shipped screens, scroll sideways">${J.map((j, i) => `<figure class="ed-scr"><div class="ed-fr">${img(j[1], j[0])}</div><figcaption><b>${pad(i + 1)} ${j[0]}</b></figcaption></figure>`).join("")}</div>
      <div class="ed-film" data-r><div class="ed-film-k"><p class="ed-k">The whole flow, in motion</p><p class="ed-cap">Product film · example data</p></div>
        <div class="ed-fr"><div class="film-box"><iframe src="img/portal-film.html" title="Pre-Enrolment Portal film: sign-in to review" loading="lazy"></iframe></div></div></div>
      <a class="ed-nextsec" href="#numbers"><span class="ed-k">Next · 06 The numbers</span><b>What the enrolment data shows</b><i aria-hidden="true">↓</i></a>
    </div></section>`;

  /* 06 the numbers: two companies, kept apart */
  const s6 = `<section class="ed-s ed-num" id="numbers"><div class="wrap">
      ${head("06", "The numbers", "How many employees completed enrolment.", "Zepto and Everest Group, read separately. Observed data with no baseline, so not a measure of the redesign's impact.")}
      <div class="ed-num-g">
        <article class="ed-co" data-r><p class="ed-k">Zepto</p>
          <p class="ed-big"><b data-count="82.9" data-fmt="pct" aria-label="82.9%">82.9%</b><span>of 6,247 employees submitted</span></p>
          <div class="ed-bar-t dk"><span class="a" style="--f:${(5179 / 6247 * 100).toFixed(2)}%">5,179</span><span class="b">1,068</span></div>
          <dl class="ed-kv"><div><dt>Members per submission</dt><dd>2.46</dd></div></dl></article>
        <article class="ed-co" data-r><p class="ed-k">Everest Group</p>
          <p class="ed-big"><b data-count="88.9" data-fmt="pct" aria-label="88.9%">88.9%</b><span>of 612 employees submitted</span></p>
          <div class="ed-bar-t dk"><span class="a" style="--f:${(544 / 612 * 100).toFixed(2)}%">544</span><span class="b">68</span></div>
          <dl class="ed-kv"><div><dt>Non-submitters who never logged in</dt><dd>65 of 68</dd></div></dl></article>
      </div>
      <p class="ed-src">Enrolment reports, 30 Sep 2026. Everest is one row per member: 117 duplicate rows removed, counted per employee.</p>
      <a class="ed-nextsec" href="#learned"><span class="ed-k">Next · 07 What I learnt</span><b>What I'd carry into the next project</b><i aria-hidden="true">↓</i></a>
    </div></section>`;

  /* 07 what I learnt */
  const LS = [["Policy rules", "A rule belongs at the decision it governs."], ["Benefit selection", "The price is part of the choice."], ["Dependants", "Show limits before they're hit."], ["Configurable systems", "Variation is a setting, not a screen."]];
  const s7 = `<section class="ed-s ed-learn" id="learned"><div class="wrap">
      ${head("07", "What I learnt", "Four lessons about designing insurance choices.")}
      <ol class="ed-ls">${LS.map((l, i) => `<li data-r><p class="ed-k"><span>${pad(i + 1)}</span>${l[0]}</p><h3>${l[1]}</h3></li>`).join("")}</ol>
      <p class="ed-reflect" data-r>Benefits aren't hard because of too much information, but because it arrives at the wrong moment.</p>
      <footer class="ed-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer>
    </div></section>`;

  $("#page").innerHTML = s1 + s2 + s3 + s4 + s5 + s6 + s7;
  const NAV = [["Overview", ["overview"]], ["Why", ["why"]], ["How", ["how"]], ["Design", ["design"]], ["Experience", ["experience"]], ["Numbers", ["numbers"]], ["Learnt", ["learned"]]];
  $("#links").innerHTML = NAV.map(g => `<li><a href="#${g[1][0]}">${g[0]}</a></li>`).join("");

  /* mount the prototype and mirror its state into the selection panel */
  $("#tportal-wrap").insertAdjacentHTML("afterbegin", portalShell("tportal", ["details", "base", "family", "extra", "review"], "Interactive prototype of the redesigned enrolment flow"));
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
} });
  function fmtMetric(v, f) { return f === "pct" ? v.toFixed(1) + "%" : f === "dec2" ? v.toFixed(2) : f === "k" ? Math.round(v) + "K+" : f === "lakh" ? v.toFixed(2) + "L+" : f === "plus" ? Math.round(v) + "+" : Math.round(v).toLocaleString("en-US"); }
  /* ================= BEHAVIOUR · v16: the page demonstrates itself; any touch hands over control ================= */
  const M = MO(), calm = !!M;
  /* motion tokens (mirrored in ed.css): fast micro-interactions, standard component changes, section reveals */
  const MT = { fast: .16, std: .42, sec: .8, ease: [.22, 1, .36, 1], stagger: .06 };
  const once = (el, fn, opts = {}) => { if (!el) return; if (!("IntersectionObserver" in window)) return fn(); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), opts); io.observe(el); };
  /* run tick every ms while el is on screen; hovering or focusing pauses it; stop() ends it for good */
  function loop(el, tick, ms, opt = {}) {
    let vis = false, t = null, stopped = !calm, hold = false;
    const go = () => { clearInterval(t); t = null; if (vis && !stopped && !hold && !document.hidden) t = setInterval(tick, ms); };
    if (el && "IntersectionObserver" in window) new IntersectionObserver(([e]) => { vis = e.isIntersecting; go(); }, { threshold: opt.th ?? .4 }).observe(el);
    if (opt.hold) { const on = () => { hold = true; go(); }, off = () => { hold = false; go(); }; el.addEventListener("mouseenter", on); el.addEventListener("mouseleave", off); el.addEventListener("focusin", on); el.addEventListener("focusout", off); }
    document.addEventListener("visibilitychange", go);
    return { stop() { stopped = true; go(); } };
  }

  /* reveal: fade + short rise, staggered among siblings */
  $$("[data-r]").forEach(el => { const sib = [...el.parentElement.children].filter(c => c.hasAttribute("data-r")); el.style.setProperty("--d", Math.min(sib.indexOf(el), 3) * 70 + "ms"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -8% 0px" }); });

  /* hero: label → headline lines rise out of a mask → copy → the product unmasks; done in about a second */
  if (calm) {
    M.animate($("[data-h=meta]"), { opacity: [0, 1] }, { duration: MT.std });
    M.animate($$("[data-h=line]"), { y: ["105%", "0%"] }, { duration: MT.sec, ease: MT.ease, delay: M.stagger(MT.stagger * 1.5, { startDelay: .05 }) });
    M.animate($$("[data-h=copy]"), { opacity: [0, 1], y: [10, 0] }, { duration: MT.std * 1.4, ease: MT.ease, delay: M.stagger(MT.stagger, { startDelay: .3 }) });
    setTimeout(() => $("[data-h=shot]")?.classList.add("in"), 380);
    M.scroll(M.animate($(".e-parallax"), { y: [0, -24] }, { ease: "linear" }), { target: $("#overview"), offset: ["start start", "end start"] });
  }
  /* every section draws its top hairline as it arrives: one continuous thread down the page */
  $$(".ed-s").forEach(sec => once(sec, () => sec.classList.add("seen"), { rootMargin: "0px 0px -15% 0px" }));
  /* diagrams assemble part by part */
  $$(".ed-asm").forEach(d => { [...d.children].forEach((c, i) => c.style.setProperty("--i", i)); once(d, () => d.classList.add("in"), { threshold: .6 }); });

  /* 02 evidence: pins cycle through the issues while in view; hovering one takes over */
  (function () {
    const fig = $(".ed-annot"); if (!fig) return; const pins = $$(".ed-annot .pin"), items = $$(".ed-pins li"); let k = -1;
    const set = i => { pins.forEach((p, j) => p.classList.toggle("hot", j === i)); items.forEach((l, j) => l.classList.toggle("hot", j === i)); fig.classList.toggle("focus", i !== null); };
    [...pins, ...items].forEach(el => { const i = +el.dataset.pin; el.addEventListener("mouseenter", () => set(i)); el.addEventListener("focus", () => set(i)); el.addEventListener("click", () => set(i)); });
    once(fig, () => fig.classList.add("pins-in"), { threshold: .2 });
    loop($(".ed-why-g"), () => { k = (k + 1) % pins.length; set(k); }, 1600, { hold: true, th: .25 });
  })();

  /* a two-state stage that flips by itself while seen; a click or arrow key makes it the reader's */
  function flipper(box, tabs, set, ms) {
    const l = loop(box, () => set(1 - +(box.dataset.i ?? 0), true), ms, { th: .5 });
    tabs.forEach((t, i) => { t.addEventListener("click", () => { l.stop(); set(i, true); });
      t.addEventListener("keydown", e => { if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return; e.preventDefault(); l.stop(); set(1 - i, true); tabs[1 - i].focus(); }); });
  }
  /* 04 old ↔ new */
  (function () {
    const box = $(".ed-swap"); if (!box) return; const tabs = $$("[role=tab]", box), V = ["old", "new"];
    const set = i => { box.dataset.i = i; box.dataset.mode = V[i]; tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; }); };
    set(calm ? 0 : 1); flipper(box, tabs, set, 3200);
  })();
  /* 04 each decision: before ↔ after on one stage */
  $$(".ed-ba").forEach((ba, n) => {
    const figs = $$(".ed-shot", ba); if (figs.length !== 2) return; ba.classList.add("js");
    const labels = figs.map(f => ($(".ed-tag", f)?.textContent || "").trim()), caps = figs.map((f, i) => $("figcaption", f).textContent.slice(labels[i].length).trim());
    const uniq = labels[0] !== labels[1], names = uniq ? labels.map(l => l[0] + l.slice(1).toLowerCase()) : caps;
    const stage = document.createElement("div"); stage.className = "ed-ba-stage"; figs.forEach(f => stage.appendChild(f));
    const seg = document.createElement("div"); seg.className = "ed-seg"; seg.setAttribute("role", "tablist"); seg.setAttribute("aria-label", "Compare screens");
    seg.innerHTML = names.map((t, i) => `<button type="button" role="tab" id="ba${n}t${i}" aria-controls="ba${n}p${i}">${esc(t)}</button>`).join("") + '<span class="ind" aria-hidden="true"></span>';
    const cap = document.createElement("p"); cap.className = "ed-ba-cap";
    figs.forEach((f, i) => { f.id = `ba${n}p${i}`; f.setAttribute("role", "tabpanel"); f.setAttribute("aria-labelledby", `ba${n}t${i}`); });
    ba.append(seg, stage, cap); const tabs = $$("button", seg); let cur = -1;
    const fit = () => { if (cur >= 0) stage.style.height = figs[cur].offsetHeight + "px"; }; if ("ResizeObserver" in window) new ResizeObserver(fit).observe(ba); figs.forEach(f => $("img", f).addEventListener("load", fit));
    const set = (i, wipe) => { if (i === cur) return; cur = i; ba.dataset.i = i; seg.dataset.i = i; tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      figs.forEach((f, k) => { f.classList.toggle("on", k === i); f.classList.toggle("wipe", k === i && !!wipe); f.setAttribute("aria-hidden", String(k !== i)); }); fit();
      cap.innerHTML = (uniq ? `<span class="ed-tag">${esc(labels[i])}</span>` : "") + esc(uniq ? caps[i] : $("img", figs[i]).alt); };
    set(0); flipper(ba, tabs, set, 3400);
  });

  /* 04 sticky stage: decisions scroll on the left; the matching product visual takes the stage on the right */
  (function () {
    const wrap = $(".ed-dec-wrap"), stage = $(".ed-stage-in"), decs = $$(".ed-dec"), thread = $(".ed-thread i"); if (!stage) return;
    const vs = decs.map(d => $(".ed-dec-v", d)), mq = matchMedia("(min-width: 1001px)"); let cur = 0;
    const set = i => { const dir = i > cur ? 1 : -1; cur = i; decs.forEach((d, k) => d.classList.toggle("cur", k === i));
      vs.forEach((v, k) => { v.classList.toggle("on", k === i); v.classList.toggle("from-up", k === i && dir < 0); v.setAttribute("aria-hidden", String(wrap.classList.contains("staged") && k !== i)); });
      if (thread) thread.style.transform = `scaleY(${(i + 1) / decs.length})`; };
    const place = () => { if (mq.matches) { vs.forEach(v => stage.appendChild(v)); wrap.classList.add("staged"); } else { vs.forEach((v, i) => decs[i].appendChild(v)); wrap.classList.remove("staged"); } set(cur); };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(decs.indexOf(e.target)); }), { rootMargin: "-42% 0px -52% 0px" });
    decs.forEach(d => io.observe(d)); mq.addEventListener("change", place); place();
    once(wrap, () => wrap.classList.add("in"), { threshold: .1 });
  })();
  $$(".ed-dn a").forEach(a => a.addEventListener("click", () => { const f = $(a.getAttribute("href")); if (!f) return; setTimeout(() => { f.classList.remove("flash"); void f.offsetWidth; f.classList.add("flash"); }, 500); }));

  /* 05 the tour: a cursor walks the real prototype; any pointer or key inside hands it to the reader */
  (function () {
    const app = $("#tportal"), wrap = $("#tportal-wrap"), cur = $(".ed-cursor"), cap = $(".ed-tour-cap"), btn = $(".ed-tour-btn"), segs = $$(".ed-tour-segs i");
    if (!app || typeof portal === "undefined") return;
    let run = 0, playing = false, paused = !calm, taken = false, visible = false, driving = false;
    const q = s => { const l = $$(s, app); return l[l.length - 1]; };
    const sleep = (ms, t) => new Promise((res, rej) => setTimeout(() => t === run ? res() : rej("stop"), ms));
    const say = (t, i) => { cap.textContent = t; segs.forEach((s, k) => { s.classList.toggle("done", k < i); s.classList.toggle("on", k === i); }); };
    async function point(sel, t) { const el = typeof sel === "string" ? q(sel) : sel; if (!el) return null; const a = wrap.getBoundingClientRect(), b = el.getBoundingClientRect();
      const x = b.left - a.left + Math.min(b.width / 2, 60), y = b.top - a.top + b.height / 2; cur.classList.add("on");
      if (M) await M.animate(cur, { x, y }, { duration: .75, ease: [.22, 1, .36, 1] }); else cur.style.transform = `translate(${x}px, ${y}px)`; await sleep(120, t); return el; }
    const press = el => { driving = true; cur.classList.remove("press"); void cur.offsetWidth; cur.classList.add("press"); el.click(); driving = false; };
    async function tap(sel, t, after = 700) { const el = await point(sel, t); if (el) press(el); await sleep(after, t); }
    async function slide(t, vals) { const r = await point(`#tportal-top`, t); if (!r) return; for (const v of vals) { driving = true; r.value = v; r.dispatchEvent(new Event("input")); driving = false; await sleep(850, t); } }
    async function tour(t) {
      portal.reset(); await sleep(900, t);
      for (;;) {
        say("Details arrive pre-filled; the lock-in is confirmed before any choice.", 0); await sleep(1600, t);
        await tap(".p-more", t, 1400); await tap(".p-check", t, 900); await tap(".p-next", t, 1100);
        say("Top-up off, then on: cover and premium move together.", 1); await sleep(700, t);
        await tap("#tportal-ton", t, 1500); await tap("#tportal-ton", t, 1500); await point("#tportal .sTot", t); await sleep(900, t); await tap(".p-next", t, 1100);
        say("Only eligible relations, counted against the limit.", 2); await sleep(500, t);
        await tap(".p-addbtn", t, 800); await tap('.p-menu button[data-rel="Father"]', t, 1200);
        say("At 3 of 3, adding stops, and says why.", 2); await point(".p-limit", t); await sleep(1800, t);
        await tap('.p-m[data-rel="Father"] .p-del', t, 900); await tap(".p-next", t, 1100);
        say("Flex is open because a top-up was chosen. Prices are from the shipped screens.", 3); await sleep(500, t);
        await tap("#tportal-pf-room", t, 900); await tap("#tportal-pp-par", t, 1000); await tap(".p-next", t, 1200);
        say("Every member, policy and premium in one breakdown.", 4); await point(".p-tbl tfoot", t); await sleep(2600, t);
        await tap(".p-next", t, 2200);
        say("And again, from the start.", 5); cur.classList.remove("on"); await sleep(900, t); portal.reset(); await sleep(1200, t);
      }
    }
    const sync = () => { const want = !paused && !taken && visible; if (want && !playing) { playing = true; const t = ++run; tour(t).catch(() => {}); }
      if (!want && playing) { playing = false; run++; cur.classList.remove("on"); }
      btn.textContent = taken ? "Replay tour" : paused ? "Play tour" : "Pause"; btn.setAttribute("aria-pressed", String(paused || taken)); };
    const take = () => { if (driving || taken) return; taken = true; sync(); say("You're in control. Replay the tour any time.", -1); };
    ["pointerdown", "keydown"].forEach(ev => app.addEventListener(ev, take, true)); app.addEventListener("focusin", () => { if (!driving && playing) take(); });
    btn.addEventListener("click", () => { if (taken) { taken = false; paused = false; } else paused = !paused; sync(); if (paused) say("Paused. Press play, or use it directly.", -1); });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); }, { threshold: .35 }).observe(app);
    document.addEventListener("visibilitychange", () => { visible = !document.hidden && visible; sync(); });
    if (!calm) say("Press play for a guided tour, or use it directly.", -1); sync();
  })();

  /* shipped screens: advance one card at a time while seen; drag, hover or focus to hold */
  (function () {
    const s = $(".ed-strip"); if (!s) return; let x0 = 0, l0 = 0, down = false, moved = false;
    s.addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") return; down = true; moved = false; x0 = e.clientX; l0 = s.scrollLeft; s.classList.add("drag"); });
    addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - x0; if (Math.abs(dx) > 3) moved = true; s.scrollLeft = l0 - dx; });
    addEventListener("pointerup", () => { down = false; s.classList.remove("drag"); });
    s.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    const step = () => { const w = $(".ed-scr", s).offsetWidth + 18; s.scrollTo({ left: s.scrollLeft + w >= s.scrollWidth - s.clientWidth + 4 ? 0 : s.scrollLeft + w, behavior: "smooth" }); };
    const l = loop(s, step, 2600, { hold: true, th: .5 }); s.addEventListener("pointerdown", () => l.stop());
  })();

  /* transitions: screens unmask once; the numbers band opens out */
  if (calm) {
    $$(".ed-finds .ed-fr, .ed-film .ed-fr, .ed-annot-img, .ed-swap-stage, .ed-scr .ed-fr").forEach(el => { el.classList.add("tx-mask"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -10% 0px" }); });
    const res = $("#numbers");
    M.scroll(p => { const k = Math.min(1, Math.max(0, p)), e = 1 - Math.pow(1 - k, 3), side = (1 - e) * Math.min(48, innerWidth * .04), r = (1 - e) * 28;
      res.style.clipPath = `inset(0 ${side}px 0 ${side}px round ${r}px ${r}px 0 0)`; }, { target: res, offset: ["start end", "start 30%"] });
  }

  /* bars fill and numbers count once */
  $$(".ed-bar-t").forEach(b => once(b, () => b.classList.add("in"), { threshold: .5 }));
  $$("[data-count]").forEach(el => once(el, () => { const v = +el.dataset.count, f = el.dataset.fmt; if (!calm) { el.textContent = fmtMetric(v, f); return; }
    const t0 = performance.now(), D = 1200; const tick = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = fmtMetric(v * e, f); if (k < 1) requestAnimationFrame(tick); else el.textContent = fmtMetric(v, f); }; requestAnimationFrame(tick); }, { threshold: .6 }));

  /* nav: active section, dark-band contrast, and a hairline reading progress */
  const prog = document.createElement("div"); prog.className = "ed-progress"; prog.setAttribute("aria-hidden", "true"); document.body.appendChild(prog);
  const secs = NAV.flatMap(g => g[1]).map(id => $("#" + id)).filter(Boolean), links = $$("#links a"); let lastG = -1;
  const onScroll = () => { const y = scrollY + innerHeight * .35; let id = "overview"; secs.forEach(s => { if (s.offsetTop <= y) id = s.id; });
    const gi = NAV.findIndex(g => g[1].includes(id)); if (gi !== lastG) { lastG = gi; links.forEach((a, k) => k === gi ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); const cur = links[gi], ul = cur && cur.closest("ul"); if (ul && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: cur.offsetLeft - 40, behavior: "smooth" }); }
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
