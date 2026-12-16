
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
  const ALLVIEWS = { details: { card: "Confirm details", sub: "Pre-filled from HR" }, base: { card: "Base policy", sub: "Sum insured and top-up" }, family: { card: "Dependants", sub: "Members on the policy" },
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
          <p class="p-inherit">A top-up covers the same members as your base policy. You can’t add or remove them in the top-up.</p>
          <div class="p-collapse${S.topOn ? " open" : ""}" style="background:var(--p-grey)"><div><div class="p-topup"><div><h5>Increase your cover</h5><input type="range" class="p-range" id="${root.id}-top" min="1" max="4" step="1" value="${Math.max(1, S.top)}" aria-label="Top up amount" aria-valuetext="${lac(TOP[Math.max(1, S.top)])}"><div class="p-ticks">${TOP.slice(1).map((v, i) => `<span data-i="${i + 1}">${lac(v)}</span>`).join("")}</div></div>
            <div><div class="p-kv">Coverage <b class="pCovTop">${inr(top())}</b></div><div class="p-kv">Premium <b class="pTopP">${inrU(topP())}</b></div><p class="p-rate"${pending() ? "" : " hidden"}>Only the 3 Lac rate appears in the design-file screens.</p></div></div></div></div></div>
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
      review: () => { const K = k => keys.indexOf(k), rows = [["Base", ["Self", ...S.members].join(", "), inr(S.si), "₹0", K("family")], ["Top up", S.topOn ? ["Self", ...S.members].join(", ") : "–", S.topOn ? inr(top()) : "–", S.topOn ? inrU(topP()) : "–", K("base")],
            ["Parental", S.parental ? "Father, Mother" : "–", S.parental ? inr(PAR_SI) : "–", S.parental ? inr(PAR_P) : "–", K("extra")], ...(flexOn().length ? flexOn().map(f => ["Flex · " + f.name.split(":")[0], "Base members", "–", inr(f.p), K("extra")]) : [["Flex", "–", "–", "–", K("extra")]])];
        return `<div class="p-review"><h4 class="p-rv-h">Sum insured details</h4><table class="p-tbl"><thead><tr><th>Policies opted</th><th>Relation covered</th><th>Cover</th><th>Premium</th><th><span class="vh">Edit</span></th></tr></thead>
          <tbody>${rows.map(r => `<tr${r[1] === "–" ? ' class="off"' : ""}>${r.slice(0, 4).map(c => `<td>${esc(c)}</td>`).join("")}<td><button type="button" class="p-edit" data-go="${r[4]}" aria-label="Edit ${esc(r[0])}">Edit</button></td></tr>`).join("")}</tbody>
          <tfoot><tr><td colspan="3">Total Premium</td><td data-share="prem">${inr(premium())}${pending() ? " + top-up rate" : ""}</td><td></td></tr></tfoot></table></div>`; },
      done: () => `<div class="p-done"><span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17 19 7"/></svg></span><b>Choices submitted</b>
          <dl class="p-done-sum"><div><dt>Total cover</dt><dd data-share="cover">${inr(cover())}</dd></div><div><dt>Members</dt><dd>Self + ${S.members.length}</dd></div><div><dt>Total premium</dt><dd>${inr(premium())}${pending() ? " + top-up rate" : ""}</dd></div></dl>
          <p>Prototype end state. The PRD asks for a confirmation that choices are recorded and emailed; that screen isn't in the design files.</p>${opts.driven ? "" : '<div class="p-done-acts"><button type="button" class="p-btn ghost-d p-reedit">Back to review</button><button type="button" class="p-btn p-restart">Start again</button></div>'}</div>`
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
      $$(".p-edit", v).forEach(b => b.addEventListener("click", () => { S.submitted = false; go(+b.dataset.go, -1); }));
      const re = q(".p-reedit"); if (re) re.addEventListener("click", () => { S.submitted = false; S.step = keys.length - 1; render(-1); });
      const rs = q(".p-restart"); if (rs) rs.addEventListener("click", () => { S.submitted = false; S.step = 0; render(-1); });
    }
    next.addEventListener("click", () => { if (S.step === keys.length - 1) { S.submitted = true; render(1); } else go(S.step + 1); });
    back.addEventListener("click", () => go(S.step - 1));
    cards.forEach(c => c.addEventListener("click", () => { const i = +c.dataset.i; if (opts.driven) return; if (i <= S.step || (i === S.step + 1 && !next.disabled)) { S.submitted = false; go(i); } }));
    render(); addEventListener("resize", () => layoutCards(false));
    root.__go = i => { if (i <= S.step || S.submitted || keys[S.step] !== "details" || S.confirmed) { S.submitted = false; go(i); } };
    return { reset() { Object.assign(S, { step: 0, confirmed: !!opts.confirmed, si: SI[0], topOn: true, top: 2, members: ["Spouse", "Child 1"], parental: false, flex: {}, submitted: false }); render(-1); }, go(i) { S.submitted = false; if (i > 0 && !S.confirmed) { if (S.step !== 0) go(0); else render(); const c = $(".p-confirm", root); c && c.focus({ preventScroll: true }); return; } if (i === S.step) render(); else go(i); }, state: snap };
  }

  /* ================= PAGE · v19: sticky section rail, labelled blocks, evidence → decision → product ================= */
  const pad = n => String(n).padStart(2, "0");
  const img = (src, alt) => `<img src="${src}" alt="${esc(alt)}" loading="lazy" draggable="false">`;
  const win = inner => `<div class="mk-plate"><div class="mk-win"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div>${inner}</div></div>`;
  const shot = (src, alt, cap, cls = "", hb = []) => `<figure class="ed-shot ${cls}">${win(`<div class="ed-fr">${img(src, alt)}${hb.map((b, i) => `<span class="x-hlb" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%;--i:${i}" aria-hidden="true"></span>`).join("")}</div>`)}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  const tag = t => `<span class="ed-tag">${t}</span>`;
  const st = t => `<em class="ed-st ed-st-${t.toLowerCase()}">${t}</em>`;
  /* a section: sticky rail (number, name, index of its blocks) + one content column */
  const rail = (id, n, name, items, extra = "") => `<aside class="ed-rail2" aria-label="${esc(name)}: contents"><p class="ed-rn">${n}</p><p class="ed-rname">${name}</p>
      ${items.length ? `<ol class="ed-rix">${items.map((t, i) => typeof t === "string" ? `<li><a href="#${id}-${i}" data-b="${id}-${i}"><span>${String.fromCharCode(65 + i)}</span>${t}</a></li>` : `<li><a href="#${t.p}" data-p="${t.p}">${t.t}</a></li>`).join("")}</ol>` : ""}${extra}</aside>`;
  const block = (id, i, label, inner, status = "") => `<div class="ed-block" id="${id}-${i}"><p class="ed-bl"><span>${String.fromCharCode(65 + i)}</span>${label}${status ? st(status) : ""}</p>${inner}</div>`;
  const intro = (h, lede) => `<header class="ed-mh"><h2 data-r>${h}</h2>${lede ? `<p class="ed-lede" data-r>${lede}</p>` : ""}</header>`;
  const nx = () => "";
  /* tabs: one frame, several states; data-auto plays them when the component fills the screen */
  const tabs = (id, auto, items) => `<div class="ed-tabs" id="${id}" data-auto="${auto}"><div class="ed-tabs-l" role="tablist">${items.map((t, i) => `<button type="button" role="tab" id="${id}-t${i}" aria-controls="${id}-p${i}" aria-selected="${!i}"><span>${t.k}</span>${t.l}</button>`).join("")}<span class="ed-tabs-bar" aria-hidden="true"><i></i></span></div>
      <div class="ed-tabs-p">${items.map((t, i) => `<div role="tabpanel" id="${id}-p${i}" aria-labelledby="${id}-t${i}"${i ? " hidden" : ""}>${t.c}</div>`).join("")}</div></div>`;
  const sec = (id, cls, railHTML, body) => `<section class="ed-s ed-sec ${cls}" id="${id}"><div class="wrap ed-grid">${railHTML}<div class="ed-main">${body}</div></div></section>`;

  const PINS = [[52, 25, "The same wall of tables, per plan", 4], [58, 31, "Cover and price in separate columns", 2], [22, 44, "Family re-entered under each plan", 3], [38, 86, "Lock-in rules buried above Confirm", 1]];
  const F = [
    { h: "Rules sat far from the choices", e: "img/op16-notes.jpg", a: "Old portal notes: lock-in, exit and premium rules listed in a block above the Confirm button.", o: "The parents’ lock-in (leave parental cover, a top-up or flex and you can never re-join) sat in a login pop-up and a block of notes above Confirm, not beside the choices it governs.",
      ev: "Original portal: the login pop-up, where it’s bullet 3 of 6, and the notes block. PRD §2.7: notes and declarations are set per section, per company.", m: "The one choice employees can’t undo was explained before or after they made it, never at it.", d: 1, i: "Put each rule at the step it governs." },
    { h: "Cost appeared apart from cover", e: "img/op16-total.jpg", a: "Old portal: one Total Premium line at the bottom of the page.", o: "Each plan’s premium sat in its own table; one Total Premium line appeared at the bottom, after every choice.",
      ev: "Original portal: a premium column per plan and a single total. PRD §2.5: choosing a top-up changes the premium, and the total stays on screen.", m: "In the PRD’s example the employer pays for base cover and the employee pays for the top-up. Judging a top-up means seeing the extra cover and its price together.", d: 2, i: "Show cover and price beside each choice." },
    { h: "The same family, entered twice", e: "img/op16-elig.jpg", a: "Old portal: plan type, member coverage and a family member entered under the parental plan.", o: "Parents entered under the parental plan were entered again under its super top-up. Who a plan covers was picked from a Member Coverage dropdown (e.g. Single Parent); no member limit appears on this screen.",
      ev: "Original portal: the parental plan and its super top-up, each with its own member rows. PRD §2.5: top-up members come from the base policy and can’t be added or removed there; covered relations and the member limit are shown up front.", m: "A top-up covers the same people as its plan, so asking for them again was work with no decision in it, and a chance for the two lists to differ.", d: 3, i: "Enter family once; offer only covered relations, counted." }];
  const D = [
    { f: "F1", h: "Show the lock-in rule before anyone chooses cover", d: "Give the lock-in its own confirmation on the welcome page, before any cover is chosen.", s: "A checkbox, with the full wording behind View condition. Save and proceed stays off until it’s ticked.", w: "The one rule that can’t be undone is read on purpose, before the choices it affects.",
      v: `<div class="ed-ba x-sbs">${shot("img/op16-popup.jpg", "Original: the login pop-up, where the parents' lock-in is one of six bullets.", `${tag("Original")}The lock-in, bullet 3 of 6 in a login pop-up`, "", [[9, 44.5, 50, 5], [6.5, 63, 50, 5.5]])}${shot("img/fg16-welcome2.jpg", "Redesign: the welcome page, with the lock-in as its own confirmation before Save and proceed.", `${tag("Redesign")}The lock-in, confirmed on its own`, "", [[6.5, 62.6, 46, 5.5]])}</div>` },
    { f: "F2", h: "Show cover and premium side by side", d: "Put cover and price in one panel.", s: "A top-up slider, Nil to 5 Lac, with coverage and premium beside it, then Base + Top Up = Total Coverage. The yearly total stays in the footer.", w: "They see what a top-up adds and what it costs at the moment they choose it, not at the end.",
      v: `<div class="ed-sum ed-asm" aria-label="From the redesign: ₹5L base plus ₹3L top-up equals ₹8L total cover, ₹4,500 premium."><span><b>₹5L</b>base</span><i>+</i><span><b>₹3L</b>top-up</span><i>=</i><span class="t"><b>₹8L</b>cover</span><span class="p"><b>₹4,500</b>top-up premium</span></div>
        <div class="ed-ba x-sbs">${shot("img/op16-cost3.jpg", "Original: a sum-insured row with its premium, then a separate super top-up table with its own premiums.", `${tag("Original")}Sum insured and top-up in separate tables, each with its own premium`, "", [[4, 16, 92, 10], [4, 30, 92, 19.5]])}${shot("img/fg16-topup2.jpg", "Redesign: sum insured, then the top-up slider with coverage and premium beside it, then base + top-up = total coverage.", `${tag("Redesign")}Sum insured and top-up in one panel, with the total`, "", [[6, 17.5, 91, 7], [7, 36.5, 89, 26], [6, 67, 91, 16]])}</div>` },
    { f: "F3", h: "Only offer family members the policy covers", d: "One dependants list that offers only covered relations, counted against the limit.", s: "The Relation dropdown lists eligible relations only and drops each one once used; “Members: 2 of 3 added” sits above. At the limit, Add turns off and says why, and the top-up panel says it covers the same members.", w: "Family is entered once, nobody types in a relation the policy won’t take, and the limit is visible before it’s reached.",
      v: `<div class="ed-ba x-sbs">${shot("img/op16-family2.jpg", "Original: the same parents entered under the parental plan and again under its super top-up.", `${tag("Original")}The same parents, entered twice`, "", [[1, 14, 97, 12.5], [1, 65, 97, 16]])}${shot("img/fg16-members.jpg", "Redesign: one Add Dependants list, with eligible relations offered and Members: 2 of 3 added.", `${tag("Redesign")}One dependants list, counted 2 of 3`, "", [[7, 3, 89.5, 71]])}</div>` },
    { f: "F1–F3", x: 1, h: "One flow that adapts to each company's rules", d: "One set of steps; each difference is a setting, stated on screen.", s: "Each optional policy lists who it covers and how many, e.g. Self + 2 Dependants. Integrated flex reads “Add top up to unlock flex” until a top-up is chosen.", w: "The steps are the same whatever the company; what differs is written on the card, not found out later.",
      v: `<div class="ed-logic ed-asm" aria-label="If a top-up is selected, integrated flex unlocks; if not, it stays locked with the message Add top up to unlock flex."><span class="q">Top-up?</span><span><i class="y">Yes</i>Flex unlocks</span><span><i class="n">No</i>“Add top up to unlock flex”</span></div>
        <div class="ed-ba x-sbs">${shot("img/op16-elig.jpg", "Original: a plan-option picker, then each plan as its own block of tables.", `${tag("Original")}Pick a plan option, then a separate block per plan`, "", [[1, 0, 98, 9.5], [1, 13, 98, 4.5]])}${shot("img/fg16-optional.jpg", "Redesign: parental, parent-in-law and sibling policies, each listing its eligible relations.", `${tag("Redesign")}Each policy lists who it covers`, "", [[9, 19.5, 87, 10.5], [9, 52.5, 87, 10.5], [9, 85.5, 87, 10]])}</div>` }];
  const LS = [["A rule belongs at the decision it governs.", "So the lock-in moved from a login pop-up to its own confirmation, before any cover is chosen."],
    ["Price is part of the choice.", "So cover, top-up and premium sit in one panel, and the running total stays on screen."],
    ["Show limits before they’re hit.", "So only covered relations are offered, with a live count against the member limit."],
    ["Variation is a setting, not a screen.", "So one set of steps serves 72 client companies; differences, like flex needing a top-up, are configured."]]

  /* v26 · Framer-style layout in the product's own colours */
  const H = (n, k, h, sub = "") => `<header class="x-head"><p class="x-eye" data-r><span>${n}</span>${k}</p><h2 class="x-h2" data-r>${h}</h2>${sub ? `<p class="x-sub" data-r>${sub}</p>` : ""}</header>`;
  const hl = t => `<b class="x-hl">${t}</b>`;
  const L3 = i => String.fromCharCode(65 + i);
  const bl = (sec, i, label, status = "") => `<p class="x-bl" id="${sec}-b${i}"><span>${L3(i)}</span>${label}${status ? `<em class="ed-st ed-st-${status.toLowerCase()}">${status}</em>` : ""}</p>`;
  const ix = (sec, labels) => labels.length < 2 ? "" : `<nav class="x-ix" aria-label="In this section">${labels.map((l, i) => `<a href="#${sec}-b${i}" data-b="${sec}-b${i}"><span>${L3(i)}</span>${l}</a>`).join("")}</nav>`;

  /* 01 hero band */
  const s1 = `<section class="x-hero" id="overview"><div class="x-grid-bg" aria-hidden="true"></div><div class="wrap x-hero-in">
      <div class="x-hero-t">
        <p class="x-eye x-eye-l" data-h="meta"><span>01</span>Case study · 12 min read</p>
        <h1 class="x-h1" aria-label="Pre-Enrolment Portal"><span class="ln"><span data-h="line">Pre-</span></span><span class="ln"><span data-h="line">Enrolment</span></span><span class="ln x-ind"><span data-h="line">Portal</span></span></h1>
        <p class="x-lead" data-h="copy">Where employees choose health cover for themselves and their family, once a year. I redesigned the journey so every rule, limit and cost appears at the choice it affects.</p>
      </div>
      <div class="x-hero-v">
        <div class="ed-fan">${[["fg-card-base.jpg", "Base Policy step card", 1], ["fg-card-optional.jpg", "Optional Policies step card", 3], ["fg-card-flex.jpg", "Flex Benefits step card", 3]].map((c, i) => `<button type="button" class="ed-card c${i}" data-go="${c[2]}" data-cursor="Open" aria-label="${c[1]}: open this step in the prototype">${img("img/" + c[0], c[1])}</button>`).join("")}
          <span class="x-chip k0">Lock-in, first</span><span class="x-chip k1">Price beside cover</span><span class="x-chip k2">Members: 2 of 3</span></div>
      </div>
      <dl class="x-meta" data-h="copy"><div><dt>Role</dt><dd>Product designer</dd></div><div><dt>Team</dt><dd>2 PMs, engineering</dd></div><div><dt>Built at</dt><dd>Bajaj Finserv Health · Vidal Health TPA</dd></div><div><dt>Clients</dt><dd>72 companies, incl. Zepto and Everest Group</dd></div></dl>
    </div></section>`;

  /* stats row: 2 of 72 companies */
  const s1b = `<section class="x-stats" aria-label="The numbers, in short"><div class="wrap x-stats-g">
      <div class="x-stats-l" data-r><p>The portal in use: enrolment at</p><h2><b>2</b> of <b>72</b> client companies</h2><a href="#numbers" data-cursor="Read">Method and caveats →</a></div>
      <dl class="x-stats-n">
        <div data-r><dt>82.9%</dt><dd>of 6,247 employees submitted<small>Zepto</small></dd></div>
        <div data-r><dt>88.9%</dt><dd>of 612 employees submitted<small>Everest Group</small></dd></div>
        <div data-r><dt>1,121</dt><dd>of 5,179 who submitted chose a paid add-on<small>Zepto</small></dd></div>
        <div data-r><dt>485</dt><dd>of 544 who submitted added parents or in-laws<small>Everest Group</small></dd></div>
      </dl></div></section>`;

  /* problem | approach */
  const s1c = "";

  /* 02 why */
  const s2 = `<section class="x-s" id="why"><div class="wrap">
      ${H("02", "The why", "A year of family cover, decided on one long page of tables", "What the original portal asked of employees, and the problem that follows.")}
      ${bl("why", 0, "The original portal", "Observed")}
      <div class="x-panel x-why" data-r>
        <figure class="ed-annot">${win(`<div class="ed-port" tabindex="0" aria-label="Original portal, scrollable"><div class="ed-annot-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables for each plan, a block of notes and a Confirm button.")}${PINS.map((p, i) => `<button type="button" class="pin" data-pin="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-label="Issue ${i + 1}: ${esc(p[2])}">${i + 1}</button>`).join("")}</div></div>`)}<figcaption>The original portal. Details blurred. <button type="button" class="x-zbtn" data-zoom="why">Enlarge</button></figcaption></figure>
        <ol class="ed-pins x-issues">${PINS.map((p, i) => `<li data-pin="${i}" tabindex="0" data-cursor="Show"><span class="pin">${i + 1}</span>${p[2]}<a class="x-pin-d" href="#d${p[3]}">→ D${p[3]}</a></li>`).join("")}</ol>
      </div>
      ${bl("why", 1, "The problem")}
      <div class="x-prob-p" data-r>
        <h2 class="x-pbig">Employees had to choose health benefits without an easy way to understand <mark class="x-mk">all the rules behind their choices</mark>.</h2>
        <p class="x-psub">They needed to choose their health cover, add eligible family members and select optional benefits. But each choice could come with different <b>eligibility rules</b>, <b>member limits</b> or <b>dependencies on other selections</b>.</p>
        <p class="x-eye x-p3h">What the original portal showed · seen in the audit</p>
        <ol class="x-p3">
          <li><a href="#f1" data-cursor="See F1"><span>01 · Rule shown at login</span><b>Leave parental cover, a top-up or flex, and you can never re-join. This was bullet 3 of 6 in a login pop-up.</b><em>Finding F1 →</em></a></li>
          <li><a href="#f2" data-cursor="See F2"><span>02 · Price apart from cover</span><b>Each plan’s premium sat in its own column; the only total was at the bottom.</b><em>Finding F2 →</em></a></li>
          <li><a href="#f3" data-cursor="See F3"><span>03 · Family entered twice</span><b>Parents entered under the parental plan were entered again under its top-up.</b><em>Finding F3 →</em></a></li>
        </ol>
        <p class="x-p3n"><b>Also designed for, from the PRD rather than the audit:</b> member limits, flex that needs a top-up, and rules that differ by company.</p>
      </div>
      <div class="x-gl" data-r><p class="x-eye">The terms, in plain words</p><dl>${[["Sum insured", "The most a policy pays out in a year, e.g. ₹5,00,000."], ["Floater", "One sum insured shared by everyone on the policy, not a separate amount each."], ["Dependant", "A family member covered under the employee’s policy."], ["Top-up", "Extra cover on top of the base sum insured, at an extra premium."], ["Premium", "The yearly price of a policy or add-on."], ["Flex benefit", "An optional add-on to the base policy, like doubling the room-rent limit, priced on its own."], ["Lock-in", "A rule that once you leave a cover, you can’t re-join it."]].map(t => `<div><dt>${t[0]}</dt><dd>${t[1]}</dd></div>`).join("")}</dl></div>
      <div class="x-hmw2" data-r><p class="x-eye">The design challenge</p><p>Make these rules clear at the moment of choice, so employees could complete enrolment with a clear understanding of what they were selecting.</p></div>
      <div class="x-appr" data-r><p class="x-eye">The approach</p><p>Bring each <b class="x-hl">rule</b>, <b class="x-hl">limit</b> and <b class="x-hl">price</b> to the choice it affects, in one flow that every client company configures.</p></div>
    </div></section>`;

  /* 03 how: band with a white panel */
  const s3 = `<section class="x-s x-band" id="how"><div class="wrap">
      ${H("03", "The how", "What the audit found, and what each finding led to", "A screen-by-screen review of the original portal, checked against the PRD’s rules. These findings are qualitative: no interviews, usability tests or support-ticket analysis were run. The enrolment reports are quantitative, and sit in The numbers.")}
      ${bl("how", 0, "Findings: evidence, observation, why it mattered, decision", "Observed")}
      <div class="x-panel x-white" data-r>${tabs("finds", "6000", F.map((f, i) => ({ k: `F${i + 1}`, l: f.h, c: `<div class="ed-find" id="f${i + 1}"><div><p class="x-k">Evidence · original portal</p>${shot(f.e, f.a, "", "x-zm")}</div><dl class="ed-efi-r x-fd"><div><dt>Evidence</dt><dd>${f.ev}</dd></div><div><dt>Observation</dt><dd>${f.o}</dd></div><div><dt>Why it mattered</dt><dd>${f.m}</dd></div><div><dt>Led to</dt><dd><a href="#d${f.d}">D${f.d} · ${f.i}</a></dd></div></dl></div>` })))}</div>
    </div></section>`;


  /* 04 the process */
  const JSTEPS = ["Confirm details", "Base policy", "Dependants", "Optional & flex", "Review"];
  const RULES = [
    { r: "Leave parental cover, a top-up or flex, and you can never re-join", q: "Whether to keep cover for parents", w: 0, s: "Its own confirmation on the welcome page, before any cover is chosen, with the full wording behind View condition. Save and proceed stays off until it’s ticked.", e: "Original portal pop-up, the client’s policy wording · PRD §2.7, declarations per section", st: ["Design file", "Prototype"], im: "fg16-welcome2.jpg", b: [[6.5, 62.6, 46, 5.5]] },
    { r: "Only relations the policy covers can be added, and each relation only once", q: "Who to add to the policy", w: 2, s: "Each policy lists its eligible relations. The Relation dropdown offers only those, and drops one once it’s used.", e: "PRD §2.5 · base policy and parental policy dependants", st: ["PRD", "Design file", "Prototype"], im: "fg16-members.jpg", b: [[11, 40.5, 18.5, 14.5]] },
    { r: "Each policy has a member limit: self plus 3, 5 or 7", q: "How many family members to cover", w: 2, s: "A live count, “Members: 2 of 3 added”. At the limit, Add Another Member turns off and says why.", e: "PRD §2.5 · max dependants, an added-vs-max counter, Add disabled at the limit", st: ["PRD", "Design file", "Prototype"], im: "fg16-members.jpg", b: [[79.5, 8, 11.5, 3.2], [9.4, 66, 14.8, 5]] },
    { r: "Top-up members come from the base policy and can’t be added or removed there", q: "Whether to add a top-up, knowing who it covers", w: 1, s: "Beside the top-up choice: the top-up covers the same members as base, and they can’t be added or removed there. Review lists them on both rows.", e: "PRD §2.5 · top-up: “You can’t add or remove base policy dependents in top-up policy”", st: ["PRD", "Prototype"], im: "", b: [] },
    { r: "A top-up changes total cover and the premium", q: "How much extra cover to buy", w: 1, s: "A slider, Nil to 5 Lac, with coverage and premium beside it, then Base + Top Up = Total Coverage.", e: "PRD §2.5 · sum insured shown as Base (x) + Top-up (y); the premium changes with it", st: ["PRD", "Design file", "Prototype"], im: "fg16-topup2.jpg", b: [[7.5, 37.5, 82, 24.5], [5.5, 67.5, 89, 15.5]] },
    { r: "Integrated flex depends on a top-up", q: "Whether to add flex benefits", w: 3, s: "Without a top-up the section reads “Add top up to unlock flex” and its toggles are off. With one, each option can be chosen at its price.", e: "", st: ["PRD", "Design file", "Prototype"], im: "fg16-flexlock.jpg", b: [[10.5, 13, 16.5, 3.8], [85.5, 23, 5.5, 52]] },
    { r: "The total premium updates with every choice", q: "What it all costs", w: -1, s: "A sticky Total Premium, yearly, in the footer of every step; selecting it opens Sum insured details.", e: "PRD §2.5 · premium summary, a sticky component across the portal", st: ["PRD", "Design file", "Prototype"], im: "fg16-flexlock.jpg", b: [[70, 92.5, 23.5, 5.5]] },
    { r: "Choices are reviewed before final submission", q: "Whether everything is right before submitting", w: 4, s: "A summary of every policy, who it covers, cover and premium. Each row has Edit, and Submit ends on a summary.", e: "PRD §2.6 · review & submit", st: ["PRD", "Design file", "Prototype"], im: "j-review.jpg", b: [[68.5, 1, 31, 98]] },
    { r: "Relations, limits, plans and dependencies differ by company", q: "None directly: each employee sees only their company’s set-up", w: -1, s: "One set of steps. Each policy card states who it covers and how many, from configuration.", e: "PRD abstract and §2.4–2.5 · personalisation module, configured per company", st: ["PRD", "Design file"], im: "fg16-optional.jpg", b: [[8.5, 21, 86, 8], [8.5, 54, 86, 8]] }];
  const stp = t => `<em class="ed-st ed-st-${t.toLowerCase().replace(/\s+/g, "")}">${t}</em>`;
  const SIGN = [["Sign in", "pr-signin", "Username and password, with Forgot Password on the same screen."], ["One-time code", "pr-otp", "A code sent to the masked phone and email, with Resend."], ["Wrong code", "pr-otp-error", "The error sits under the boxes it’s about, and Resend stays one tap away."], ["Set new password", "pr-newpass", "First login, or after a reset."]];
  const AUD = [
    { t: "Rules sat far from the choices", ev: "The login pop-up and the notes block above Confirm", x: "Lock-in and exit rules in a block of notes above Confirm.", b: [[1, 76, 98, 22]], o: "Lock-in and exit rules lived in a login pop-up and a block of notes above Confirm.", p: "Put each rule at the step it governs", u: "The lock-in gets its own confirmation, before any cover is chosen.", before: "img/op16-popup.jpg", bc: "The lock-in, bullet 3 of 6 at login", after: "img/fg16-welcome2.jpg", ac: "Confirmed on its own" },
    { t: "Cost appeared apart from cover", ev: "The premium column of each plan, and the single total", x: "Each plan’s premium in its own column; one total near the end.", b: [[50, 29.6, 31, 4], [64.5, 36.5, 17.5, 5.5], [48, 73.9, 50, 2.6]], o: "Each premium sat in its own table; the total appeared once, after every choice.", p: "Show cover and price together", u: "Base + top-up = total cover, with the premium beside the slider.", before: "img/op16-cost3.jpg", bc: "Separate tables, separate premiums", after: "img/fg16-topup2.jpg", ac: "One panel, with the total" },
    { t: "The same family, entered twice", ev: "The parental plan’s member rows, and its super top-up’s", x: "Parents typed under the parental plan, then again under its top-up.", b: [[1, 25.8, 98, 3.6], [1, 41.6, 98, 4.8]], o: "The same parents were entered under the plan and again under its top-up.", p: "Enter family once, and offer only who the policy covers", u: "One dependants list of covered relations, counted against the limit; the top-up covers the same members.", before: "img/op16-family2.jpg", bc: "The same parents, twice", after: "img/fg16-members.jpg", ac: "One list, counted 2 of 3" }];
  const PATH = [["Confirm details", "D1 · lock-in confirmed first"], ["Base policy", "D2 · cover and price together"], ["Dependants", "D3 · covered relations, 2 of 3"], ["Optional & flex", "D4 · flex locked without a top-up"], ["Review", "Every premium in one breakdown"]];
  const sP = `<section class="x-s" id="process"><div class="wrap">
      ${H("04", "The process", "How the rules became screens", "First, every policy rule was mapped to the step where it applies. Then each step got one decision, the screens were refined, and the steps were joined into one journey.")}
      ${bl("process", 0, "Map every rule to the step it governs")}
      <p class="x-rx-key">Each rule, the decision it affects, the step where it applies, and how the screen handles it. Select a rule to see it on screen.</p>
      <div class="x-rx">
        <ol class="x-rx-l">${RULES.map((r, i) => `<li class="x-rx-r" data-k="${i}"><p class="x-rx-k"><span>R${i + 1}</span><em>${r.w < 0 ? "Every step" : `${r.w + 1} · ${JSTEPS[r.w]}`}</em></p>
          <button type="button" class="x-rx-t" aria-controls="rx-v" data-cursor="Show">${r.r}</button>
          <dl><div><dt>Employee decision</dt><dd>${r.q}</dd></div><div><dt>Design response</dt><dd>${r.s}</dd></div></dl></li>`).join("")}</ol>
        <aside class="x-rx-v" id="rx-v" aria-label="The rule on screen"><div class="x-rx-sticky">
          <ol class="x-rx-j" aria-hidden="true">${JSTEPS.map((t, i) => `<li data-s="${i}"><span>${i + 1}</span>${t}</li>`).join("")}</ol>
          <div class="mk-win"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="x-rx-stage">${RULES.map((r, i) => r.im ? `<div class="x-rx-sh" data-k="${i}">${img("img/" + r.im, "Redesign screen for rule R" + (i + 1) + ": " + r.r)}${r.b.map((b, j) => `<span class="x-hlb" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%;--i:${j}" aria-hidden="true"></span>`).join("")}</div>` : `<div class="x-rx-sh x-rx-none" data-k="${i}"><p><b>Shown beside the top-up choice.</b>Try it in the prototype below: the base policy step, under “Do you want to opt top up?”</p></div>`).join("")}</div></div>
          <p class="x-rx-cap"><b>R1</b>${RULES[0].r}</p></div></aside>
      </div>
      ${bl("process", 1, "One decision per step")}
      <div class="x-cards3" data-r>${[["fg-card-base.jpg", "Base policy", "Sum insured and top-up"], ["fg-card-optional.jpg", "Optional policies", "Parental, in-law, sibling"], ["fg-card-flex.jpg", "Flex benefits", "Standalone flex options"]].map((c, i) => `<figure><div class="x-c3i">${img("img/" + c[0], c[1] + " step card, from the design file")}</div><figcaption><b>${c[1]}</b>${c[2]}</figcaption></figure>`).join(`<span class="x-c3a" aria-hidden="true">→</span>`)}</div>
      <p class="x-note">Each step opens with a card naming the one decision it holds; the cards stack so the reader sees where they are in the journey.</p>
      ${bl("process", 2, "Iterate", "Design file")}
      <div class="x-iter" data-r>${shot("img/pr-early.jpg", "Earlier version of the base policy step: the sum insured and top-up controls in a dark teal panel.", `${tag("Earlier")}Top-up controls in a dark teal panel`)}${shot("img/pr-final.jpg", "Final version: the same controls on a light grey panel, so the slider, coverage and premium read first.", `${tag("Final")}Light panel: slider, coverage and premium lead`)}</div>
      <p class="x-note">Same content, same order. The final drops the heavy panel so the numbers being chosen carry the weight, and adds helper text under “Increase your cover”.</p>
      ${bl("process", 3, "From evidence to journey")}
      <div class="x-ev" id="ev">
        <article class="x-ch" data-ch="1"><p class="x-chn"><span>01</span>Understand the problem</p>
          <h3 class="x-chh">Several connected insurance decisions, made once a year, in a short window.</h3>
          <ol class="x-tasks">${["Confirm details", "Choose cover and a top-up", "Add family", "Add optional policies and flex", "Review and submit"].map((t, i) => `<li style="--i:${i}"><span>${i + 1}</span>${t}</li>`).join("")}</ol>
          <p class="x-chp">Each choice depends on rules, eligibility and cost. In the existing portal, those three were rarely where the choice was made.</p></article>

        <article class="x-ch" data-ch="2"><p class="x-chn"><span>02</span>Investigate the existing portal <em class="ed-st ed-st-observed">Original</em></p>
          <h3 class="x-chh">A screen-by-screen review, checked against the PRD’s rules.</h3>
          <div class="x-aud">
            <ol class="x-aud-l" role="tablist" aria-label="Findings on the original portal">${AUD.map((f, i) => `<li><button type="button" role="tab" aria-selected="${!i}" data-f="${i}" aria-controls="aud-port"><span>F${i + 1}</span><b>${f.t}</b><em>${f.x}</em></button></li>`).join("")}</ol>
            <figure class="x-aud-f">${win(`<div class="x-aud-port" id="aud-port" tabindex="0" aria-label="Original portal, scrollable"><div class="x-aud-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables per plan, a block of notes and a Confirm button.")}${AUD.map((f, i) => f.b.map(bx => `<span class="x-aud-b" data-f="${i}" style="left:${bx[0]}%;top:${bx[1]}%;width:${bx[2]}%;height:${bx[3]}%"><i>F${i + 1}</i></span>`).join("")).join("")}</div></div>`)}<figcaption>Original portal. Select a finding to highlight it. Details blurred. <button type="button" class="x-zbtn" data-zoom="aud">Enlarge</button></figcaption></figure>
          </div></article>

        <article class="x-ch" data-ch="3"><p class="x-chn"><span>03</span>Translate findings into decisions</p>
          <h3 class="x-chh">Evidence, then observation, then the decision and how the interface responds.</h3>
          ${tabs("trans", "9000", AUD.map((f, i) => ({ k: `F${i + 1} → D${i + 1}`, l: f.p, c: `<div class="x-tr"><ol class="x-tr-s x-tr-4"><li><span>Evidence</span>${f.ev}</li><li><span>Observation</span>${f.o}</li><li><span>Decision</span>${f.p}</li><li><span>Interface response</span>${f.u}</li></ol><a class="x-tr-go" href="#d${i + 1}" data-cursor="See D${i + 1}">See the original and the redesign side by side · The design, D${i + 1} <span aria-hidden="true">→</span></a></div>` })))}
          <p class="x-note">D4, one flow configured per company, runs across all three; see The design.</p></article>

        <article class="x-ch" data-ch="4"><p class="x-chn"><span>04</span>Bring the experience together</p>
          <h3 class="x-chh">Each decision lands on one step of a single journey.</h3>
          <div class="x-path" id="xpath"><svg class="x-path-svg" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path class="x-path-bg" d="M20 20 H980"/><path class="x-path-fg" d="M20 20 H980" pathLength="1"/></svg>
            <ol class="x-path-n">
              <li class="pre"><span>–</span><b>Sign-in</b><small>Before enrolment; not rebuilt in the prototype</small></li>
              ${PATH.map((n, i) => `<li><button type="button" data-go="${i}" data-cursor="Try"><span>${i + 1}</span><b>${n[0]}</b><small>${n[1]}</small></button></li>`).join("")}
            </ol></div>
          <p class="x-note">Select a step to open it in the working prototype below. Prices and limits there come from the redesigned screens; names are illustrative.</p></article>
      </div>
    </div></section>`;

  /* 04 design */
  const s4 = `<section class="x-s" id="design"><div class="wrap">
      ${H("05", "The design", "Three findings. Four design decisions.", "D1–D3 each answer one finding; D4, configuration, runs across all three. Drag the handle to compare the original with the redesign.")}
      ${bl("design", 0, "Decisions: original and redesign", "Shipped")}
      <div class="x-panel" data-r>${tabs("decs", "8000", D.map((d, i) => ({ k: `${d.x ? "F1–F3" : d.f} → D${i + 1}`, l: ["Rules first", "Cost beside cover", "Family limits", "Configuration"][i], c: `<article class="ed-dec2" id="d${i + 1}"><p class="ed-dec2-k">${d.x ? "Cross-cutting · supports F1–F3" : "Answers " + d.f}${st("Shipped")}</p><h3>${d.h}</h3>
        <div class="ed-dec2-g"><dl class="x-d3"><div><dt>What needed solving${d.x ? " · PRD" : " · " + d.f}</dt><dd>${d.x ? "Each company sets its own policies, relations, limits and dependencies; the PRD makes them configurable per company." : F[+d.f[1] - 1].o}</dd></div><div><dt>Why this decision</dt><dd><b>${d.d}</b> ${d.w}</dd></div><div><dt>How the interface responds</dt><dd>${d.s}</dd></div></dl><div class="ed-dec2-v">${d.v}</div></div></article>` })))}</div>
    </div></section>`;

  /* 05 experience: the step heading follows the prototype */
  const STEPS = [["Confirm details", "Details arrive pre-filled from HR. The parents’ lock-in can’t be undone, so it’s confirmed here, before any cover is chosen."], ["Base policy", "A top-up adds cover and a premium, so both sit beside the slider, and Base + Top Up = Total updates as it moves. The panel says the top-up covers your base members."], ["Dependants", "Only relations the policy covers are offered, each once, with a live count against the limit. At the limit, Add turns off and says why."], ["Optional & flex", "Each optional policy lists who it covers. Integrated flex needs a top-up, so without one it stays locked and says why."], ["Review", "Every policy, member and premium in one table, each with Edit, so mistakes are fixed before submitting. Submit ends on a summary."]];
  const s5 = `<section class="x-s" id="experience"><div class="wrap">
      ${H("06", "The final experience", "Experience", "The redesigned enrolment flow, working. Sign-in isn't rebuilt.")}
      ${ix("experience", ["Try the prototype", "The whole flow, in motion"])}
      ${bl("experience", 0, "Try the prototype", "Interactive")}
      <ol class="x-jr" aria-label="The enrolment journey"><li class="pre"><span>–</span>Sign-in<small>(not rebuilt)</small></li>${["Confirm details", "Base policy", "Dependants", "Optional & flex", "Review"].map((t, i) => `<li class="st"><button type="button" data-go="${i}"><span>${i + 1}</span>${t}</button></li>`).join("")}</ol>
      <div class="x-step" data-r><div><h3 class="x-step-t">${STEPS[0][0]}</h3><p class="x-step-d">${STEPS[0][1]}</p></div><span class="x-step-n">1/5</span></div>
      <div class="x-panel x-proto" data-r>
        <div class="ed-entry"><button type="button" class="ed-go-tour" data-cursor="Play">Watch the guided tour</button><button type="button" class="ed-go-self" data-cursor="Try">Explore it yourself</button><span class="ed-tour"><span class="ed-tour-cap" aria-live="polite">The redesigned flow, playing itself.</span><button type="button" class="ed-tour-btn" aria-pressed="false">Pause</button></span></div>
        <div class="ed-proto"><div class="mk-win"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="ed-proto-app" id="tportal-wrap"><span class="ed-cursor" aria-hidden="true"></span></div></div></div>
        <div class="x-sel ed-sel" aria-label="Your selection, live"><div class="ed-sel-cov"><span>Total cover</span><b class="selCov">₹8,00,000</b></div><div class="ed-sel-row"><span>Members</span><ul class="selMem chips"></ul></div><div class="ed-sel-row"><span>Extras</span><ul class="selExt chips"></ul></div><div class="ed-sel-prem"><span>Total premium</span><b class="selPrem">₹4,500</b><small class="selPend" hidden>+ top-up rate not in the source screens</small></div></div>
      </div>
      <p class="x-note">Illustrative names and personal details. Prices, limits and rules are from the redesigned screens; the 2, 4 and 5 Lac top-up rates aren't shown there, so they stay blank.</p>
      ${bl("experience", 1, "The whole flow, in motion", "Shipped")}
      <div class="x-step x-step-film" data-r><div><h3>The whole flow, in motion</h3><p class="x-step-d">Sign-in to review, as designed. Its premiums (₹10,000 rows, a ₹14,045 total) are placeholders from the design file, not the prototype’s rates.</p></div></div>
      <div class="x-panel" data-r>${win(`<div class="ed-fr"><div class="film-box"><iframe src="img/portal-film.html" title="Pre-Enrolment Portal film: sign-in to review" loading="lazy"></iframe></div></div>`)}</div>
    </div></section>`;

  /* 06 numbers */
  const waffle = (sub, den) => { const n = Math.round(sub / den * 100); return `<div class="x-waf" role="img" aria-label="${n} of every 100 employees submitted">${Array.from({ length: 100 }, (_, i) => `<i class="${i < n ? "on" : ""}" style="--i:${i}"></i>`).join("")}</div>`; };
  const fmt = n => n.toLocaleString("en-IN");
  const dep = (n, d, lab, note = "") => `<div class="x-dep-r"><p><b>${fmt(n)}</b> of ${fmt(d)} ${lab}</p><span class="x-dep-b" role="img" aria-label="${Math.round(n / d * 100)}%" style="--f:${(n / d * 100).toFixed(1)}%"><i></i></span>${note ? `<small>${note}</small>` : ""}</div>`;
  const s6 = `<section class="x-s x-band" id="numbers"><div class="wrap">
      ${H("07", "The numbers", "Who enrolled, and what they chose", "Client context, not the project’s origin: enrolment reports from 2 of the 72 client companies using the portal, each read on its own. Report files dated 30 Sep 2026.")}
      ${ix("numbers", ["By company", "How to read them"])}
      ${bl("numbers", 0, "By company", "Measured")}
      <div class="x-num-g">
        <article class="x-card x-co3" data-r><header><p class="x-co-n">Zepto</p><p class="x-cap">6,247 employees</p></header>
          <div class="x-co3-m">${waffle(5179, 6247)}<div><p class="x-big">82.9%</p><p class="x-cap">submitted their choices</p><p class="x-split"><b>5,179</b> submitted <span>·</span> <b>1,068</b> didn't</p></div></div>
          <div class="x-fact x-dep" data-r><p>What the 5,179 who submitted chose</p>
            ${dep(3102, 5179, "covered at least one family member", "2,077 covered only themselves. The report’s member count is never below 1, so it’s read as including the employee.")}
            ${dep(1121, 5179, "chose at least one paid add-on", "1,631 add-ons in all. Most chosen: personal accident cover for a spouse (583), non-payables fully covered (355), an OPD add-on (290).")}
            <p class="x-cap">Enrolment dates aren’t in this report.</p></div></article>
        <article class="x-card x-co3" data-r><header><p class="x-co-n">Everest Group</p><p class="x-cap">612 employees</p></header>
          <div class="x-co3-m">${waffle(544, 612)}<div><p class="x-big">88.9%</p><p class="x-cap">submitted their choices</p><p class="x-split"><b>544</b> submitted <span>·</span> <b>68</b> didn't</p></div></div>
          <div class="x-fact"><p>Of the 68 who didn't submit</p><div class="x-dots" role="img" aria-label="65 of 68 never logged in">${Array.from({ length: 68 }, (_, i) => `<i class="${i < 65 ? "on" : ""}" style="--i:${i}"></i>`).join("")}</div><p class="x-cap"><b>65</b> never logged in · <b>3</b> logged in but didn't submit</p></div>
          <div class="x-fact x-dep" data-r><p>What the 544 who submitted chose</p>
            ${dep(504, 544, "added at least one dependant", "1,314 dependants in all, across every plan.")}
            ${dep(485, 544, "added parents or parents-in-law", "To a ₹2,00,000 plan that, in this report, covers only parents and in-laws. 131 of them also added its top-up.")}
            ${dep(70, 544, "added a top-up to their own cover", "3 Lac: 22 · 5 Lac: 23 · 7 Lac: 25.")}
            <p class="x-cap">Enrolments timestamped 15–30 Sep 2026.</p></div></article>
      </div>
      ${bl("numbers", 1, "How to read them")}
      <div class="x-card x-read" data-r><ul><li>Shares are of employees who submitted. The reports don’t say who was eligible for each plan, so these aren’t uptake rates.</li><li>Two of 72 companies, read separately. Zepto’s report counts premium per plan, Everest Group’s counts sum insured per person, so the two aren’t compared.</li><li>Observed, with no pre-redesign baseline: not the redesign’s impact. A count, high or low, doesn’t show whether a choice was easy.</li><li>Non-submission shows enrolment wasn’t completed, not why.</li><li>The reports name plans by their own titles and codes, not as “optional policy” or “flex”, so plans are listed as the reports name them. Which ones were flex benefits isn’t recorded.</li></ul>
        <p class="x-foot">Counting. Zepto: one row per employee, 6,247 IDs, no duplicates; an add-on counts when it carries a premium, so a free one wouldn’t appear. Everest Group: one row per covered person; 117 repeated rows (same employee, person, birth date and relation) removed, then counted per employee. <b>Measure next:</b> step-level drop-off, time to complete, eligibility errors, support queries.</p></div>
    </div></section>`;

  /* 07 learnt */
  const s7 = `<section class="x-s" id="learned"><div class="wrap">
      ${H("08", "What I learnt", "Four lessons about designing insurance choices")}
      ${ix("learned", ["Lessons", "Reflection"])}
      ${bl("learned", 0, "Lessons")}
      <ol class="x-ls">${LS.map((l, i) => `<li class="x-card" data-r><span>${pad(i + 1)}</span><h3>${l[0]}</h3><p>${l[1]}</p></li>`).join("")}</ol>
      ${bl("learned", 1, "Reflection")}
      <p class="x-reflect" data-r>Benefits aren’t hard because of too much information, but because it arrives at the wrong moment.</p>
      <footer class="ed-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer>
    </div></section>`;

  $("#page").innerHTML = s1 + s1b + s1c + s2 + s3 + sP + s4 + s5 + s6 + s7;
  const NAV = [["Overview", ["overview"]], ["Why", ["why"]], ["How", ["how"]], ["Process", ["process"]], ["Design", ["design"]], ["Experience", ["experience"]], ["Numbers", ["numbers"]], ["Learnt", ["learned"]]];
  $("#links").innerHTML = NAV.map(g => `<li><a href="#${g[1][0]}">${g[0]}</a></li>`).join("");

  /* mount the prototype; mirror its state into the rail (journey + selection) */
  $("#tportal-wrap").insertAdjacentHTML("afterbegin", portalShell("tportal", ["details", "base", "family", "extra", "review"], "Interactive prototype of the redesigned enrolment flow"));
  const selCov = $(".selCov"), selPrem = $(".selPrem"), selPend = $(".selPend"), selMem = $(".selMem"), selExt = $(".selExt"), jr = $$(".ed-jr li");
  function chips(ul, items) {
    const m = MO(), have = $$("li", ul), keep = new Set(items);
    const first = new Map(have.map(li => [li.dataset.k, li.getBoundingClientRect()]));
    have.forEach(li => { if (!keep.has(li.dataset.k)) { if (m) m.animate(li, { opacity: [1, 0], scale: [1, .8] }, { duration: .18 }).then(() => li.remove()); else li.remove(); } });
    items.forEach(k => { let li = have.find(x => x.dataset.k === k); if (li) { ul.appendChild(li); return; } li = document.createElement("li"); li.dataset.k = k; li.textContent = k; ul.appendChild(li); if (m) m.animate(li, { opacity: [0, 1], scale: [.8, 1] }, { duration: .22, ease: [.22, 1, .36, 1] }); });
    have.forEach(li => { if (!keep.has(li.dataset.k)) ul.appendChild(li); });
    if (m) $$("li", ul).forEach(li => { const a = first.get(li.dataset.k); if (!a) return; const b = li.getBoundingClientRect(); if (a.left !== b.left || a.top !== b.top) m.animate(li, { x: [a.left - b.left, 0], y: [a.top - b.top, 0] }, { duration: .26, ease: [.22, 1, .36, 1] }); });
    ul.classList.toggle("empty", !items.length);
  }
  const portal = mountPortal($("#tportal"), ["details", "base", "family", "extra", "review"], { onChange: s => {
    setNum(selCov, s.cover, inr, true); setNum(selPrem, s.premium, inr, true); selPend.hidden = !s.pending;
    chips(selMem, ["Self", ...s.members]); chips(selExt, [...(s.topOn ? [`Top-up ${lac(s.top)}`] : []), ...(s.parental ? ["Parental policy"] : []), ...s.flex]);
    { const k = s.submitted ? 4 : s.step, t = $(".x-step-t"), n = $(".x-step-n"), d = $(".x-step-d"); if (t && t.textContent !== (s.submitted ? "Submitted" : STEPS[k][0])) { t.textContent = s.submitted ? "Submitted" : STEPS[k][0]; d.textContent = s.submitted ? "Your choices are recorded; Back to review lets you edit them." : STEPS[k][1]; n.textContent = `${k + 1}/5`; const m = MO(); if (m) m.animate([t, d], { opacity: [0, 1], y: [8, 0] }, { duration: .3, ease: [.22, 1, .36, 1] }); } }
    $$(".x-jr li.st").forEach((li, i) => { li.classList.toggle("on", i === s.step && !s.submitted); li.classList.toggle("done", i < s.step || s.submitted); });
    jr.forEach((li, i) => { li.classList.toggle("on", i === s.step && !s.submitted); li.classList.toggle("done", i < s.step || s.submitted); const b = $("button", li); if (i === s.step && !s.submitted) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); }); } });

  /* side rail: section number, name and its A/B/C parts; content moves to the right-hand column */
  const RN = { why: ["02", "The why"], how: ["03", "The how"], process: ["04", "The process"], design: ["05", "The design"], experience: ["06", "The final experience"], numbers: ["07", "The numbers"], learned: ["08", "What I learnt"] };
  Object.entries(RN).forEach(([id, [n, name]]) => {
    const sec = document.getElementById(id); if (!sec) return; const wrap = $(".wrap", sec), main = document.createElement("div"); main.className = "x-main";
    while (wrap.firstChild) main.appendChild(wrap.firstChild);
    $$(".x-ix", main).forEach(x => x.remove()); $$(".x-head .x-eye", main).forEach(x => x.remove());
    const parts = $$(".x-bl", main).map(b => { const c = b.cloneNode(true); $$("span, em", c).forEach(x => x.remove()); return [b.id, $("span", b).textContent, c.textContent.trim()]; });
    const rail = document.createElement("aside"); rail.className = "x-rail"; rail.setAttribute("aria-label", name + ": contents");
    rail.innerHTML = `<p class="x-rn">${n}</p><p class="x-rname">${name}</p>${parts.length ? `<ol class="x-rix">${parts.map(p => `<li><a href="#${p[0]}" data-b="${p[0]}"><span>${p[1]}</span>${p[2]}</a></li>`).join("")}</ol>` : ""}`;
    wrap.classList.add("x-railgrid"); wrap.append(rail, main);
  });
  function fmtMetric(v, f) { return f === "pct" ? v.toFixed(1) + "%" : f === "dec2" ? v.toFixed(2) : f === "k" ? Math.round(v) + "K+" : f === "lakh" ? v.toFixed(2) + "L+" : f === "plus" ? Math.round(v) + "+" : Math.round(v).toLocaleString("en-US"); }
  /* ================= BEHAVIOUR · v16: the page demonstrates itself; any touch hands over control ================= */
  const M = MO(), calm = !!M;
  /* motion tokens (mirrored in ed.css): fast micro-interactions, standard component changes, section reveals */
  const MT = { fast: .18, std: .26, sec: .5, ease: [.22, 1, .36, 1], stagger: .05 };
  const once = (el, fn, opts = {}) => { if (!el) return; if (!("IntersectionObserver" in window)) return fn(); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), opts); io.observe(el); };
  /* "in view" means the component fills the screen: wholly visible, or covering most of the viewport */
  const TH = Array.from({ length: 21 }, (_, i) => i / 20);
  const full = e => e.isIntersecting && (e.intersectionRatio >= .85 || e.intersectionRect.height >= innerHeight * .6);
  /* run tick every ms while el is on screen; hovering or focusing pauses it; stop() ends it for good */
  function loop(el, tick, ms, opt = {}) {
    let vis = false, t = null, stopped = !calm, hold = false;
    const go = () => { clearInterval(t); t = null; if (vis && !stopped && !hold && !document.hidden) t = setInterval(tick, ms); };
    const seen = opt.part ? (e => e.isIntersecting && (e.intersectionRatio >= .35 || e.intersectionRect.height >= innerHeight * .35)) : full;
    if (el && "IntersectionObserver" in window) new IntersectionObserver(([e]) => { vis = seen(e); go(); }, { threshold: TH }).observe(el);
    if (opt.hold) { const on = () => { hold = true; go(); }, off = () => { hold = false; go(); }; el.addEventListener("mouseenter", on); el.addEventListener("mouseleave", off); el.addEventListener("focusin", on); el.addEventListener("focusout", off); }
    document.addEventListener("visibilitychange", go);
    return { stop() { stopped = true; go(); }, resume() { if (!calm) return; stopped = false; go(); } };
  }

  /* reveal: fade + short rise, staggered among siblings */
  $$("[data-r]").forEach(el => { const sib = [...el.parentElement.children].filter(c => c.hasAttribute("data-r")); el.style.setProperty("--d", Math.min(sib.indexOf(el), 3) * 70 + "ms"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -8% 0px" }); });

  /* hero: label → headline lines rise out of a mask → copy → the product unmasks; done in about a second */
  if (calm) {
    M.animate($("[data-h=meta]"), { opacity: [0, 1] }, { duration: MT.std });
    M.animate($$("[data-h=line]"), { y: ["105%", "0%"] }, { duration: MT.sec, ease: MT.ease, delay: M.stagger(MT.stagger * 1.5, { startDelay: .05 }) });
    M.animate($$("[data-h=copy]"), { opacity: [0, 1], y: [10, 0] }, { duration: MT.std * 1.4, ease: MT.ease, delay: M.stagger(MT.stagger, { startDelay: .3 }) });
    setTimeout(() => $(".ed-hero2")?.classList.add("lit"), 650);
    setTimeout(() => $(".ed-fan")?.classList.add("in"), 500);

  }
  /* images fade up from a soft blur once loaded; the shimmer behind them stops */
  $$("img").forEach(im => { const done = () => im.classList.add("ld"); if (im.complete && im.naturalWidth) done(); else { im.addEventListener("load", done, { once: true }); im.addEventListener("error", done, { once: true }); } });
  if (!calm) { $(".ed-hero2")?.classList.add("lit"); $(".ed-fan")?.classList.add("in"); }
  /* step cards: click one to open that step in the prototype */
  $$(".ed-card").forEach(c => c.addEventListener("click", () => { const app = $("#tportal"); if (!app) return; $("#experience").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); setTimeout(() => { app.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); app.__go(+c.dataset.go); }, 700); }));
  /* every section draws its top hairline as it arrives: one continuous thread down the page */
  $$(".ed-s").forEach(sec => once(sec, () => sec.classList.add("seen"), { rootMargin: "0px 0px -15% 0px" }));
  /* the rail: its index follows the block being read; the problem statement highlights its key phrases on arrival */
  $$(".ed-rail2").forEach(r => { const pl = $$("a[data-p]", r); if (pl.length) { const sec = r.closest(".ed-s"); const mark = id => pl.forEach(a => { const on = a.dataset.p === id; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
      $$(".ed-tabs", sec).forEach(b => b.addEventListener("tab", e => mark(e.detail))); const first = $(".ed-tabs [role=tabpanel]:not([hidden])", sec); if (first) mark(first.id); }
    const links = $$("a[data-b]", r); if (!links.length) return; const set = id => links.forEach(a => { const on = a.dataset.b === id; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "location"); else a.removeAttribute("aria-current"); });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(e.target.id); }), { rootMargin: "-35% 0px -60% 0px" }); links.forEach(a => { const b = $("#" + a.dataset.b); if (b) io.observe(b); }); set(links[0].dataset.b); });
  $$(".ed-problem").forEach(p => once(p, () => p.classList.add("in"), { threshold: .4 }));
  $$(".ed-stats").forEach(p => once(p, () => p.classList.add("in"), { threshold: .3 }));
  $$(".ed-proto").forEach(p => once(p, () => p.classList.add("in"), { threshold: .15 }));
  $$(".ed-efi .ed-find").forEach(f => once(f, () => f.classList.add("in"), { threshold: .35 }));
  /* diagrams assemble part by part */
  $$(".ed-asm").forEach(d => { [...d.children].forEach((c, i) => c.style.setProperty("--i", i)); once(d, () => d.classList.add("in"), { threshold: .6 }); });

  /* 02 evidence: pins cycle through the issues while in view; hovering one takes over */
  (function () {
    const fig = $(".ed-annot"); if (!fig) return; const pins = $$(".ed-annot .pin"), items = $$(".ed-pins li"); let k = -1;
    const port = $(".ed-port", fig);
    const set = i => { pins.forEach((p, j) => p.classList.toggle("hot", j === i)); items.forEach((l, j) => l.classList.toggle("hot", j === i)); fig.classList.toggle("focus", i !== null);
      if (port && i !== null) { const p = pins[i]; port.scrollTo({ top: Math.max(0, p.offsetTop - port.clientHeight * .4), behavior: reduce ? "auto" : "smooth" }); } };
    [...pins, ...items].forEach(el => { const i = +el.dataset.pin; el.addEventListener("mouseenter", () => set(i)); el.addEventListener("focus", () => set(i)); el.addEventListener("click", () => set(i)); });
    once(fig, () => fig.classList.add("pins-in"), { threshold: .2 });
    /* scroll drives the highlight: as the panel passes through the screen, issues 1 → 4 light up in turn */
    const panel = $(".x-why") || $(".ed-why-g"); let manual = false, last = -2;
    panel.addEventListener("mouseenter", () => { manual = true; }); panel.addEventListener("mouseleave", () => { manual = false; last = -2; });
    if (calm && panel) M.scroll(p => { if (manual) return; const i = p <= 0 || p >= 1 ? -1 : Math.min(pins.length - 1, Math.floor(p * pins.length)); if (i === last) return; last = i; set(i < 0 ? null : i); }, { target: panel, offset: ["start 70%", "end 45%"] });
    else set(0);
  })();

  /* a two-state stage that flips by itself while seen; a click or arrow key makes it the reader's */
  function flipper(box, tabs, set, ms, auto = true) {
    const l = auto ? loop(box, () => set(1 - +(box.dataset.i ?? 0), true), ms) : { stop() {} };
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
  $$(".ed-ba.x-sbs .ed-shot").forEach(f => f.classList.add("on"));
  $$(".ed-ba").forEach((ba, n) => {
    const figs = $$(".ed-shot", ba); if (figs.length !== 2 || ba.classList.contains("x-sbs")) return; ba.classList.add("js");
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
    ba.__set = set; set(0); flipper(ba, tabs, set, 3400, !ba.closest('.ed-tabs[data-auto="seq"]'));
  });

  /* tabs: one frame, several states. data-auto plays them while the component fills the screen;
     "seq" walks each decision original → redesign → next. Any click or key hands over control. */
  $$(".ed-tabs").forEach(box => {
    const list = $(".ed-tabs-l", box), tbs = $$(":scope > .ed-tabs-l > [role=tab]", box), panels = $$(":scope > .ed-tabs-p > [role=tabpanel]", box), bar = $(".ed-tabs-bar i", box); let cur = -1, l = { stop() {} };
    const set = (i, user) => { if (i === cur) return; const first = cur < 0; cur = i; box.dataset.i = i;
      tbs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; t.classList.remove("tick"); });
      void tbs[i].offsetWidth; tbs[i].classList.add("tick");
      panels.forEach((p, k) => { p.hidden = k !== i; });
      const t = tbs[i]; bar.style.transform = `translateX(${t.offsetLeft}px) scaleX(${t.offsetWidth / Math.max(1, list.clientWidth)})`;
      if (!first && calm) M.animate(panels[i], { opacity: [0, 1], y: [10, 0] }, { duration: MT.std * 1.6, ease: MT.ease });
      const ba = $(".ed-ba", panels[i]); if (ba && ba.__set && box.dataset.auto === "seq" && !user) ba.__set(0);
      box.dispatchEvent(new CustomEvent("tab", { detail: panels[i].id })); };
    /* a timer fills under the active tab while the group plays itself; a click on a tab, the panel or Pause stops it until Play */
    let pp = null;
    const paint = on => { if (!pp) return; pp.setAttribute("aria-pressed", String(!on)); pp.innerHTML = on ? '<i class="pa" aria-hidden="true"></i>Pause' : '<i class="pl" aria-hidden="true"></i>Play'; pp.setAttribute("aria-label", on ? "Pause auto-play" : "Play auto-play"); };
    const stop = () => { l.stop(); box.classList.remove("auto-run"); paint(false); };
    const play = () => { box.classList.add("auto-run"); const t = tbs[cur]; t.classList.remove("tick"); void t.offsetWidth; t.classList.add("tick"); l.resume && l.resume(); paint(true); };
    const per = box.dataset.auto === "seq" ? 6400 : +box.dataset.auto || 0;
    if (per && calm) { box.classList.add("auto-run", "has-auto"); box.style.setProperty("--auto", per + "ms"); new IntersectionObserver(([e]) => box.classList.toggle("vis", e.isIntersecting && (e.intersectionRatio >= .35 || e.intersectionRect.height >= innerHeight * .35)), { threshold: TH }).observe(box);
      pp = document.createElement("button"); pp.type = "button"; pp.className = "ed-tabs-pp"; list.after(pp); paint(true);
      pp.addEventListener("click", () => { box.classList.contains("auto-run") ? stop() : play(); });
      const place = () => { pp.style.top = list.offsetTop + list.offsetHeight + 12 + "px"; }; place(); addEventListener("resize", place); }
    tbs.forEach((t, i) => { t.addEventListener("click", () => { stop(); set(i, true); });
      t.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); stop(); const j = (i + d + tbs.length) % tbs.length; set(j, true); tbs[j].focus(); }); });
    box.addEventListener("pointerdown", e => { if (e.target.closest(".ed-tabs-p")) stop(); });
    const a = box.dataset.auto;
    if (a === "seq") l = loop(box, () => { const ba = $(".ed-ba", panels[cur]); if (ba && ba.__set && +ba.dataset.i === 0) ba.__set(1, true); else set((cur + 1) % tbs.length); }, 3200);
    else if (a) l = loop(box, () => set((cur + 1) % tbs.length), +a, { part: true });
    box.__open = id => { const k = panels.findIndex(p => p.id === id || p.querySelector("#" + CSS.escape(id))); if (k < 0) return false; stop(); set(k, true); return true; };
    addEventListener("resize", () => { const t = tbs[cur]; if (t) bar.style.transform = `translateX(${t.offsetLeft}px) scaleX(${t.offsetWidth / Math.max(1, list.clientWidth)})`; });
    set(0);
  });
  /* any link into a hidden tab opens that tab first (capture phase, before smooth scrolling runs) */
  document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute("href").slice(1); if (!id) return; const el = document.getElementById(id); const box = el && el.closest(".ed-tabs"); if (box && box.__open) box.__open(id); }, true);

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
        say("Flex is open because a top-up was chosen. Prices are from the design-file screens.", 3); await sleep(500, t);
        await tap("#tportal-pf-room", t, 900); await tap("#tportal-pp-par", t, 1000); await tap(".p-next", t, 1200);
        say("Every member, policy and premium in one breakdown.", 4); await point(".p-tbl tfoot", t); await sleep(2600, t);
        await tap(".p-next", t, 2200);
        say("And again, from the start.", 5); cur.classList.remove("on"); await sleep(900, t); portal.reset(); await sleep(1200, t);
      }
    }
    const sync = () => { const want = !paused && !taken && visible; if (want && !playing) { playing = true; const t = ++run; tour(t).catch(() => {}); }
      if (!want && playing) { playing = false; run++; cur.classList.remove("on"); }
      btn.textContent = taken ? "Replay tour" : paused ? "Play tour" : "Pause"; btn.setAttribute("aria-pressed", String(paused || taken)); };
    const take = () => { if (driving) return; if (taken) return; taken = true; sync(); say("You're in control. Replay the tour any time.", -1); };
    ["pointerdown", "keydown"].forEach(ev => app.addEventListener(ev, take, true)); app.addEventListener("focusin", () => { if (!driving && playing) take(); });
    const restart = () => { taken = false; paused = false; if (playing) { playing = false; run++; } sync(); };
    $(".ed-go-tour")?.addEventListener("click", () => { restart(); app.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); });
    $(".ed-go-self")?.addEventListener("click", () => { take(); app.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); setTimeout(() => $("button:not([disabled]), input, select", $(".p-body", app))?.focus({ preventScroll: true }), 400); });
    $$(".ed-jr button, .x-jr button").forEach(b => b.addEventListener("click", () => { take(); app.__go(+b.dataset.go); }));
    btn.addEventListener("click", () => { if (taken) { taken = false; paused = false; } else paused = !paused; sync(); if (paused) say("Paused. Press play, or use it directly.", -1); });
    new IntersectionObserver(([e]) => { visible = full(e); sync(); }, { threshold: TH }).observe(app);
    document.addEventListener("visibilitychange", () => { visible = !document.hidden && visible; sync(); });
    if (!calm) { paused = true; say("Press play for a guided tour, or use it directly.", -1); } sync();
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

  /* themed cursor: a teal dot with a trailing ring. Position lives on the outer element, size on the inner one,
     so growing or pressing never moves it. Hidden over the film iframe (its own page owns the pointer there). */
  (function () {
    if (!matchMedia("(pointer: fine)").matches) return;
    const c = document.createElement("div"); c.className = "x-cur"; c.setAttribute("aria-hidden", "true");
    c.innerHTML = '<span class="x-cur-d"><i></i></span><span class="x-cur-r"><i></i><em></em></span>'; document.body.appendChild(c); document.documentElement.classList.add("has-cur");
    const d = $(".x-cur-d", c), r = $(".x-cur-r", c), lab = $("em", c); let x = -100, y = -100, rx = -100, ry = -100, seen = false;
    const SEL = "[data-cursor], a, button, [role=tab], input, select, label, .ed-port, .pin";
    const hover = el => { if (!el) return; if (el.tagName === "IFRAME") { c.classList.remove("on"); return; }
      const t = el.closest(SEL), l = t && t.dataset ? (t.dataset.cursor || "") : "";
      c.classList.toggle("hov", !!t && !l); c.classList.toggle("lab", !!l); if (l) lab.textContent = l;
      c.classList.toggle("dk", !!el.closest(".x-hero, .x-band") && !el.closest(".x-panel, .x-card, .ed-card")); };
    addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY; if (!seen) { rx = x; ry = y; seen = true; } c.classList.add("on"); hover(e.target); }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => c.classList.remove("on"));
    document.addEventListener("pointerover", e => { if (e.target.tagName === "IFRAME") c.classList.remove("on"); });
    addEventListener("blur", () => c.classList.remove("on"));
    addEventListener("scroll", () => { if (seen) requestAnimationFrame(() => hover(document.elementFromPoint(x, y))); }, { passive: true });
    addEventListener("pointerdown", () => c.classList.add("dn")); addEventListener("pointerup", () => c.classList.remove("dn"));
    const k = reduce ? 1 : .22; const tick = () => { rx += (x - rx) * k; ry += (y - ry) * k; d.style.transform = `translate3d(${x}px, ${y}px, 0)`; r.style.transform = `translate3d(${rx}px, ${ry}px, 0)`; requestAnimationFrame(tick); }; tick();
  })();
  /* nav contrast on the dark bands */
  addEventListener("scroll", () => { const y = innerHeight * .05 + 40; const el = document.elementFromPoint(innerWidth / 2, y); document.documentElement.classList.toggle("on-dark", !!(el && el.closest(".x-hero, .x-band") && !el.closest(".x-panel, .x-card"))); }, { passive: true });

  /* hero: the step cards shuffle on their own while the hero is in view; hover or focus holds them */
  (function () {
    const fan = $(".x-hero .ed-fan"); if (!fan) return; const cards = $$(".ed-card", fan); let order = [0, 1, 2];
    const place = () => cards.forEach((c, i) => { c.classList.remove("c0", "c1", "c2"); c.classList.add("c" + order[i]); });
    loop(fan, () => { order = order.map(p => (p + 2) % 3); place(); }, 3200, { hold: true });
  })();



  /* switching sections from the nav: a teal curtain wipes up, the page jumps under it, then lifts as the section enters */
  (function () {
    const cur = document.createElement("div"); cur.className = "x-curtain"; cur.setAttribute("aria-hidden", "true"); document.body.appendChild(cur);
    const enter = sec => { sec.classList.remove("x-enter"); void sec.offsetWidth; sec.classList.add("x-enter"); setTimeout(() => sec.classList.remove("x-enter"), 1400); };
    document.addEventListener("click", e => {
      const a = e.target.closest("#links a, .back-home + .links a, a[href='#overview'].x-top"); if (!a) return; const sec = $(a.getAttribute("href")); if (!sec) return;
      e.preventDefault(); e.stopPropagation(); history.replaceState(null, "", a.getAttribute("href"));
      const jump = () => { const y = sec.getBoundingClientRect().top + scrollY; window.__lenis ? window.__lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); };
      if (!calm) { jump(); return; }
      cur.classList.remove("out"); cur.classList.add("in");
      setTimeout(() => { jump(); enter(sec); cur.classList.remove("in"); cur.classList.add("out"); }, 380);
      setTimeout(() => cur.classList.remove("out"), 1000);
    }, true);
    /* the two teal bands open out from rounded corners as they arrive */
    $$(".x-band").forEach(b => M && M.scroll(p => { const k = Math.min(1, Math.max(0, p)), e = 1 - Math.pow(1 - k, 3), side = (1 - e) * Math.min(56, innerWidth * .05), r = (1 - e) * 36;
      b.style.clipPath = `inset(0 ${side}px 0 ${side}px round ${r}px)`; }, { target: b, offset: ["start end", "start 35%"] }));
  })();

  $$(".x-waf, .x-dots, .x-mbar").forEach(w => once(w, () => w.classList.add("in"), { threshold: .4 }));

  /* the problem's three key phrases highlight one after another as the statement arrives */
  $$(".x-prob-p").forEach(p => once(p, () => p.classList.add("lit"), { threshold: .45 }));

  /* section breakdown: the index under each heading follows the part being read */
  $$(".x-ix").forEach(nav => { const links = $$("a", nav); const mark = id => links.forEach(a => a.classList.toggle("on", a.dataset.b === id));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(e.target.id); }), { rootMargin: "-30% 0px -60% 0px" });
    links.forEach(a => { const t = document.getElementById(a.dataset.b); if (t) io.observe(t); }); mark(links[0].dataset.b); });

  /* side rail: the part being read lights up */
  $$(".x-rail").forEach(r => { const links = $$("a[data-b]", r); if (!links.length) return; const mark = id => links.forEach(a => { const on = a.dataset.b === id; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"); });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(e.target.id); }), { rootMargin: "-30% 0px -60% 0px" }); links.forEach(a => { const t = document.getElementById(a.dataset.b); if (t) io.observe(t); }); mark(links[0].dataset.b); });

  /* before/after slider: original left of the handle, redesign right; it sweeps on its own until you take the handle */
  $$(".ed-ba.x-sbs").forEach((ba, n) => {
    const figs = $$(".ed-shot", ba); if (figs.length !== 2) return;
    const frs = figs.map(f => $(".ed-fr", f)), caps = figs.map(f => $("figcaption", f).innerHTML);
    const box = document.createElement("div"); box.className = "x-cmp"; box.style.setProperty("--pos", "50%");
    box.innerHTML = `<div class="mk-win"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="x-cmp-st"><div class="x-cmp-a"></div><div class="x-cmp-b"></div><div class="x-cmp-h" aria-hidden="true"><i></i></div><span class="x-cmp-la">Original</span><span class="x-cmp-lb">Redesign</span>
      <input type="range" min="0" max="100" value="50" step="1" aria-label="Compare the original and the redesign: left shows more of the original, right more of the redesign"></div></div><div class="x-cmp-caps"><p>${caps[0]}</p><p>${caps[1]}</p></div>`;
    $(".x-cmp-a", box).appendChild(frs[0]); $(".x-cmp-b", box).appendChild(frs[1]); ba.replaceWith(box);
    const st = $(".x-cmp-st", box), input = $("input", box); let pos = 50, drag = false, t0 = 0, auto = calm, idleT = 0, vis = false, raf = 0;
    const set = p => { pos = Math.max(0, Math.min(100, p)); box.style.setProperty("--pos", pos + "%"); input.value = Math.round(pos); input.setAttribute("aria-valuetext", Math.round(100 - pos) + "% redesign showing"); };
    const take = () => { auto = false; clearTimeout(idleT); if (calm) idleT = setTimeout(() => { auto = true; t0 = 0; run(); }, 9000); };
    const at = e => (e.clientX - st.getBoundingClientRect().left) / st.offsetWidth * 100;
    st.addEventListener("pointerdown", e => { drag = true; take(); st.setPointerCapture(e.pointerId); set(at(e)); box.classList.add("drag"); });
    st.addEventListener("pointermove", e => { if (drag) set(at(e)); });
    const end = () => { drag = false; box.classList.remove("drag"); }; st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end);
    input.addEventListener("input", () => { take(); set(+input.value); });
    const tick = now => { raf = 0; if (!auto || !vis) return; if (!t0) t0 = now - Math.asin((pos - 50) / 34) / 0.9 * 1000; set(50 + 34 * Math.sin((now - t0) / 1000 * 0.9)); raf = requestAnimationFrame(tick); };
    const run = () => { if (!raf && auto && vis) raf = requestAnimationFrame(tick); };
    new IntersectionObserver(([e]) => { vis = e.isIntersecting && e.intersectionRatio > .3; if (vis) run(); }, { threshold: [0, .3, .6] }).observe(st);
    set(50);
  });

  $$(".x-map").forEach(m => once(m, () => m.classList.add("in"), { threshold: .3 }));

  /* side rail: always mark the last part whose label has passed 40% of the screen */
  (function () { const rails = $$(".x-rail").map(r => ({ links: $$("a[data-b]", r), targets: $$("a[data-b]", r).map(a => document.getElementById(a.dataset.b)) })).filter(r => r.links.length);
    const upd = () => { const line = innerHeight * .4; rails.forEach(r => { let k = 0; r.targets.forEach((t, i) => { if (t && t.getBoundingClientRect().top < line) k = i; }); r.links.forEach((a, i) => { a.classList.toggle("on", i === k); i === k ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"); }); }); };
    addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true }); upd(); })();

  /* evidence → journey: chapters reveal heading first, then their detail */
  $$(".x-ch").forEach(c => once(c, () => c.classList.add("in"), { threshold: .2 }));
  /* the audit: a finding highlights its regions on the original portal and scrolls them into view; it cycles until touched */
  (function () {
    const box = $(".x-aud"); if (!box) return; const tabs = $$(".x-aud-l [role=tab]", box), port = $(".x-aud-port", box), regions = $$(".x-aud-b", box); let cur = -1, idleT = 0;
    const set = (i, smooth = true) => { if (i === cur) return; cur = i; tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.tabIndex = k === i ? 0 : -1; });
      regions.forEach(r => r.classList.toggle("on", +r.dataset.f === i)); const first = regions.find(r => +r.dataset.f === i);
      if (first && port) port.scrollTo({ top: Math.max(0, first.offsetTop - port.clientHeight * .28), behavior: smooth && !reduce ? "smooth" : "auto" }); };
    const l = loop(box, () => set((cur + 1) % tabs.length), 4200, { part: true });
    const take = () => { l.stop(); clearTimeout(idleT); if (calm) idleT = setTimeout(() => l.resume && l.resume(), 9000); };
    tabs.forEach((t, i) => { t.addEventListener("click", () => { take(); set(i); });
      t.addEventListener("keydown", e => { const d = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); take(); const j = (i + d + tabs.length) % tabs.length; set(j); tabs[j].focus(); }); });
    port && port.addEventListener("pointerdown", take); port && port.addEventListener("wheel", take, { passive: true });
    const im = $("img", port); const init = () => set(0, false); if (im && !im.complete) im.addEventListener("load", () => { cur = -1; init(); }, { once: true }); init();
  })();
  /* the journey path draws as the reader moves through it; each step lights when the line reaches it */
  (function () {
    const wrap = $("#xpath"); if (!wrap) return; const fg = $(".x-path-fg", wrap), nodes = $$(".x-path-n li:not(.pre)", wrap);
    const draw = p => { fg.style.strokeDashoffset = String(1 - p); nodes.forEach((n, i) => n.classList.toggle("lit", p >= (i + 0.5) / nodes.length - .02)); };
    if (calm) M.scroll(p => draw(Math.min(1, Math.max(0, p))), { target: wrap, offset: ["start 85%", "end 55%"] }); else draw(1);
    $$("button[data-go]", wrap).forEach(b => b.addEventListener("click", () => { const app = $("#tportal"); if (!app) return; $("#experience").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); setTimeout(() => { app.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); const to = +b.dataset.go, c = $(".p-confirm", app); if (to > 0 && c && !c.checked) { c.click(); setTimeout(() => app.__go(to), 450); } else app.__go(to); }, 650); }));
  })();

  /* rule → design: the row being read lights its step on the journey and shows its screen; a click pins it until the reader scrolls on */
  (function () {
    const box = $(".x-rx"); if (!box) return; const rows = $$(".x-rx-r", box), shots = $$(".x-rx-sh", box), steps = $$(".x-rx-j li", box), cap = $(".x-rx-cap", box); let cur = -1, pinY = null;
    const set = i => { if (i === cur) return; cur = i; rows.forEach((x, k) => { x.classList.toggle("on", k === i); $(".x-rx-t", x).setAttribute("aria-pressed", String(k === i)); });
      shots.forEach(s => s.classList.toggle("on", +s.dataset.k === i)); const w = RULES[i].w; steps.forEach((s, k) => s.classList.toggle("on", w < 0 || k === w));
      cap.innerHTML = `<b>R${i + 1}</b>${esc(RULES[i].r)}`; };
    rows.forEach((r, i) => $(".x-rx-t", r).addEventListener("click", () => { pinY = scrollY; set(i); }));
    const upd = () => { const b = box.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; if (pinY !== null) { if (Math.abs(scrollY - pinY) < 240) return; pinY = null; }
      const line = innerHeight * .5; let k = 0; rows.forEach((r, i) => { if (r.getBoundingClientRect().top < line) k = i; }); set(k); };
    addEventListener("scroll", () => requestAnimationFrame(upd), { passive: true }); set(0);
  })();

  /* enlarge: the original portal, the annotated audit and evidence shots open in a modal; Esc, the backdrop or Close shut it */
  (function () {
    const dlg = document.createElement("dialog"); dlg.className = "x-lb"; dlg.setAttribute("aria-label", "Enlarged screenshot");
    dlg.innerHTML = `<div class="x-lb-bar"><p class="x-lb-t"></p><div class="x-lb-nav" hidden><button type="button" class="x-lb-p" aria-label="Previous finding">←</button><button type="button" class="x-lb-n" aria-label="Next finding">→</button></div><button type="button" class="x-lb-x">Close <span aria-hidden="true">✕</span></button></div><div class="x-lb-sc" tabindex="0" data-lenis-prevent><div class="x-lb-in"></div></div>`;
    document.body.appendChild(dlg);
    const t = $(".x-lb-t", dlg), sc = $(".x-lb-sc", dlg), inner = $(".x-lb-in", dlg), nav = $(".x-lb-nav", dlg); let opener = null, fi = 0, mode = "";
    const close = () => dlg.close();
    dlg.addEventListener("close", () => { inner.innerHTML = ""; window.__lenis && window.__lenis.start(); if (opener) opener.focus(); });
    dlg.addEventListener("click", e => { if (e.target === dlg) close(); });
    $(".x-lb-x", dlg).addEventListener("click", close);
    const showF = i => { fi = (i + AUD.length) % AUD.length; $$(".x-aud-b", inner).forEach(b => b.classList.toggle("on", +b.dataset.f === fi));
      t.innerHTML = `<b>F${fi + 1}</b>${esc(AUD[fi].t)}. ${esc(AUD[fi].x)}`; const first = $(`.x-aud-b[data-f="${fi}"]`, inner);
      if (first) sc.scrollTo({ top: Math.max(0, first.offsetTop - sc.clientHeight * .25), behavior: reduce ? "auto" : "smooth" }); };
    $(".x-lb-p", dlg).addEventListener("click", () => showF(fi - 1)); $(".x-lb-n", dlg).addEventListener("click", () => showF(fi + 1));
    dlg.addEventListener("keydown", e => { if (mode !== "aud") return; if (e.key === "ArrowRight") { e.preventDefault(); showF(fi + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); showF(fi - 1); } });
    const open = (node, title, m, f0 = 0) => { if (!node) return; opener = document.activeElement; mode = m; const c = node.cloneNode(true);
      $$("button, [tabindex]", c).forEach(b => { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); }); $$("img", c).forEach(im => { im.loading = "eager"; im.classList.add("ld"); });
      inner.innerHTML = ""; inner.appendChild(c); nav.hidden = m !== "aud"; t.textContent = title; window.__lenis && window.__lenis.stop(); dlg.showModal(); sc.scrollTop = 0;
      if (m === "aud") requestAnimationFrame(() => showF(f0)); else $(".x-lb-x", dlg).focus(); };
    $$(".x-zbtn[data-zoom]").forEach(b => b.addEventListener("click", () => { if (b.dataset.zoom === "aud") { const s = $(".x-aud-l [aria-selected=true]"); open($(".x-aud-img"), "", "aud", s ? +s.dataset.f : 0); } else open($(".ed-annot-img"), "The original portal, enlarged. Details blurred.", "why"); }));
    $$(".ed-shot.x-zm").forEach(f => { const fr = $(".ed-fr", f), im = $("img", f); if (!fr || !im) return; const b = document.createElement("button"); b.type = "button"; b.className = "x-zbtn x-zbtn-o"; b.textContent = "Enlarge"; b.setAttribute("aria-label", "Enlarge: " + im.alt);
      $(".mk-plate", f).appendChild(b); const go = () => open(fr, im.alt, "img"); b.addEventListener("click", go); fr.addEventListener("click", go); fr.dataset.cursor = "Enlarge"; });
  })();
  function smooth() {
    const start = () => { if (reduce || !window.Lenis || !matchMedia("(pointer: fine)").matches || window.__lenis) return; const l = window.__lenis = new window.Lenis({ lerp: .1 });
      const raf = t => { l.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
      document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute("href"); if (id.length < 2) return; const tg = document.querySelector(id); if (!tg) return; e.preventDefault(); l.scrollTo(tg, { offset: -80, duration: 1.2 }); history.replaceState(null, "", id); }); };
    if (window.Lenis) start(); else addEventListener("load", start);
  }
  smooth();
})();
