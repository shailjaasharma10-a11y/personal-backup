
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

