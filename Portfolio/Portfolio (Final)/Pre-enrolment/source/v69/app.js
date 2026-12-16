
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
      review: () => { const K = k => keys.indexOf(k), rows = [["Base", ["Self", ...S.members].join(", "), inr(S.si), "₹0", K("family")], ["Top up", S.topOn ? ["Self", ...S.members].join(", ") : "–", S.topOn ? inr(top()) : "–", S.topOn ? inrU(topP()) : "–", K("base")],
            ["Parental", S.parental ? "Father, Mother" : "–", S.parental ? inr(PAR_SI) : "–", S.parental ? inr(PAR_P) : "–", K("extra")], ...(flexOn().length ? flexOn().map(f => ["Flex · " + f.name.split(":")[0], "Base members", "–", inr(f.p), K("extra")]) : [["Flex", "–", "–", "–", K("extra")]])];
        return `<div class="p-review"><h4 class="p-rv-h">Sum insured details</h4><table class="p-tbl"><thead><tr><th>Policies opted</th><th>Relation covered</th><th>Cover</th><th>Premium</th><th><span class="vh">Edit</span></th></tr></thead>
          <tbody>${rows.map(r => `<tr${r[1] === "–" ? ' class="off"' : ""}>${r.slice(0, 4).map(c => `<td>${esc(c)}</td>`).join("")}<td><button type="button" class="p-edit" data-go="${r[4]}" aria-label="Edit ${esc(r[0])}">Edit</button></td></tr>`).join("")}</tbody>
          <tfoot><tr><td colspan="3">Total Premium</td><td data-share="prem">${inr(premium())}${pending() ? " + top-up rate" : ""}</td><td></td></tr></tfoot></table></div>`; },
      done: () => `<div class="p-done"><span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17 19 7"/></svg></span><b>Choices submitted</b>
          <dl class="p-done-sum"><div><dt>Total cover</dt><dd data-share="cover">${inr(cover())}</dd></div><div><dt>Members</dt><dd>Self + ${S.members.length}</dd></div><div><dt>Total premium</dt><dd>${inr(premium())}${pending() ? " + top-up rate" : ""}</dd></div></dl>
          <p>Prototype end state: the shipped confirmation screen isn't in the source files.</p>${opts.driven ? "" : '<div class="p-done-acts"><button type="button" class="p-btn ghost-d p-reedit">Back to review</button><button type="button" class="p-btn p-restart">Start again</button></div>'}</div>`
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

  /* [pin x %, pin y %, finding, decision, focus area as [x, y, w, h] in % of the 1798 × 3496 screenshot] */
  const PINS = [[52, 25, "The same wall of tables, per plan", 4, [1, 20.4, 98, 51.6]], [58, 31, "Cover and price in separate columns", 2, [1, 29.4, 74, 12]], [22, 44, "Family re-entered under each plan", 3, [1, 24.6, 84, 22]], [38, 86, "Lock-in rule buried above Confirm", 1, [1, 75.6, 98, 23.4]]];
  const JSTEPS = ["Confirm details", "Base policy", "Dependants", "Optional & flex", "Review"];
  const F = [
    { h: "Rules sat far from the choices", e: "img/op16-notes.jpg", a: "Old portal notes: lock-in, exit and premium rules listed in a block above the Confirm button.", o: "The lock-in rule (leave parental cover, a top-up or flex and you can never re-join) sat in a login pop-up and in notes above Confirm.", m: "The one choice employees can’t undo was explained away from it.", d: 1 },
    { h: "Cost appeared apart from cover", e: "img/op16-total.jpg", a: "Old portal: one Total Premium line at the bottom of the page.", o: "Each plan’s premium sat in its own table; one total appeared at the bottom, after every choice.", m: "To judge a top-up, employees need its cover and its price together.", d: 2 },
    { h: "The same family, entered twice", e: "img/op16-elig.jpg", a: "Old portal: plan type, member coverage and a family member entered under the parental plan.", o: "Parents entered under the parental plan were entered again under its top-up.", m: "A top-up covers the same people, so re-entering them was extra work and a chance to mismatch.", d: 3 }];
  const REQ = [
    ["Eligible relations and member limits", "Only relations a policy covers can be added, up to its limit: self plus 3, 5 or 7.", 2],
    ["Top-up members", "A top-up covers the base policy’s members; they can’t be added or removed there.", 1],
    ["Flex depends on a top-up", "Integrated flex is tied to choosing a top-up.", 3],
    ["Premium changes", "A top-up, policy or flex changes the premium, and the total stays visible.", -1],
    ["Review and submit", "Choices are reviewed before final submission, then confirmed.", 4]];
  /* the rule flow, in journey order. h = the design decision, q = the employee's decision, r = the rule and its source,
     s = the design response, im = the Figma screen, b = the one area of that screen the response points at */
  const RULES = [
    { w: 0, h: "Confirm the lock-in before any cover is chosen", q: "Whether to keep cover for parents, a choice that can’t be undone.", r: "Leaving parental cover is permanent: you can never re-join.", src: "Original portal notes", s: "The lock-in is confirmed on its own, on the welcome page, before any cover.", im: "fg16-welcome2.jpg", b: [[6.5, 62.6, 46, 5.5]] },
    { w: 1, h: "Show cover and price together", q: "How much extra cover to buy, and what it will cost.", r: "Choosing a top-up sum insured changes the premium.", src: "PRD §2.5", s: "Coverage and premium sit beside the top-up slider.", im: "fg16-topup2.jpg", b: [[7.5, 37.5, 82, 24.5]] },
    { w: 2, h: "Offer only the family members a policy covers", q: "Whom to include, and how many members to add.", r: "Only relations the policy covers can be added, up to its limit: self plus 3, 5 or 7 dependants.", src: "PRD §2.5", s: "Only eligible relations are offered, and “Members: 2 of 3 added” shows the count against the limit.", im: "fg16-members.jpg", b: [[11, 40.5, 18.5, 14.5], [79.5, 8, 11.5, 3.2]] },
    { w: 3, h: "Say why flex is locked, and how to unlock it", q: "Whether to add flex benefits.", r: "Integrated flex comes with a top-up.", src: "PRD §3", s: "Flex shows as locked, with “Add top up to unlock flex”.", im: "fg16-flexlock.jpg", b: [[10.5, 13, 16.5, 3.8]] }];
  const D = [
    { f: "F1", h: "Show the lock-in rule before anyone chooses cover", d: "Confirm the lock-in first, on its own.", w: "The rule that can’t be undone is read before it matters.",
      v: `<div class="ed-ba x-sbs" data-cmp="[[&quot;Lock-in confirmation&quot;,[[6.5,63,50,5.5]],[[6.5,62.6,46,5.5]]]]">${shot("img/op16-popup.jpg", "Original: the login pop-up, where the parents' lock-in is one of six bullets.", `${tag("Original")}The lock-in, bullet 3 of 6 in a login pop-up`, "", [])}${shot("img/fg16-welcome2.jpg", "Redesign: the welcome page, with the lock-in as its own confirmation before Save and proceed.", `${tag("Redesign")}The lock-in, confirmed on its own`, "", [])}</div>` },
    { f: "F2", h: "Show cover and premium side by side", d: "Cover and price in one panel.", w: "Cost is seen at the moment of choice.",
      v: `<div class="ed-sum ed-asm" aria-label="From the redesign: ₹5L base plus ₹3L top-up equals ₹8L total cover, ₹4,500 premium."><span><b>₹5L</b>base</span><i>+</i><span><b>₹3L</b>top-up</span><i>=</i><span class="t"><b>₹8L</b>cover</span><span class="p"><b>₹4,500</b>top-up premium</span></div>
        <div class="ed-ba x-sbs" data-cmp="[[&quot;Sum insured&quot;,[[4,16,31,10]],[[6,17.5,91,7]]],[&quot;Top-up cover and premium&quot;,[[4,30,92,19.5]],[[7,36.5,89,26]]]]">${shot("img/op16-cost3.jpg", "Original: a sum-insured row with its premium, then a separate super top-up table with its own premiums.", `${tag("Original")}Sum insured and top-up in separate tables, each with its own premium`, "", [])}${shot("img/fg16-topup2.jpg", "Redesign: sum insured, then the top-up slider with coverage and premium beside it, then base + top-up = total coverage.", `${tag("Redesign")}Sum insured and top-up in one panel, with the total`, "", [])}</div>` },
    { f: "F3", h: "Only offer family members the policy covers", d: "One family list, covered relations only, counted against the limit.", w: "No re-typing, and the limit is visible early.",
      v: `<div class="ed-ba x-sbs" data-cmp="[[&quot;Family details&quot;,[[1,14,97,12.5],[1,65,97,16]],[[6.5,3,87,71.5]]],[&quot;Relation choice&quot;,[[31,14,17,12.5]],[[10.5,31,19.5,24]]]]">${shot("img/op16-family2.jpg", "Original: the same parents entered under the parental plan and again under its super top-up.", `${tag("Original")}The same parents, entered twice`, "", [])}${shot("img/fg16-members.jpg", "Redesign: one Add Dependants list, with eligible relations offered and Members: 2 of 3 added.", `${tag("Redesign")}One dependants list, counted 2 of 3`, "", [])}</div>` },
    { f: "F1–F3", x: 1, h: "One flow that adapts to each company's rules", d: "One set of steps; each company’s rules are settings, stated on screen.", w: "The steps stay the same; what differs is written on the card.",
      v: `<div class="ed-logic ed-asm" aria-label="If a top-up is selected, integrated flex unlocks; if not, it stays locked with the message Add top up to unlock flex."><span class="q">Top-up?</span><span><i class="y">Yes</i>Flex unlocks</span><span><i class="n">No</i>“Add top up to unlock flex”</span></div>
        <div class="ed-ba x-sbs" data-cmp="[[&quot;Choosing plans&quot;,[[1,0,98,9.5]],[[85.5,8,6.5,5],[85.5,41,6.5,5],[85.5,74,6.5,5]]],[&quot;Who the parental plan covers&quot;,[[54,19,45,6]],[[8.5,19.5,84.5,10.5]]]]">${shot("img/op16-elig.jpg", "Original: a plan-option picker, then each plan as its own block of tables.", `${tag("Original")}Pick a plan option, then a separate block per plan`, "", [])}${shot("img/fg16-optional.jpg", "Redesign: parental, parent-in-law and sibling policies, each listing its eligible relations.", `${tag("Redesign")}Each policy lists who it covers`, "", [])}</div>` }];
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
  const s1 = `<section class="x-hero" id="overview"><div class="x-grid-bg" aria-hidden="true"></div><canvas class="x-dust" aria-hidden="true"></canvas><div class="wrap x-hero-in">
      <div class="x-hero-t">
        <p class="x-eye x-eye-l" data-h="meta"><span>01</span>Case study · 4 min read</p>
        <h1 class="x-h1" aria-label="Pre-Enrolment Portal"><span class="ln"><span data-h="line">Pre-</span></span><span class="ln"><span data-h="line">Enrolment</span></span><span class="ln x-ind"><span data-h="line">Portal</span></span></h1>
        <div class="x-lead" data-h="copy"><p class="x-lead-h">Making employee <span class="nw">pre-enrolment</span> easier to navigate.</p><p class="x-lead-s">A redesign of how employees choose health cover, add family members and navigate the rules behind their benefits.</p></div>
      </div>
      <div class="x-hero-v">
        <div class="ed-fan">${[["fg-card-base.jpg", "Base Policy step card", 1], ["fg-card-optional.jpg", "Optional Policies step card", 3], ["fg-card-flex.jpg", "Flex Benefits step card", 3]].map((c, i) => `<button type="button" class="ed-card c${i}" data-go="${c[2]}" data-cursor="Open" aria-label="${c[1]}: open this step in the prototype">${img("img/" + c[0], c[1])}</button>`).join("")}
          <span class="x-chip k0">Lock-in, first</span><span class="x-chip k1">Price beside cover</span><span class="x-chip k2">Members: 2 of 3</span></div>
      </div>
      <dl class="x-meta" data-h="copy"><div><dt>Role</dt><dd>Product designer</dd></div><div><dt>Team</dt><dd>2 PMs, engineering</dd></div><div><dt>Client</dt><dd>Bajaj Finserv Health · Vidal Health TPA</dd></div><div><dt>Scope</dt><dd>Sign-in to review · 72 client companies</dd></div></dl>
    </div></section>`;

  /* stats row: 2 of 72 companies */
  const s1b = `<section class="x-stats" aria-label="The numbers, in short"><div class="wrap x-stats-g">
      <div class="x-stats-l" data-r><p>Enrolment data from</p><h2><b>2</b> of <b>72</b> client companies</h2><a href="#numbers" data-cursor="Read">Method and caveats →</a></div>
      <dl class="x-stats-n">
        <div data-r><dt>82.9%</dt><dd>of 6,247 employees submitted<small>Zepto</small></dd></div>
        <div data-r><dt>88.9%</dt><dd>of 612 employees submitted<small>Everest Group</small></dd></div>
        <div data-r><dt>14,294</dt><dd>people covered, employees included<small>Zepto</small></dd></div>
        <div data-r><dt>65 / 68</dt><dd>non-submitters never logged in<small>Everest Group</small></dd></div>
      </dl></div></section>`;

  /* problem | approach */
  const s1c = "";

  /* 02 why */
  const PF = [
    { t: "Understand", k: "The problem", h: "Several connected choices, each with its own rules", d: "Cover, family, optional policies and flex are chosen in one sitting.",
      v: `<div class="x-pf-q"><p>Employees had to choose health benefits without an easy way to understand <mark class="x-mk">all the rules behind their choices</mark>.</p><ol>${JSTEPS.map((t, i) => `<li><span>${i + 1}</span>${t}</li>`).join("")}</ol></div>` },
    { t: "Investigate", k: "Original portal · audit finding", h: "The same family, entered twice", d: "Parents entered under the parental plan had to be entered again under its top-up.",
      v: `<figure class="x-pf-shot">${win(`<div class="ed-fr">${img("img/op16-family2.jpg", "Original portal: the same parents entered under the parental plan and again under its super top-up.")}<span class="x-hlb" style="left:1%;top:14%;width:97%;height:12.5%;--i:0" aria-hidden="true"></span><span class="x-hlb" style="left:1%;top:65%;width:97%;height:16%;--i:1" aria-hidden="true"></span></div>`)}<figcaption><b>Same parents, twice</b>Original portal</figcaption></figure>` },
    { t: "Define", k: "Policy rule → design requirement", h: "Each rule becomes something the screen must do", d: "Who a policy covers, and how many, is set in the PRD. The requirement says how the screen handles it.",
      v: `<div class="x-pf-rr"><div><small>Policy rule · PRD §2.5</small><p>Each policy allows self plus 3, 5 or 7 dependants, from the relations it covers.</p></div><i aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M5 12h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></i><div class="req"><small>Design requirement</small><p>Offer only covered relations, show added against allowed, and disable Add at the limit.</p></div></div>` },
    { t: "Design", k: "Step 3 · Dependants", h: "The requirement, on screen", d: "The relation list offers only covered relations, and “Members: 2 of 3 added” shows the count against the limit.",
      v: `<figure class="x-pf-shot">${win(`<div class="ed-fr">${img("img/fg16-members.jpg", "Redesign: Add Dependants, with eligible relations in the dropdown and Members: 2 of 3 added.")}<span class="x-hlb" style="left:11%;top:40.5%;width:18.5%;height:14.5%;--i:0" aria-hidden="true"></span><span class="x-hlb" style="left:79.5%;top:8%;width:11.5%;height:3.2%;--i:1" aria-hidden="true"></span><span class="x-hlb" style="left:9.4%;top:66%;width:14.8%;height:5%;--i:2" aria-hidden="true"></span></div>`)}<figcaption><b>Dependants step</b>Final design</figcaption></figure>` }];
  const stp = t => `<em class="ed-st ed-st-${t.toLowerCase().replace(/\s+/g, "")}">${t}</em>`;
  const s2 = `<section class="x-s" id="why"><div class="wrap">
      ${H("02", "The why", "A year of family cover, decided in one sitting", "What the original portal asked of employees, and the problem that follows.")}
      ${bl("why", 0, "The original portal", "Observed")}
      <div class="x-panel x-why" data-r>
        <figure class="ed-annot">${win(`<div class="ed-port x-fp"><div class="ed-annot-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables for each plan, a block of notes and a Confirm button.")}</div><div class="x-fp-ov"><span class="x-fp-hl" aria-hidden="true"></span>${PINS.map((p, i) => `<button type="button" class="pin" data-pin="${i}" data-at="${p[0]},${p[1]}" data-reg="${p[4]}" data-t="${esc(p[2])} → D${p[3]}" aria-pressed="false" aria-label="Issue ${i + 1}: ${esc(p[2])}">${i + 1}</button>`).join("")}</div><div class="x-fp-cap"><p aria-live="polite"></p><button type="button" class="x-fp-x" aria-label="Show the full portal">Full portal <span aria-hidden="true">✕</span></button></div></div>`)}<figcaption>The original portal. Details blurred. <button type="button" class="x-zbtn" data-zoom="why">Enlarge</button></figcaption></figure>
        <ol class="ed-pins x-issues">${PINS.map((p, i) => `<li data-pin="${i}" tabindex="0" role="button" aria-pressed="false" data-cursor="Focus"><span class="pin">${i + 1}</span>${p[2]}<a class="x-pin-d" href="#d${p[3]}">→ D${p[3]}</a></li>`).join("")}</ol>
      </div>
      ${bl("why", 1, "The problem")}
      <div class="x-prob-p" data-r>
        <p class="x-eye">Problem statement</p>
        <h2 class="x-pbig">Employees found it hard to <mark class="x-mk">choose health cover</mark> for their family because the <mark class="x-mk">rules and costs</mark> behind each option were <mark class="x-mk">unclear</mark>.</h2>
        <ol class="x-p3">
          <li><a href="#f1" data-cursor="See F1"><span>01 · Rules set apart</span><b>Lock-ins and exit rules sat in a login pop-up and a block of notes, not at the choice they governed.</b><em>Finding F1 →</em></a></li>
          <li><a href="#f2" data-cursor="See F2"><span>02 · Cost apart from cover</span><b>Each premium sat in its own table; the total appeared once, at the end.</b><em>Finding F2 →</em></a></li>
          <li><a href="#f3" data-cursor="See F3"><span>03 · The same family, twice</span><b>Parents entered under the parental plan had to be entered again under its top-up.</b><em>Finding F3 →</em></a></li>
        </ol>
      </div>
      <div class="x-hmw2" data-r><p class="x-eye">How might we</p><p>show employees the rules and the cost of each choice at the moment they make it?</p></div>
      <div class="x-appr" data-r><p class="x-eye">The approach</p><p>Bring each <b class="x-hl">rule</b>, <b class="x-hl">limit</b> and <b class="x-hl">price</b> to the choice it affects, in one flow that every client company configures.</p></div>
    </div></section>`;

  /* 03 how: band with a white panel */
  const s3 = `<section class="x-s x-band" id="how"><div class="wrap">
      ${H("03", "The how", "What the evidence showed, and what it required", "A screen-by-screen audit of the original portal, read against the PRD. No interviews or usability tests.")}
      ${bl("how", 0, "Findings from the audit", "Original portal")}
      <div class="x-panel x-white" data-r>${tabs("finds", "6000", F.map((f, i) => ({ k: `F${i + 1}`, l: f.h, c: `<div class="ed-find" id="f${i + 1}"><div>${shot(f.e, f.a, "", "x-zm")}</div><dl class="ed-efi-r x-fd"><div><dt>What was happening</dt><dd>${f.o}</dd></div><div><dt>Why it mattered</dt><dd>${f.m}</dd></div><div><dt>Led to</dt><dd><a href="#d${f.d}">Decision D${f.d}</a></dd></div></dl></div>` })))}</div>
      ${bl("how", 1, "Design requirements", "PRD")}
      <ol class="x-req" data-r>${REQ.map((r, i) => `<li style="--i:${i}"><span>${i + 1}</span><div><b>${r[0]}</b><p>${r[1]}</p></div><em>${r[2] < 0 ? "Every step" : JSTEPS[r[2]]}</em></li>`).join("")}</ol>
      <p class="x-note">Each company configures these rules, so the design states them on screen rather than assuming them.</p>
    </div></section>`;

  /* 04 design */
  const s4 = `<section class="x-s" id="design"><div class="wrap">
      ${H("04", "The design", "From rules to design decisions", "First the process, then each rule and the screen it shaped.")}
      ${bl("design", 0, "The design process")}
      <div class="x-pf" id="pf" role="region" aria-label="The design process, in four stages" data-r>
        <div class="x-pf-top">
          <div class="x-pf-rail"><div class="x-pf-track" aria-hidden="true"><i class="x-pf-fill"></i></div><ol class="x-pf-steps" aria-label="Stages">${PF.map((p, i) => `<li${i ? "" : ` aria-current="step"`}><button type="button" class="x-pf-s" aria-label="Show stage ${i + 1}: ${p.t}"><span>${pad(i + 1)}</span><b>${p.t}</b></button></li>`).join("")}</ol></div>
        </div>
        <div class="x-pf-stage">${PF.map((p, i) => `<div class="x-pf-p${i ? "" : " on"}" id="pf-p${i}"><p class="vh">Stage ${i + 1} of 4: ${p.t}.</p><div class="x-pf-txt"><p class="x-pf-k">${p.k}</p><h3>${p.h}</h3><p>${p.d}</p></div><div class="x-pf-vis">${p.v}</div></div>`).join("")}</div>
        <div class="x-pf-foot"><p class="x-pf-n" aria-live="polite"><b>01</b> of 04</p><button type="button" class="x-pf-ar x-pf-prev" aria-label="Previous stage" disabled><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M19 12H6m5-5-5 5 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="x-pf-ar x-pf-next" aria-label="Next stage"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      </div>
      ${bl("design", 1, "Rule → employee decision → design response")}
      <div class="x-rf" data-r>
        <div class="x-rn"><div class="x-rn-track" aria-hidden="true"><i></i></div><ol class="x-rn-ix" aria-label="Journey steps">${RULES.map((r, i) => `<li${i ? "" : ` class="on" aria-current="step"`}><button type="button" class="x-rn-s" aria-label="Show step ${r.w + 1}: ${JSTEPS[r.w]}"><i aria-hidden="true"></i><span>${JSTEPS[r.w]}</span></button></li>`).join("")}</ol></div>
        <div class="x-rf-stage">${RULES.map((r, i) => `<div class="x-rf-p${i ? "" : " on"}"><p class="vh">Step ${r.w + 1} of 5, ${JSTEPS[r.w]}.</p>
          <div class="x-rf-txt"><h3>${r.h}</h3><p class="x-rf-q"><b>Employee decision</b>${r.q}</p>
            <div class="x-rf-ex"><div><small>Policy rule · ${r.src}</small><p>${r.r}</p></div><span class="x-rf-ar" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 5v13m-5-5 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span><div class="res"><small>Design response</small><p>${r.s}</p></div></div></div>
          <figure class="x-rf-shot">${win(`<div class="ed-fr">${img("img/" + r.im, "Redesign, " + JSTEPS[r.w] + " step: " + r.s)}${r.b.map((b, j) => `<span class="x-hlb" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%;--i:${j}" aria-hidden="true"></span>`).join("")}</div>`)}<figcaption><b>Step ${r.w + 1} · ${JSTEPS[r.w]}</b>Final design</figcaption></figure></div>`).join("")}</div>
        <div class="x-pf-foot"><p class="x-pf-n" aria-live="polite"><b>01</b> of ${pad(RULES.length)}</p><button type="button" class="x-pf-ar x-pf-prev" aria-label="Previous step" disabled><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M19 12H6m5-5-5 5 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="x-pf-ar x-pf-next" aria-label="Next step"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      </div>
      ${bl("design", 2, "Original and redesign", "Shipped")}
      <div class="x-panel" data-r>${tabs("decs", "8000", D.map((d, i) => ({ k: `${d.x ? "F1–F3" : d.f} → D${i + 1}`, l: ["Rules first", "Cost beside cover", "Family limits", "Configuration"][i], c: `<article class="ed-dec2" id="d${i + 1}"><p class="ed-dec2-k">${d.x ? "Cross-cutting · supports F1–F3" : "Answers " + d.f}${st("Shipped")}</p><h3>${d.h}</h3>
        <div class="ed-dec2-g"><dl><div><dt>${d.x ? "Requirement" : "Finding " + d.f}</dt><dd>${d.x ? "Each company sets its own rules." : F[+d.f[1] - 1].o}</dd></div><div><dt>Decision</dt><dd>${d.d}</dd></div><div><dt>Why</dt><dd>${d.w}</dd></div></dl><div class="ed-dec2-v">${d.v}</div></div></article>` })))}</div>
    </div></section>`;

  /* 05 experience: the step heading follows the prototype */
  const STEPS = [["Confirm details", "D1 · Pre-filled from HR; the lock-in is confirmed before any cover."], ["Base policy", "D2 · Cover and premium side by side; the top-up covers your base members."], ["Dependants", "D3 · Only covered relations, counted against the limit."], ["Optional & flex", "D4 · Each policy lists who it covers; flex unlocks with a top-up."], ["Review", "Every choice and premium in one table, each row editable."]];
  const s5 = `<section class="x-s" id="experience"><div class="wrap">
      ${H("05", "The final experience", "Experience", "The redesigned enrolment flow, working. Sign-in isn't rebuilt.")}
      ${ix("experience", ["The complete journey", "The whole flow, in motion"])}
      ${bl("experience", 0, "The complete journey", "Prototype")}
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
  const s6 = `<section class="x-s x-band" id="numbers"><div class="wrap">
      ${H("06", "The numbers", "How many employees completed enrolment", "Enrolment reports from 2 of the 72 client companies on the portal, each read on its own. Dated 30 Sep 2026.")}
      ${ix("numbers", ["By company", "How to read them"])}
      ${bl("numbers", 0, "By company", "Measured")}
      <div class="x-num-g">
        <article class="x-card x-co3" data-r><header><p class="x-co-n">Zepto</p><p class="x-cap">6,247 employees</p></header>
          <div class="x-co3-m">${waffle(5179, 6247)}<div><p class="x-big">82.9%</p><p class="x-cap">submitted their choices</p><p class="x-split"><b>5,179</b> submitted <span>·</span> <b>1,068</b> didn't</p></div></div>
          <div class="x-fact"><p>Family members</p><div class="x-mbar" role="img" aria-label="14,294 people covered, employees included; 12,751 in submitted enrolments"><span style="--f:100%"><b>14,294</b> people covered, employees included</span><span style="--f:${(12751 / 14294 * 100).toFixed(1)}%"><b>12,751</b> in submitted enrolments · 2.46 each</span></div></div></article>
        <article class="x-card x-co3" data-r><header><p class="x-co-n">Everest Group</p><p class="x-cap">612 employees</p></header>
          <div class="x-co3-m">${waffle(544, 612)}<div><p class="x-big">88.9%</p><p class="x-cap">submitted their choices</p><p class="x-split"><b>544</b> submitted <span>·</span> <b>68</b> didn't</p></div></div>
          <div class="x-fact"><p>Of the 68 who didn't submit</p><div class="x-dots" role="img" aria-label="65 of 68 never logged in">${Array.from({ length: 68 }, (_, i) => `<i class="${i < 65 ? "on" : ""}" style="--i:${i}"></i>`).join("")}</div><p class="x-cap"><b>65</b> never logged in · <b>3</b> logged in but didn't submit</p></div></article>
      </div>
      ${bl("numbers", 1, "How to read them")}
      <div class="x-card x-read" data-r><ul><li>Two of 72 companies: not platform-wide performance.</li><li>Observed, with no pre-redesign baseline: not the redesign's impact.</li><li>Non-submission shows enrolment wasn't completed, not why.</li></ul>
        <p class="x-foot">Counting: Zepto, one row per employee with no duplicate IDs. Everest Group, one row per member, 117 duplicate rows removed, then counted per employee. <b>Measure next:</b> step-level drop-off, time to complete, eligibility errors, support queries.</p></div>
    </div></section>`;

  /* 07 learnt */
  const s7 = `<section class="x-s" id="learned"><div class="wrap">
      ${H("07", "What I learnt", "Four lessons about designing insurance choices")}
      ${ix("learned", ["Lessons", "Reflection"])}
      ${bl("learned", 0, "Lessons")}
      <ol class="x-ls">${LS.map((l, i) => `<li class="x-card" data-r><span>${pad(i + 1)}</span><h3>${l[0]}</h3><p>${l[1]}</p></li>`).join("")}</ol>
      ${bl("learned", 1, "Reflection")}
      <p class="x-reflect" data-r>Benefits aren’t hard because of too much information, but because it arrives at the wrong moment.</p>
      <footer class="ed-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer>
    </div></section>`;

  $("#page").innerHTML = s1 + s1b + s1c + s2 + s3 + s4 + s5 + s6 + s7;
  const NAV = [["Overview", ["overview"]], ["Why", ["why"]], ["How", ["how"]], ["Design", ["design"]], ["Experience", ["experience"]], ["Numbers", ["numbers"]], ["Learnt", ["learned"]]];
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
  const RN = { why: ["02", "The why"], how: ["03", "The how"], design: ["04", "The design"], experience: ["05", "The final experience"], numbers: ["06", "The numbers"], learned: ["07", "What I learnt"] };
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

  /* 02 evidence: the whole original portal first. Hover a finding (or its pin) to focus its area; a click or tap
     holds it, a second click or "Full portal" lets go. Zoom and pan come from the screenshot's own pixel size and
     each finding's area, so the frame always lands on the right part. Pins, the highlight and its dim ride in an
     overlay at their own size, moved with the same timing as the image so they stay on their spots mid-move. */
  (function () {
    const fig = $(".ed-annot"); if (!fig) return; const port = $(".x-fp", fig); if (!port) return;
    const stage = $(".ed-annot-img", port), pic = $("img", stage), hl = $(".x-fp-hl", port), cap = $(".x-fp-cap p", port), chip = $(".x-fp-cap", port), rst = $(".x-fp-x", port);
    const pins = $$(".pin", port), items = $$(".ed-pins li"), IW = 1798, IH = 3496;
    const at = pins.map(p => p.dataset.at.split(",").map(Number)), reg = pins.map(p => p.dataset.reg.split(",").map(Number));
    stage.style.width = IW + "px"; stage.style.height = IH + "px";
    let held = null, over = null, shown = null;
    /* the frame is the whole screenshot at full width, top to bottom. A focus zooms in place around the finding
       (its pin across, its area's middle down), so the area stays where the reader is already looking */
    const view = i => { const W = port.clientWidth, H = port.clientHeight, s0 = W / IW;
      if (i === null) return { s: s0, tx: 0, ty: 0 };
      /* zoom only as far as the area's full width still fits (at least 1.05×, at most 1.4×), so no finding is cut;
         a phone frame is too narrow to read at that size, so it zooms 1.9× and starts the area at its left edge */
      const [x, y, w, h] = reg[i], rx = x / 100 * IW, rw = w / 100 * IW, fy = (y + h / 2) / 100 * IH, ph = W < 560;
      const s = Math.min(1, ph ? s0 * 1.9 : Math.max(s0 * 1.05, Math.min(s0 * 1.4, W * .98 / rw)));
      const lim = (v, len, size) => Math.min(0, Math.max(len - size * s, v));
      const tx = ph ? lim(10 - rx * s, W, IW) : lim(W / 2 - (rx + rw / 2) * s, W, IW);
      return { s, tx, ty: lim(fy * (s0 - s), H, IH) }; };
    /* the highlight, and the caption chip sitting just above it (held inside the frame) */
    const box = (r, v) => { const L = v.tx + r[0] / 100 * IW * v.s, T = v.ty + r[1] / 100 * IH * v.s;
      hl.style.left = L + "px"; hl.style.top = T + "px"; hl.style.width = r[2] / 100 * IW * v.s + "px"; hl.style.height = r[3] / 100 * IH * v.s + "px";
      chip.style.left = Math.max(L, 0) + 40 + "px"; chip.style.top = Math.max(T, 22) + "px"; };
    /* still: move without the transition (first paint, resize, or placing the highlight before it fades in) */
    const snap = f => { port.classList.add("x-fp-snap"); f(); void port.offsetWidth; port.classList.remove("x-fp-snap"); };
    const paint = i => { const v = view(i);
      stage.style.transform = `translate(${v.tx}px, ${v.ty}px) scale(${v.s})`;
      /* the focused pin becomes the highlight's tag, on its top-left corner, so it never covers the cell it points at */
      pins.forEach((p, j) => { if (j === i) { p.style.left = Math.max(v.tx + reg[j][0] / 100 * IW * v.s, 0) + 18 + "px"; p.style.top = Math.max(v.ty + reg[j][1] / 100 * IH * v.s, 22) + "px"; return; }
        p.style.left = v.tx + at[j][0] / 100 * IW * v.s + "px"; p.style.top = v.ty + at[j][1] / 100 * IH * v.s + "px"; });
      if (i !== null) box(reg[i], v); else if (shown != null) box(reg[shown], v); };
    const show = () => { const i = over ?? held;
      pins.forEach((p, j) => p.setAttribute("aria-pressed", j === held)); items.forEach((l, j) => l.setAttribute("aria-pressed", j === held));
      if (i === shown) return; const prev = shown;
      fig.classList.toggle("focus", i !== null); fig.classList.toggle("zoomed", i !== null);
      pins.forEach((p, j) => p.classList.toggle("hot", j === i)); items.forEach((l, j) => l.classList.toggle("hot", j === i));
      if (i !== null) cap.innerHTML = `<span class="pin">${i + 1}</span>${esc(pins[i].dataset.t)}`;
      /* out of the full view, the highlight starts on its own area and grows with the zoom; between findings it glides */
      if (prev == null && i !== null) snap(() => box(reg[i], view(null)));
      port.classList.toggle("on", i !== null); paint(i); shown = i; };
    /* a click or tap on a card also brings its area into view if it sits off screen: the reader asked for it */
    const bring = i => { const v = view(i), r = port.getBoundingClientRect(), top = r.top + v.ty + reg[i][1] / 100 * IH * v.s - 40,
        bot = r.top + v.ty + (reg[i][1] + reg[i][3]) / 100 * IH * v.s, lid = (items[0] && getComputedStyle(items[0].parentNode).position === "sticky") ? items[0].parentNode.getBoundingClientRect().bottom + 12 : 80;
      if (top >= lid && bot <= innerHeight - 20) return; const y = scrollY + top - lid;
      window.__lenis ? window.__lenis.scrollTo(y, { duration: reduce ? 0 : .7 }) : scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" }); };
    const hold = (i, go) => { held = held === i ? null : i; over = null; show(); if (go && held !== null) bring(held); };
    snap(() => paint(null)); shown = null;
    /* hover previews from the cards only: a pin moves with the zoom, so it would slip out from under the pointer */
    pins.forEach(el => el.addEventListener("click", () => hold(+el.dataset.pin)));
    items.forEach(el => { const i = +el.dataset.pin;
      /* once a finding is selected it stays: hovering other cards no longer previews until it is let go */
      el.addEventListener("pointerenter", e => { if (e.pointerType !== "mouse" || held !== null) return; over = i; show(); });
      el.addEventListener("pointerleave", e => { if (e.pointerType !== "mouse") return; if (over === i) over = null; show(); });
      el.addEventListener("click", e => { if (e.target.closest("a")) return; e.preventDefault(); hold(i, true); });
      el.addEventListener("keydown", e => { if (e.target !== el) return; if (e.key === "Enter" || e.key === " ") { e.preventDefault(); hold(i, true); } }); });
    rst.addEventListener("click", () => { held = null; over = null; show(); });
    stage.addEventListener("click", () => { if (shown !== null) { held = null; over = null; show(); } });
    fig.addEventListener("keydown", e => { if (e.key === "Escape" && shown !== null) { held = null; over = null; show(); } });
    $(".ed-pins") && $(".ed-pins").addEventListener("keydown", e => { if (e.key === "Escape" && shown !== null) { held = null; over = null; show(); } });
    new ResizeObserver(() => snap(() => paint(shown))).observe(port);
    once(fig, () => fig.classList.add("pins-in"), { threshold: .2 });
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
    let idleT = 0;
    const stop = () => { l.stop(); box.classList.remove("auto-run"); clearTimeout(idleT); if (per && calm) idleT = setTimeout(() => { box.classList.add("auto-run"); const t = tbs[cur]; t.classList.remove("tick"); void t.offsetWidth; t.classList.add("tick"); l.resume && l.resume(); }, 9000); };
    const per = box.dataset.auto === "seq" ? 6400 : +box.dataset.auto || 0;
    if (per && calm) { box.classList.add("auto-run"); box.style.setProperty("--auto", per + "ms"); new IntersectionObserver(([e]) => box.classList.toggle("vis", e.isIntersecting && (e.intersectionRatio >= .35 || e.intersectionRect.height >= innerHeight * .35)), { threshold: TH }).observe(box); }
    tbs.forEach((t, i) => { t.addEventListener("click", () => { stop(); set(i, true); });
      t.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); stop(); const j = (i + d + tbs.length) % tbs.length; set(j, true); tbs[j].focus(); }); });
    box.addEventListener("pointerdown", e => { if (e.target.closest(".ed-tabs-p")) stop(); });
    const a = box.dataset.auto;
    if (a === "seq") l = loop(box, () => { const ba = $(".ed-ba", panels[cur]); if (ba && ba.__set && +ba.dataset.i === 0) ba.__set(1, true); else set((cur + 1) % tbs.length); }, 3200);
    else if (a) l = loop(box, () => set((cur + 1) % tbs.length), +a, { part: true });
    box.__pause = on => { if (on) { l.stop(); clearTimeout(idleT); box.classList.remove("auto-run"); } else stop(); };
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
    $$(".ed-finds .ed-fr, .ed-film .ed-fr, .x-fp, .ed-swap-stage, .ed-scr .ed-fr").forEach(el => { el.classList.add("tx-mask"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -10% 0px" }); });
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

  /* before/after slider: original left of the handle, redesign right; the reader drags it (or uses the arrow keys).
     Under it, one chip per change that can be seen in both screens. Hover a chip to see that one element outlined
     in each screen; click, tap or Enter holds it until another chip is chosen or the held one is clicked again.
     Nothing is outlined by default, and the slider never changes the highlight. */
  $$(".ed-ba.x-sbs").forEach((ba, n) => {
    const figs = $$(".ed-shot", ba); if (figs.length !== 2) return;
    const frs = figs.map(f => $(".ed-fr", f)), caps = figs.map(f => $("figcaption", f).innerHTML);
    let cmp = []; try { cmp = JSON.parse(ba.dataset.cmp || "[]"); } catch (e) {}
    const box = document.createElement("div"); box.className = "x-cmp"; box.style.setProperty("--pos", "50%");
    box.innerHTML = `<div class="mk-win"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="x-cmp-st"><div class="x-cmp-a"></div><div class="x-cmp-b"></div><div class="x-cmp-h" aria-hidden="true"><i></i></div><span class="x-cmp-la">Original</span><span class="x-cmp-lb">Redesign</span>
      <input type="range" min="0" max="100" value="50" step="1" aria-label="Compare the original and the redesign: left shows more of the original, right more of the redesign"></div></div>
      ${cmp.length ? `<div class="x-cmp-f"><span class="x-cmp-fk" id="cmpk${n}">Compare</span><div class="x-cmp-fl" role="group" aria-labelledby="cmpk${n}">${cmp.map((c, k) => `<button type="button" class="x-cmp-c" data-k="${k}" aria-pressed="false">${esc(c[0])}</button>`).join("")}</div></div>` : ""}
      <div class="x-cmp-caps"><p>${caps[0]}</p><p>${caps[1]}</p></div>`;
    $(".x-cmp-a", box).appendChild(frs[0]); $(".x-cmp-b", box).appendChild(frs[1]); ba.replaceWith(box);
    /* each change's outline, in the original (a) and the redesign (b); each layer is clipped with its own screen */
    cmp.forEach((c, k) => [1, 2].forEach(s => c[s].forEach(r => { const e = document.createElement("span"); e.className = "x-cmp-o"; e.dataset.k = k; e.setAttribute("aria-hidden", "true");
      e.style.cssText = `left:${r[0]}%;top:${r[1]}%;width:${r[2]}%;height:${r[3]}%`;
      /* the first outline in each screen carries the change's name: above the outline, or below it when the outline
         starts near the top of the screen, where the Original / Redesign labels sit */
      if (r === c[s][0]) { const b = document.createElement("b"); b.textContent = c[0]; if (r[1] < 12) b.className = "lo"; e.appendChild(b); }
      frs[s - 1].appendChild(e); })));
    const chips = $$(".x-cmp-c", box), outs = $$(".x-cmp-o", box), tabsBox = box.closest(".ed-tabs");
    let held = null, over = null;
    const show = () => { const i = over ?? held; outs.forEach(o => o.classList.toggle("on", +o.dataset.k === i));
      chips.forEach((c, k) => { c.classList.toggle("on", k === i); c.setAttribute("aria-pressed", String(k === held)); }); box.classList.toggle("hl", i !== null); };
    chips.forEach((c, k) => { c.addEventListener("pointerenter", e => { if (e.pointerType === "mouse" && held === null) { over = k; show(); } });
      c.addEventListener("pointerleave", e => { if (e.pointerType === "mouse" && over === k) { over = null; show(); } });
      c.addEventListener("click", () => { held = held === k ? null : k; over = null; show(); if (tabsBox && tabsBox.__pause) tabsBox.__pause(held !== null); }); });
    box.addEventListener("keydown", e => { if (e.key === "Escape" && held !== null) { held = null; over = null; show(); if (tabsBox && tabsBox.__pause) tabsBox.__pause(false); } });
    const st = $(".x-cmp-st", box), input = $("input", box); let drag = false;
    const set = p => { const pos = Math.max(0, Math.min(100, p)); box.style.setProperty("--pos", pos + "%"); input.value = Math.round(pos); input.setAttribute("aria-valuetext", Math.round(100 - pos) + "% redesign showing"); };
    const at = e => (e.clientX - st.getBoundingClientRect().left) / st.offsetWidth * 100;
    st.addEventListener("pointerdown", e => { drag = true; st.setPointerCapture(e.pointerId); set(at(e)); box.classList.add("drag"); });
    st.addEventListener("pointermove", e => { if (drag) set(at(e)); });
    const end = () => { drag = false; box.classList.remove("drag"); }; st.addEventListener("pointerup", end); st.addEventListener("pointercancel", end);
    input.addEventListener("input", () => set(+input.value));
    set(50);
  });

  /* rule → employee decision → design response: one step at a time, at the reader's pace. The step dots, the arrows,
     ←/→ and a swipe move through the four journey steps; headline, rule, response and screen change together. */
  (function () {
    const box = $(".x-rf"); if (!box) return;
    const ix = $$(".x-rn-ix li", box), btns = $$(".x-rn-s", box), panels = $$(".x-rf-p", box), n = panels.length;
    const prev = $(".x-pf-prev", box), next = $(".x-pf-next", box), num = $(".x-pf-n b", box), stage = $(".x-rf-stage", box);
    let cur = -1;
    const set = i => { i = Math.max(0, Math.min(n - 1, i)); if (i === cur) return; box.style.setProperty("--dir", i < cur ? -1 : 1); cur = i;
      ix.forEach((li, k) => { li.classList.toggle("on", k === cur); li.classList.toggle("done", k < cur); k === cur ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current"); });
      panels.forEach((p, k) => { p.classList.toggle("on", k === cur); p.setAttribute("aria-hidden", k !== cur); p.inert = k !== cur; });
      box.style.setProperty("--p", cur / (n - 1)); prev.disabled = cur === 0; next.disabled = cur === n - 1; num.textContent = pad(cur + 1); };
    btns.forEach((b, i) => { b.addEventListener("click", () => set(i));
      b.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); set(cur + d); btns[cur].focus(); }); });
    prev.addEventListener("click", () => set(cur - 1)); next.addEventListener("click", () => set(cur + 1));
    [prev, next].forEach(b => b.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); set(cur + d); } }));
    let sx = null, sy = 0;
    stage.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") return; sx = e.clientX; sy = e.clientY; });
    stage.addEventListener("pointerup", e => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) set(cur + (dx < 0 ? 1 : -1)); });
    stage.addEventListener("pointercancel", () => { sx = null; }); stage.style.touchAction = "pan-y";
    set(0);
  })();
  /* 03 · requirements arrive one by one */
  $$(".x-req").forEach(r => once(r, () => r.classList.add("in"), { threshold: .3 }));

  /* enlarge: the original portal and the audit shots open in a modal; Esc, the backdrop or Close shut it */
  (function () {
    const dlg = document.createElement("dialog"); dlg.className = "x-lb"; dlg.setAttribute("aria-label", "Enlarged screenshot");
    dlg.innerHTML = `<div class="x-lb-bar"><p class="x-lb-t"></p><button type="button" class="x-lb-x">Close <span aria-hidden="true">✕</span></button></div><div class="x-lb-sc" tabindex="0" data-lenis-prevent><div class="x-lb-in"></div></div>`;
    document.body.appendChild(dlg);
    const t = $(".x-lb-t", dlg), sc = $(".x-lb-sc", dlg), inner = $(".x-lb-in", dlg); let opener = null;
    dlg.addEventListener("close", () => { inner.innerHTML = ""; window.__lenis && window.__lenis.start(); if (opener) opener.focus(); });
    dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
    $(".x-lb-x", dlg).addEventListener("click", () => dlg.close());
    const open = (node, title) => { if (!node) return; opener = document.activeElement; const c = node.cloneNode(true);
      $$("button, [tabindex]", c).forEach(b => { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); }); $$("img", c).forEach(im => { im.loading = "eager"; im.classList.add("ld"); });
      inner.innerHTML = ""; inner.appendChild(c); t.textContent = title; window.__lenis && window.__lenis.stop(); dlg.showModal(); sc.scrollTop = 0; $(".x-lb-x", dlg).focus(); };
    $$(".x-zbtn[data-zoom]").forEach(b => b.addEventListener("click", () => open((() => { const d = document.createElement("div"); d.className = "ed-annot-img"; d.appendChild($(".ed-annot-img img").cloneNode()); return d; })(), "The original portal, enlarged. Details blurred.")));
    $$(".ed-shot.x-zm").forEach(f => { const fr = $(".ed-fr", f), im = $("img", f); if (!fr || !im) return; const b = document.createElement("button"); b.type = "button"; b.className = "x-zbtn x-zbtn-o"; b.textContent = "Enlarge"; b.setAttribute("aria-label", "Enlarge: " + im.alt);
      $(".mk-plate", f).appendChild(b); const go = () => open(fr, im.alt); b.addEventListener("click", go); fr.addEventListener("click", go); fr.dataset.cursor = "Enlarge"; });
  })();

  /* the design process: the reader sets the pace. A stage label, the arrows, ←/→ or a swipe on the content move
     between the four stages; the progress line, the markers, the "01 of 04" count and the content change together. */
  (function () {
    const box = $("#pf"); if (!box) return;
    const steps = $$(".x-pf-steps li", box), btns = $$(".x-pf-s", box), panels = $$(".x-pf-p", box), n = steps.length;
    const prev = $(".x-pf-prev", box), next = $(".x-pf-next", box), num = $(".x-pf-n b", box), stage = $(".x-pf-stage", box);
    let cur = 0;
    const set = i => { i = Math.max(0, Math.min(n - 1, i)); if (i === cur && box.dataset.ready) return; box.style.setProperty("--dir", i < cur ? -1 : 1); cur = i; box.dataset.ready = 1;
      steps.forEach((li, k) => { li.classList.toggle("done", k < cur); li.classList.toggle("on", k === cur); k === cur ? li.setAttribute("aria-current", "step") : li.removeAttribute("aria-current"); });
      panels.forEach((p, k) => { p.classList.toggle("on", k === cur); p.setAttribute("aria-hidden", k !== cur); p.inert = k !== cur; });
      box.style.setProperty("--p", cur); box.classList.toggle("last", cur === n - 1);
      prev.disabled = cur === 0; next.disabled = cur === n - 1; num.textContent = pad(cur + 1); };
    btns.forEach((b, i) => { b.addEventListener("click", () => set(i));
      b.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); set(cur + d); btns[cur].focus(); }); });
    prev.addEventListener("click", () => set(cur - 1)); next.addEventListener("click", () => set(cur + 1));
    [prev, next].forEach(b => b.addEventListener("keydown", e => { const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { e.preventDefault(); set(cur + d); } }));
    /* a horizontal swipe on the content steps on or back; a vertical drag stays a scroll */
    let sx = null, sy = 0;
    stage.addEventListener("pointerdown", e => { if (e.pointerType === "mouse") return; sx = e.clientX; sy = e.clientY; });
    stage.addEventListener("pointerup", e => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) set(cur + (dx < 0 ? 1 : -1)); });
    stage.addEventListener("pointercancel", () => { sx = null; });
    stage.style.touchAction = "pan-y";
    set(0);
  })();

  /* hero only: glowing particles carried on a slow, swirling current. Each one rises, brightens and, at the end of its
     life, vaporises into a few sparks; then a new one forms. The pointer (or a finger) parts them and vaporises them
     faster; a click or tap gives off a puff. Runs only while the hero is on screen; reduced motion leaves a still scatter. */
  (function () {
    const hero = $(".x-hero"), cv = hero && $(".x-dust", hero); if (!cv || !cv.getContext) return;
    const cx = cv.getContext("2d"); let W = 0, H = 0, dpr = 1, ps = [], raf = 0, vis = false, last = 0, T = 0;
    const ptr = { x: -1e4, y: -1e4, vx: 0, vy: 0, on: false };
    const R = (a, b) => a + Math.random() * (b - a), MAX = () => W < 640 ? 260 : 620;
    /* one soft glow sprite per tint, drawn once and stamped for every particle */
    const sprite = rgb => { const s = 64, c = document.createElement("canvas"); c.width = c.height = s; const g = c.getContext("2d"), r = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      r.addColorStop(0, `rgba(${rgb},1)`); r.addColorStop(.18, `rgba(${rgb},.9)`); r.addColorStop(.45, `rgba(${rgb},.25)`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, s, s); return c; };
    const SP = ["182,222,166", "221,239,212", "255,255,255", "159,208,181"].map(sprite);
    const make = (x, y, spark) => ({ x: x ?? R(0, W), y: y ?? R(0, H), r: spark ? R(1.2, 2.6) : (Math.random() < .08 ? R(4, 5.5) : R(1.8, 3.4)),
      vx: spark ? R(-1.6, 1.6) : 0, vy: spark ? R(-1.8, .4) : 0, sp: R(.55, 1.15), a: 0, peak: spark ? R(.4, .75) : R(.3, .7), t: 0,
      life: spark ? R(35, 80) : R(420, 1100), burn: 0, s: Math.random() * 4 | 0, ph: R(0, 6.28), tw: R(.02, .05), spark: !!spark });
    /* the current: a smooth, slowly changing swirl, plus a steady upward drift */
    const flow = (x, y) => { const a = Math.sin(x * .0042 + T * .0007) * 1.6 + Math.cos(y * .0051 - T * .0005) * 1.6 + Math.sin((x + y) * .0023 + T * .0003);
      return [Math.cos(a) * .45, Math.sin(a) * .3 - .32]; };
    const size = () => { const b = hero.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height;
      cv.width = W * dpr | 0; cv.height = H * dpr | 0; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(W < 640 ? 32 : 80, (W * H / 16000) | 0); ps = ps.filter(p => !p.spark).slice(0, n); while (ps.length < n) { const p = make(); p.t = R(0, p.life * .8); ps.push(p); } };
    const draw = () => { cx.clearRect(0, 0, W, H); cx.globalCompositeOperation = "lighter";
      for (const p of ps) { if (p.a < .01) continue; const d = p.r * 4; cx.globalAlpha = Math.min(1, p.a); cx.drawImage(SP[p.s], p.x - d / 2, p.y - d / 2, d, d); }
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; };
    const vapour = (p, n) => { for (let i = 0; i < n && ps.length < MAX(); i++) ps.push(make(p.x + R(-2, 2), p.y + R(-2, 2), true)); };
    const step = now => { raf = 0; const dt = Math.min(3, (now - (last || now)) / 16.67) || 1; last = now; T += dt * 16.67;
      const RAD = W < 640 ? 80 : 130;
      for (let i = ps.length - 1; i >= 0; i--) { const p = ps[i]; p.t += dt;
        if (!p.spark) { const [fx, fy] = flow(p.x, p.y); p.vx += (fx * p.sp - p.vx) * .03 * dt; p.vy += (fy * p.sp - p.vy) * .03 * dt; }
        else { p.vx *= Math.pow(.95, dt); p.vy = p.vy * Math.pow(.95, dt) - .02 * dt; }
        /* the pointer parts the particles and sets them vaporising */
        if (ptr.on) { const dx = p.x - ptr.x, dy = p.y - ptr.y, d2 = dx * dx + dy * dy; if (d2 < RAD * RAD) { const d = Math.sqrt(d2) || 1, f = 1 - d / RAD;
          p.vx += (dx / d * f * 1.1 + ptr.vx * .05 * f) * dt; p.vy += (dy / d * f * 1.1 + ptr.vy * .05 * f) * dt; if (!p.spark && f > .25) p.burn = Math.max(p.burn, f); } }
        p.x += p.vx * dt; p.y += p.vy * dt; p.ph += p.tw * dt;
        const k = p.t / p.life, tw = .78 + Math.sin(p.ph) * .22;
        if (p.burn > 0) { p.burn += .02 * dt; p.r *= Math.pow(.975, dt); if (Math.random() < .15 * dt) vapour(p, 1); }
        p.a = p.peak * tw * Math.min(1, k * 5, (1 - k) * 3) * (p.burn > 0 ? Math.max(0, 1.2 - p.burn) : 1);
        /* end of life: vaporise into sparks, and a new particle forms somewhere else */
        const gone = k >= 1 || (p.burn > 0 && p.burn >= 1.2) || p.y < -30 || p.x < -30 || p.x > W + 30 || p.y > H + 30;
        if (!p.spark && k >= .97 && !p.burnt) { p.burnt = 1; vapour(p, 3 + (Math.random() * 3 | 0)); }
        if (gone) { if (p.spark) ps.splice(i, 1); else { ps[i] = make(); if (p.y < -30) { ps[i].y = H + 10; } } } }
      ptr.vx *= .8; ptr.vy *= .8; draw(); if (vis && !document.hidden) raf = requestAnimationFrame(step); };
    const run = () => { if (calm && vis && !document.hidden && !raf) { last = 0; raf = requestAnimationFrame(step); } };
    const at = e => { const b = hero.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
    hero.addEventListener("pointermove", e => { const [x, y] = at(e); if (ptr.on) { ptr.vx = x - ptr.x; ptr.vy = y - ptr.y; } ptr.x = x; ptr.y = y; ptr.on = true; });
    hero.addEventListener("pointerleave", () => { ptr.on = false; });
    hero.addEventListener("pointerup", e => { if (e.pointerType !== "mouse") ptr.on = false; });
    hero.addEventListener("pointerdown", e => { if (!calm) return; const [x, y] = at(e); vapour({ x, y }, 14); });
    const still = () => { ps.forEach(p => { p.a = p.peak * .8; }); draw(); };
    size(); if (!calm) still();
    let rt = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { size(); if (!calm) still(); }, 150); });
    new IntersectionObserver(es => { vis = es[0].isIntersecting; run(); }).observe(hero);
    document.addEventListener("visibilitychange", run);
  })();

  function smooth() {
    const start = () => { if (reduce || !window.Lenis || !matchMedia("(pointer: fine)").matches || window.__lenis) return; const l = window.__lenis = new window.Lenis({ lerp: .1 });
      const raf = t => { l.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
      document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute("href"); if (id.length < 2) return; const tg = document.querySelector(id); if (!tg) return; e.preventDefault(); l.scrollTo(tg, { offset: -80, duration: 1.2 }); history.replaceState(null, "", id); }); };
    if (window.Lenis) start(); else addEventListener("load", start);
  }
  smooth();
})();
