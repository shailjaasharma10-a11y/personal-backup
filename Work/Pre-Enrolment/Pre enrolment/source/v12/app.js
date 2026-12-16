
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

  /* example product data (3 Lac top-up = ₹4,500, as in the real screen) */
  const TOP = [0, 200000, 300000, 400000, 500000], TOP_P = [0, 3200, 4500, 5600, 6600], SI = [300000, 500000, 700000], PAR_P = 9800, SIB_P = 4200;
  const FLEX = [{ k: "room", name: "Double the Room Rent Limit", p: 2613 }, { k: "hospi", name: "Hospi-Cash: daily allowance beyond 3 days in hospital", p: 2613 }];
  const LIMIT = 3, NAMES = { Spouse: "Rohan Mehta", "Child 1": "Myra Mehta", "Child 2": "Kabir Mehta", Father: "Suresh Rao", Mother: "Lata Rao" };
  const ELIG = ["Spouse", "Child 1", "Child 2", "Father", "Mother"];

  /* ================= PORTAL ENGINE (used twice) ================= */
  const ALLVIEWS = { details: { card: "Check details", sub: "Pre-filled from HR" }, base: { card: "Choose cover", sub: "Base policy and top-up" }, family: { card: "Add family", sub: "Members on the policy" },
    extra: { card: "Add extras", sub: "Parents, siblings, flex" }, review: { card: "Review", sub: "Check, then submit" } };
  function portalShell(id, keys, label) {
    return `<div class="app" id="${id}" role="region" aria-label="${esc(label)}">
      <div class="chrome" aria-hidden="true"><i></i><i></i><i></i><span>enrolment portal</span></div>
      <div class="p-head-band"><div class="p-top"><img class="p-logo" src="img/vidal-logo.png" alt="Vidal Health"><div class="p-user"><b>Ananya Mehta</b>Window closes in: <em>2 days</em></div></div>
        <div class="p-cards">${keys.map((k, i) => `<button type="button" class="p-card" data-i="${i}" tabindex="-1">${String(i + 1).padStart(2, "0")} ${esc(ALLVIEWS[k].card)}<small>${esc(ALLVIEWS[k].sub)}</small></button>`).join("")}</div></div>
      <div class="p-body"><div class="p-view"></div></div>
      <div class="p-foot"><button type="button" class="p-btn ghost p-back">Back</button><button type="button" class="p-btn p-next">Save and proceed</button>
        <span class="p-total">Total Premium <b class="p-prem">₹0</b> <small>yearly</small></span></div><p class="vh" aria-live="polite"></p></div>`;
  }
  function mountPortal(root, keys, opts = {}) {
    const S = { step: 0, confirmed: !!opts.confirmed, si: 500000, topOn: true, top: 2, members: ["Spouse", "Child 1"], parental: false, sibling: false, flex: {}, submitted: false };
    const body = $(".p-body", root), cards = $$(".p-card", root), next = $(".p-next", root), back = $(".p-back", root), live = $(".vh", root), prem = $(".p-prem", root);
    const top = () => S.topOn ? TOP[S.top] : 0, topP = () => S.topOn ? TOP_P[S.top] : 0, cover = () => S.si + top();
    const premium = () => topP() + (S.parental ? PAR_P : 0) + (S.sibling ? SIB_P : 0) + FLEX.reduce((a, f) => a + (S.flex[f.k] && S.topOn ? f.p : 0), 0);
    const syncTotal = () => setNum(prem, premium(), inr, true);
    const memberRow = rel => `<li class="p-m" data-rel="${esc(rel)}"><div><span><span class="rel">${esc(rel)}</span><span class="nm">${esc(NAMES[rel])}</span></span><button type="button" class="p-del" aria-label="Delete ${esc(rel)}">Delete</button></div></li>`;
    const pol = (k, name, rels, price, on) => `<div class="p-section"><div class="p-pol-h"><h4>${esc(name)} <span class="p-badge">FLOATER POLICY</span></h4><span class="pr">@ ${inr(price)} / yr</span>${toggleHTML(root.id + "-pp-" + k, name, on)}</div>
        <div class="p-rel"><b>Eligible relations (Self + 2)</b>${rels.map(r => `<span>${esc(r)}</span>`).join("")}</div>
        <div class="p-collapse${on ? " open" : ""}"><div><div class="p-row"><label>Sum insured</label><span class="p-select" style="display:inline-block">₹3,00,000</span></div></div></div></div>`;
    const V = {
      details: () => `<div class="p-section"><div class="p-sec-h"><div><h4>Hey, Ananya</h4><a>Welcome to your health benefits portal</a></div><span class="p-badge">POLICY 2026–27</span></div>
          <div class="p-fields">${[["Employee ID", "EMP-20417"], ["Date of birth", "14/03/1991"], ["Gender", "Female"], ["Age", "35"], ["E-mail", "ananya.mehta@company.com"], ["Mobile number", "+91 98XXX XXX12", 1], ["Emergency contact", "+91 98XXX XXX40", 1], ["Date of joining", "10/04/2021"]].map(f => `<label class="p-field${f[2] ? " edit" : ""}">${esc(f[0])}<span>${esc(f[1])}</span></label>`).join("")}</div></div>
        <label class="p-check"><input type="checkbox" class="p-confirm"${S.confirmed ? " checked" : ""}><span class="p-box">${CHECK}</span>Yes, I confirm that I have read and understood the parents lock-in period condition.</label>`,
      base: () => `<div class="p-section"><div class="p-sec-h"><div><h4>Base Policy</h4><a>View description</a></div><div style="text-align:right"><span class="p-badge">FLOATER POLICY</span><div style="font-size:12px;margin-top:8px;color:var(--p-body)"><b style="color:var(--p-ink)">Eligible dependants:</b> Self + ${LIMIT}</div></div></div>
          <div class="p-rel"><b>Eligible relations</b><span>Spouse</span><span>Children</span><span>Father</span><span>Mother</span></div>
          <div class="p-row"><label for="${root.id}-si">Sum insured</label><select class="p-select" id="${root.id}-si">${SI.map(v => `<option value="${v}"${v === S.si ? " selected" : ""}>${inr(v)} (Premium: ₹0)</option>`).join("")}</select></div>
          <div class="p-row"><label for="${root.id}-ton">Do you want to opt top up?</label>${toggleHTML(root.id + "-ton", "Opt for top up", S.topOn)}</div>
          <div class="p-collapse${S.topOn ? " open" : ""}" style="background:var(--p-grey)"><div><div class="p-topup"><div><h5>Increase your cover</h5><input type="range" class="p-range" id="${root.id}-top" min="1" max="4" step="1" value="${Math.max(1, S.top)}" aria-label="Top up amount"><div class="p-ticks">${TOP.slice(1).map((v, i) => `<span data-i="${i + 1}">${lac(v)}</span>`).join("")}</div></div>
            <div><div class="p-kv">Coverage <b class="pCovTop">${inr(top())}</b></div><div class="p-kv">Premium <b class="pTopP">${inr(topP())}</b></div><div class="p-kv">Per month <b class="pMon">${inr(topP() / 12)}</b></div></div></div></div></div></div>
        <div class="p-strip"><div><small>Base Coverage</small><b class="sBase">${inr(S.si)}</b><em>Premium: ₹0</em></div><span class="op">+</span><div><small>Top Up Coverage</small><b class="sTop">${inr(top())}</b><em class="sTopP">Premium: ${inr(topP())}</em></div><span class="op">=</span><div><small>Total Coverage</small><b class="sTot" data-share="cover">${inr(cover())}</b><em>Shared by the family</em></div></div>`,
      family: () => `<div class="p-section"><div class="p-members-h"><h4>Add dependants</h4><span class="p-count">Members: <b class="pCount">${S.members.length} of ${LIMIT}</b> added</span></div>
          <div style="padding:0 18px 12px;font-size:12.5px;color:var(--p-body)">Total coverage <b data-share="cover" style="display:inline-block;color:var(--p-ink)">${inr(cover())}</b> · floater, shared by everyone below</div>
          <ul class="p-mlist"><li class="p-m self"><div>Ananya Mehta | 35 years | Self</div></li>${S.members.map(memberRow).join("")}</ul>
          <div class="p-add"><button type="button" class="p-btn p-addbtn"${S.members.length >= LIMIT ? " disabled" : ""}>+ Add another member</button><div class="p-menu" hidden></div><p class="p-limit">${S.members.length >= LIMIT ? "Limit reached for this policy." : ""}</p></div></div>`,
      extra: () => `${pol("par", "Parental Policy", ["Father", "Mother"], PAR_P, S.parental)}${pol("sib", "Sibling Policy", ["Brother", "Sister"], SIB_P, S.sibling)}
        <div class="p-section"><div class="p-pol-h"><h4>Integrated Flex Options</h4></div><div class="p-flex${S.topOn ? "" : " locked"}"><p class="p-flex-note">${S.topOn ? "Each option adds to your premium." : "📌 Add top up to unlock flex"}</p>
          ${FLEX.map(f => `<div class="p-flex-row"><span>I wish to opt ${esc(f.name)} <em>@ ${inr(f.p)}</em></span>${toggleHTML(root.id + "-pf-" + f.k, f.name, !!S.flex[f.k] && S.topOn, !S.topOn)}</div>`).join("")}</div></div>`,
      review: () => `<div class="p-review">
          <div class="p-rv"><div><b>Base policy</b><span>You + ${S.members.length} · floater</span></div><i data-share="cover">${inr(cover())}</i></div>
          <div class="p-rv"><div><b>Top up</b><span>${S.topOn ? lac(top()) + " extra cover" : "Not opted"}</span></div><i>${inr(topP())}</i></div>
          <div class="p-rv"><div><b>Parental policy</b><span>${S.parental ? "Father, Mother" : "Not opted"}</span></div><i>${inr(S.parental ? PAR_P : 0)}</i></div>
          <div class="p-rv"><div><b>Sibling policy</b><span>${S.sibling ? "Added" : "Not opted"}</span></div><i>${inr(S.sibling ? SIB_P : 0)}</i></div>
          <div class="p-rv"><div><b>Flex options</b><span>${FLEX.filter(f => S.flex[f.k] && S.topOn).map(f => f.name.split(":")[0]).join(", ") || "None"}</span></div><i>${inr(FLEX.reduce((a, f) => a + (S.flex[f.k] && S.topOn ? f.p : 0), 0))}</i></div>
          <p style="margin:6px 2px 0;font-size:12.5px;color:var(--p-body)">You can change anything until the window closes.</p></div>`,
      done: () => `<div class="p-done"><span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17 19 7"/></svg></span><b>Your choices are recorded</b><p>A summary is on its way to your email. You can still make changes until the window closes.</p>${opts.driven ? "" : '<button type="button" class="p-btn p-restart" style="justify-self:center;margin-top:6px">Start again</button>'}</div>`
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
      wire(nv); layoutCards(dir !== undefined); syncFoot(); live.textContent = S.submitted ? "Choices submitted." : `Step: ${ALLVIEWS[keys[S.step]].card}.`;
    }
    function syncFoot() { back.style.visibility = S.step > 0 && !S.submitted ? "visible" : "hidden"; next.style.display = S.submitted ? "none" : ""; next.textContent = S.step === keys.length - 1 ? "Submit" : "Save and proceed";
      next.disabled = keys[S.step] === "details" && !S.confirmed; syncTotal(); }
    function go(to, dir) { if (to < 0 || to > keys.length - 1) return; const d = dir ?? (to > S.step ? 1 : -1); if (to === S.step && !S.submitted) return; S.step = to; render(d); }
    function wire(v) {
      const id = root.id, q = s => $(s, v);
      const conf = q(".p-confirm"); if (conf) conf.addEventListener("change", () => { S.confirmed = conf.checked; syncFoot(); });
      const si = q(`#${id}-si`); if (si) si.addEventListener("change", () => { S.si = +si.value; upd(); });
      const ton = q(`#${id}-ton`); if (ton) ton.addEventListener("change", () => { S.topOn = ton.checked; if (S.topOn && !S.top) S.top = 2; q(".p-collapse").classList.toggle("open", S.topOn); upd(); });
      const rg = q(`#${id}-top`); if (rg) { fill(rg); rg.addEventListener("input", () => { S.top = +rg.value; fill(rg); upd(); }); }
      function upd() { setNum(q(".sBase"), S.si, inr); setNum(q(".sTop"), top(), inr); setNum(q(".sTot"), cover(), inr, true); q(".sTopP").textContent = `Premium: ${inr(topP())}`;
        setNum(q(".pCovTop"), top(), inr); setNum(q(".pTopP"), topP(), inr); setNum(q(".pMon"), topP() / 12, inr); $$(".p-ticks span", v).forEach(s => s.classList.toggle("on", S.topOn && +s.dataset.i === S.top)); syncTotal(); }
      if (rg) $$(".p-ticks span", v).forEach(s => s.classList.toggle("on", S.topOn && +s.dataset.i === S.top));
      const list = q(".p-mlist"), add = q(".p-addbtn"), menu = q(".p-menu");
      if (add) { const refresh = () => { setNum(q(".pCount"), S.members.length, n => `${Math.round(n)} of ${LIMIT}`, true); const full = S.members.length >= LIMIT; add.disabled = full; q(".p-limit").textContent = full ? "Limit reached for this policy." : "";
          menu.innerHTML = ELIG.filter(r => !S.members.includes(r)).map(r => `<button type="button" data-rel="${esc(r)}">${esc(r)}</button>`).join(""); if (full) menu.hidden = true; };
        add.addEventListener("click", () => { menu.hidden = !menu.hidden; const m = MO(); if (!menu.hidden && m) m.animate($$("button", menu), { opacity: [0, 1], y: [-6, 0] }, { delay: m.stagger(.03), duration: .2 }); });
        menu.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; S.members.push(b.dataset.rel); menu.hidden = true; const t = document.createElement("ul"); t.innerHTML = memberRow(b.dataset.rel); const li = t.firstElementChild; li.style.display = "none"; list.appendChild(li); grow(li, true); refresh(); });
        list.addEventListener("click", e => { const b = e.target.closest(".p-del"); if (!b) return; const li = b.closest(".p-m"); S.members = S.members.filter(r => r !== li.dataset.rel); grow(li, false, () => li.remove()); refresh(); });
        refresh(); }
      [["par", "parental"], ["sib", "sibling"]].forEach(([k, key]) => { const tg = q(`#${id}-pp-${k}`); if (tg) tg.addEventListener("change", () => { S[key] = tg.checked; tg.closest(".p-section").querySelector(".p-collapse").classList.toggle("open", tg.checked); syncTotal(); }); });
      FLEX.forEach(f => { const tg = q(`#${id}-pf-${f.k}`); if (tg) tg.addEventListener("change", () => { S.flex[f.k] = tg.checked; syncTotal(); }); });
      const rs = q(".p-restart"); if (rs) rs.addEventListener("click", () => { S.submitted = false; S.step = 0; render(-1); });
    }
    next.addEventListener("click", () => { if (S.step === keys.length - 1) { S.submitted = true; render(1); toast("Submitted. In the real product, a confirmation email follows."); } else go(S.step + 1); });
    back.addEventListener("click", () => go(S.step - 1));
    cards.forEach(c => c.addEventListener("click", () => { const i = +c.dataset.i; if (opts.driven) return; if (i <= S.step || (i === S.step + 1 && !next.disabled)) { S.submitted = false; go(i); } }));
    render(); addEventListener("resize", () => layoutCards(false));
    return {
      /* driven mode: the page's scroll position chooses the step; values carry forward */
      show(i) { const n = keys.length; const sub = i >= n; const st = Math.min(i, n - 1);
        if (opts.driven) { S.parental = st >= 3; }
        if (sub === S.submitted && st === S.step) return; const dir = (sub ? n : st) > (S.submitted ? n : S.step) ? 1 : -1; S.submitted = sub; S.step = st; render(dir); }
    };
  }

  /* ================= PAGE (re-art-directed; same story, same content) ================= */
  const pad = n => String(n).padStart(2, "0");
  const label = t => `<p class="e-label">${t}</p>`;
  const frame = (inner, cls = "") => `<div class="frame ${cls}"><div class="frame-bar" aria-hidden="true"><i></i><i></i><i></i></div>${inner}</div>`;
  const img = (src, alt) => `<img src="${src}" alt="${esc(alt)}" loading="lazy" draggable="false">`;
  const STEPS = [["Details", "HR data arrives pre-filled, and the parents' lock-in rule is acknowledged before any cover is picked.", "Check details before any choice"],
    ["Cover", "Employees see who the policy covers before picking a sum insured, and the price moves with the top-up.", "Eligibility comes before the amount"],
    ["Family", "A running count against the limit shows the cap up front, not as an error at submission.", "The member limit is always visible"],
    ["Extras", "Optional policies list their eligible relations before opting in; flex unlocks with a top-up.", "Each policy shows who it covers"],
    ["Review", "The running total stays pinned and opens a full breakdown by member and policy.", "The total premium is always one tap away"],
    ["Submit", "Then it's locked for the year.", "Submit before the window closes"]];
  const RULES = [
    ["Eligible relations vary by company and policy.", "Someone tries to add a relation the policy doesn't cover", "Only list the relations this policy covers", "", "img/real-optional.png", "Shipped: each policy lists the relations it covers before anyone opts in."],
    ["Premium changes with every top-up, policy and flex option.", "The cost is hard to predict", "Keep the premium visible, and update it live", "", "img/real-topup.png", "Shipped: coverage, premium and instalments move with the top-up."],
    ["Integrated flex depends on the top-up.", "People try to pick flex without one", "Keep flex locked: 'Add top up to unlock flex'", "", "img/real-flexlock.png", "Shipped: flex stays locked, with the reason, until a top-up is chosen."],
    ["Some choices can't be undone.", "Someone misses the consequence", "Confirm the lock-in before any choice is made", "irrev", "img/real-consent.png", "Shipped: the parents' lock-in is confirmed before any cover is picked."],
    ["Every company has its own rules.", "One fixed flow won't fit", "Make each difference a setting", "", "img/real-steps.png", "Shipped: the same steps for every company; only the configured ones appear."]
  ];
  function CO() { return [
    { n: "Company A", c: "#0E5A8A", login: "Email + OTP", rules: { Parents: 1, "Top-up": 1, Flex: 1 } },
    { n: "Company B", c: "#7A2E8E", login: "Username + password", rules: { Parents: 1, "Top-up": 0, Flex: 1 } },
    { n: "Company C", c: "#1D7A55", login: "Single sign-on", rules: { Parents: 0, "Top-up": 1, Flex: 0 } }]; }

  const Q = [
    { t: "Who can I add?", p: "Who can be covered changes by company and by policy.", c: "The relation list only shows people this policy covers, with a live member count.", w: "Nobody should find a rule by breaking it.",
      ui: `<div class="mini" id="who"><div class="p-body"><div class="p-section" style="margin:0"><div class="p-members-h"><h4>Add dependants</h4><span class="p-count">Members: <b class="wCount">1 of ${LIMIT}</b> added</span></div>
        <div style="padding:0 18px 12px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12.5px;color:var(--p-body)">Parents covered in <span class="seg" role="group" aria-label="Where this company covers parents"><span class="seg-ind"></span><button type="button" aria-pressed="true" data-v="base">Base policy</button><button type="button" aria-pressed="false" data-v="parental">Parental policy</button></span></div>
        <ul class="p-mlist wList"><li class="p-m self"><div>Ananya Mehta | 35 years | Self</div></li></ul>
        <div class="p-add"><button type="button" class="p-btn wAdd" aria-expanded="false">+ Add dependent</button><div class="wMenu" hidden><ul class="rel-list"></ul></div><p class="p-limit wNote"></p></div></div></div></div>`,
      cap: "Add someone, then switch where parents are covered. Example family." },
    { t: "₹5L doesn't mean ₹5L.", p: "A top-up changes both total cover and premium.", c: "Base, top-up and total sit side by side and move together, with the price right next to them.", w: "You can't judge a top-up without seeing what it adds up to.",
      ui: `<div class="e-sum"><div><span>Base</span><b>₹5,00,000</b></div><div><span>+ Top-up</span><b class="cvTopV">₹3,00,000</b></div><div class="tot"><span>= Total cover</span><b class="cvTot">₹8,00,000</b></div><div class="prem"><span>Top-up premium</span><b class="cvP">₹4,500</b><small class="cvM">₹375</small></div></div>
        <div class="slider-row"><label for="cvTop">Top-up <output class="cvOut">3 Lac</output></label><input type="range" class="p-range" id="cvTop" min="0" max="4" step="1" value="2" aria-label="Top up amount"></div>`,
      cap: "Drag the top-up. 3 Lac at ₹4,500 matches the real screen. Example prices." },
    { t: "What does “floater” actually mean?", p: "“Floater” is a policy word. It doesn't say whose money it is.", c: "In the product, every policy shows its type, and individual cover asks for a sum insured per member. Here's the idea behind it: one shared pool.", w: "A family that understands the pool chooses the right cover.",
      ui: `<div class="e-pool"><div class="vis-3d"><canvas class="canvas-3d" id="poolCanvas" aria-hidden="true"></canvas></div><div class="e-pool-num"><b class="flLeft">₹5,00,000</b><span>left in the family pool</span></div></div>
        <div class="e-claims" id="claims">${["Ananya", "Rohan", "Myra", "Kabir"].map((n, i) => `<button type="button" data-i="${i}">${n} claims ₹1L</button>`).join("")}<button type="button" class="flReset">Reset</button></div><p class="e-cap flSay" aria-live="polite">Everyone draws from the same ₹5L.</p>`,
      cap: "Explainer." },
    { t: "I can't undo this later.", p: "Drop parents' cover once and some companies won't let you add it back.", c: "Shipped: the lock-in moved out of a six-bullet pop-up into its own checkbox on the welcome page. Next: show the consequence right at the removal.", w: "The consequence should appear before the decision.", tone: "irrev",
      ui: `<p class="e-label e-tag">Proposed next</p><div class="mini" id="undo"><div class="p-body"><div class="p-section" style="margin:0"><div class="p-pol-h"><h4>Parental Policy <span class="p-badge">RENEWAL</span></h4><span class="pr undoState">Covered · ${inr(PAR_P)} / yr</span></div>
            <div class="p-rel"><b>Covered last year</b><span>Father</span><span>Mother</span></div>
            <div style="padding:0 12px 12px"><button type="button" class="p-btn line undoBtn">Remove parents' cover</button></div>
            <div class="confirm" hidden><p><b>Remove parents' cover now and you can't add it back in any future year.</b>Your parents stay covered until you remove it.</p><div class="acts"><button type="button" class="p-btn keepBtn">Keep cover</button><button type="button" class="p-btn warn rmBtn">Remove cover</button></div></div></div></div></div>
          <div class="e-plain"><p class="e-label">Proposed copy</p><p class="from">Employees opting out of the parental policy will not be permitted to opt in during subsequent policy years.</p><p class="to">Remove parents' cover now and you can't add it back in any future year.</p></div>`,
      cap: "" },
    { t: "What's this going to cost me?", p: "The premium moves with every top-up, policy and flex option.", c: "Price beside every option, and a total premium that stays on screen and updates as you choose.", w: "No one should have to go somewhere else to find out what a choice costs.",
      ui: `<div class="e-readout"><b class="cmTot">₹4,500</b><span>total premium, yearly</span></div>
        <div class="mini" id="cost"><div class="p-body"><div class="p-section" style="margin:0">
          <div class="p-row"><label for="cmSi">Base cover · paid by employer</label><select class="p-select" id="cmSi">${SI.map(v => `<option value="${v}"${v === 500000 ? " selected" : ""}>${inr(v)}</option>`).join("")}</select></div>
          <div class="p-row"><label for="cmTop">Top-up</label><select class="p-select" id="cmTop">${TOP.map((v, i) => `<option value="${i}"${i === 2 ? " selected" : ""}>${v ? lac(v) + " · " + inr(TOP_P[i]) : "None"}</option>`).join("")}</select></div>
          <div class="p-row"><label for="cmPar">Parental policy · ${inr(PAR_P)} / yr</label>${toggleHTML("cmPar", "Parental policy")}</div>
          <div class="p-row"><label for="cmFx">Double the room rent limit · ${inr(2613)} <span class="cmLock" style="font-weight:400;color:var(--p-muted)"></span></label>${toggleHTML("cmFx", "Integrated flex")}</div></div></div>
          <div class="p-foot"><span style="margin-right:auto;color:#CFE3E3;font-size:12.5px" class="cmMon">≈ ₹375 a month</span><span class="p-total">Total Premium <b class="cmPay">₹4,500</b> <small>yearly</small></span></div></div>`,
      cap: "Change anything; the total follows. Example prices." },
    { t: "One portal. Different rules.", p: "The portal serves 74+ companies, each with its own mix of policies.", c: "Every difference is a setting. The steps and components stay the same.", w: "One product to maintain, and the same experience for every employee.",
      ui: `<div class="cfg" id="cfg"><div class="cfg-tabs" role="tablist" aria-label="Company settings"><span class="cfg-ind" aria-hidden="true"></span>${CO().map((c, i) => `<button type="button" role="tab" aria-selected="${!i}" data-i="${i}"><i style="background:${c.c}"></i>${c.n}</button>`).join("")}</div>
          <div class="cfg-rules"></div>
          <div class="mini" style="--brand:${CO()[0].c}"><div class="cfg-head"><span class="cfg-logo">A</span><b class="cfg-name">Company A</b><span class="cfg-login">Email + OTP</span></div><div class="cfg-sections"></div><div class="cfg-cta"><span>Save and proceed</span></div></div></div>`,
      cap: "Illustration." }
  ];

  /* ---------- story ---------- */
  const fig = (src, alt, cap, cls = "") => `<figure class="s-fig ${cls}">${frame(img(src, alt))}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  const tag = t => `<span class="s-tag">${t}</span>`;

  /* opening */
  const hero = `<section class="s-open" id="overview"><div class="wrap">
      <div class="s-open-g"><div class="s-open-t">
        <p class="e-label" data-h="meta">Pre-Enrolment Portal <span class="sl">/</span> Bajaj Finserv Health <span class="sl">/</span> 2026</p>
        <h1 class="s-h1"><span class="ln"><span data-h="line">A complicated decision</span></span><span class="ln"><span data-h="line">shouldn't feel this</span></span><span class="ln"><span data-h="line">complicated.</span></span></h1>
        <p class="s-lede" data-h="copy">Once a year, employees get a short window to choose health cover for their whole family: who's covered, how much, which extras, what it costs, and which conditions lock them in. The original portal asked them to do all of it on one long page.</p>
        <p class="s-lede s-lede-2" data-h="copy">I redesigned that experience so each decision comes with what you need to understand it.</p></div>
        <figure class="s-open-shot" data-h="shot"><div class="e-parallax">${frame(img("img/real-base.png", "The redesigned Base Policy step: sum insured, top-up and the total cover side by side."))}</div><figcaption>The redesigned cover step.</figcaption></figure></div>
      <dl class="s-meta" data-h="copy"><div><dt>My role</dt><dd>Product Design · UX · UI</dd></div><div><dt>Team</dt><dd>2 PMs + engineering</dd></div><div><dt>Product</dt><dd>Employee health-insurance enrolment</dd></div><div><dt>Scale</dt><dd>74+ companies on the portal</dd></div></dl>
    </div></section>`;

  /* the numbers made me look closer */
  const numbers = `<section class="s-num" id="numbers"><div class="wrap">
      <p class="e-label">Where it started</p>
      <h2 class="s-h2" data-r>The numbers made me look closer.</h2>
      <div class="s-num-g">
        <div class="s-num-big" data-r><b data-count="33609" data-fmt="int">33,609</b><p>enrolments submitted across Schneider Electric, FIS, Zepto and Everest.</p></div>
        <div class="s-num-story" data-r><p>Most people finish. That's the first thing the enrolment reports say. But when I looked at one company closely, Zepto, the shape of it caught my attention.</p></div>
      </div>
      <div class="s-zep">
        <div class="s-zep-h" data-r><p class="e-label">Zepto · 2026 enrolment window</p><p class="s-zep-k"><b data-count="6247" data-fmt="int">6,247</b> employees in the data</p></div>
        <div class="s-split" data-r role="img" aria-label="Of 6,247 Zepto employees, 5,179 submitted (82.9%) and 1,068 did not submit."><span class="a" style="flex:5179"><b>5,179</b> submitted</span><span class="b" style="flex:1068"><b>1,068</b> didn't</span></div>
        <div class="s-zep-r">
          <div class="s-zep-pct" data-r><b data-count="82.9" data-fmt="pct">82.9%</b><span>completed enrolment</span></div>
          <div class="s-zep-story" data-r><p>About one in six didn't submit. The data can't tell me why. Some may have been happy with last year's cover, which carried forward by default. Others may have stopped partway.</p>
            <p>The members told a similar story: <b>14,294</b> family members were declared, and <b>12,751</b> of them were in enrolments that got submitted.</p>
            <p class="s-q">So I asked a narrower question: what were employees being asked to understand before they could press submit?</p></div></div>
      </div>
      <p class="s-src">Zepto figures are Zepto only, from its enrolment report of 30 Sep 2026. They show where to look, not what caused it, and aren't an average across all companies.</p>
    </div></section>`;

  /* the original portal, annotated */
  const OBS = [
    { x: 52, y: 25, t: "Every plan is its own wall of tables.", d: "Parental plan, super top-up, in-laws plan, another super top-up. Each repeats the same columns, so the page reads as one long form, not a set of decisions." },
    { x: 22, y: 44, t: "The same family appears again and again.", d: "Parents are entered under the plan, then listed again under the top-up, labelled “Adult-60”. Working out who is actually covered means scanning several tables." },
    { x: 58, y: 31, t: "Cover, top-up, deductible and premium never sit together.", d: "Sum insured is in one table, the top-up and deductible in another, each premium in red in its own column. The total only appears near the bottom." },
    { x: 38, y: 86, t: "The conditions that lock you in come last.", d: "Lock-in periods are highlighted in yellow per row, while the rules behind them sit in a long block of notes just above Confirm." }];
  const portal = `<section class="s-old" id="why"><div class="wrap">
      <p class="e-label">The original portal</p>
      <h2 class="s-h2" data-r>Then I looked at the portal employees were using.</h2>
      <p class="s-intro" data-r>This is the enrolment page from the original portal. I reviewed it against the product requirements, decision by decision, from the employee's side of the screen.</p>
      <div class="s-old-g">
        <figure class="s-old-shot" data-r><div class="s-old-img">${img("img/old-portal.png", "The original enrolment portal: a single long page of tables for the parental plan, super top-up and in-laws plan, followed by a long block of notes and a Confirm button.")}${OBS.map((o, i) => `<span class="pin" style="left:${o.x}%;top:${o.y}%">${i + 1}</span>`).join("")}</div>
          <figcaption>The original portal, one page. Company and personal details blurred.</figcaption></figure>
        <ol class="s-obs">${OBS.map((o, i) => `<li data-r><span class="pin">${i + 1}</span><div><h3>${o.t}</h3><p>${o.d}</p></div></li>`).join("")}</ol>
      </div>
      <p class="s-src">Observations from reviewing the interface and the PRD, not from usability testing.</p>
    </div></section>`;

  /* the turning point */
  const turn = `<section class="s-turn" id="problem"><div class="wrap">
      <p class="e-label">The turning point</p>
      <h2 class="s-h2" data-r>The real challenge wasn't the number of fields.</h2>
      <div class="s-turn-g">
        <p class="s-turn-p" data-r>Cleaning up a dense form wouldn't have been enough. Every choice on that page depended on others: who you can add depends on the policy, what a top-up gives you depends on the base, what you pay depends on all of it, and some choices can't be undone. Employees were being asked to understand those rules at the same moment they made the decision.</p>
        <ol class="s-chain">
          <li data-r><span class="k">What the data raised</span><p>At Zepto, about one in six employees in the data didn't submit. An open question, not an explanation.</p></li>
          <li data-r><span class="k">What I observed</span><p>Interconnected choices spread across repeated tables, with the conditions at the end.</p></li>
          <li data-r class="hl"><span class="k">What I needed to solve</span><p>Explain each rule at the moment its decision is made.</p></li>
        </ol></div>
    </div></section>`;

  /* principles, each emerging from a problem */
  const PRIN = [
    ["Plans are presented as tables to fill in.", "Help employees understand an option before asking them to choose it.", "img/real-optional.png", "Each optional policy names who it covers before you opt in."],
    ["Cover and premium sit in different tables.", "Keep a choice and its consequence together.", "img/real-topup.png", "Coverage, premium and instalments move with the top-up."],
    ["Restrictions are noted at the end of the page.", "Show eligibility and restrictions where they matter.", "img/real-flexlock.png", "Flex stays locked, with the reason, until a top-up is chosen."],
    ["Everything is asked on one page.", "Break enrolment into steps without hiding what matters.", "img/real-steps.png", "Base policy, optional policies and flex benefits as separate steps."],
    ["Each company has its own mix of policies.", "Keep one journey; let the rules vary.", "img/real-premium-bar.png", "The same steps and a running total, whatever the company configures."]];
  const thinking = `<section class="s-think" id="found"><div class="wrap">
      <p class="e-label">How I approached it</p>
      <h2 class="s-h2" data-r>I started designing around decisions, not fields.</h2>
      <p class="s-intro" data-r>Instead of asking how to fit every field on screen, I asked what an employee needs to know at each moment, and turned each problem into a rule for myself.</p>
      <ol class="s-prin">${PRIN.map((p, i) => `<li data-r><div class="s-prin-t"><span class="n">${pad(i + 1)}</span><p class="from">${p[0]}</p><h3>${p[1]}</h3></div><figure>${frame(img(p[2], p[3]))}<figcaption>${p[3]}</figcaption></figure></li>`).join("")}</ol>
    </div></section>`;

  /* decisions, each with its own composition */
  const DEC = [
    { h: "Who can I add?", lay: "a", rule: RULES[0][0], ch: Q[0].p, dec: Q[0].c, ez: Q[0].w, ui: Q[0].ui, cap: Q[0].cap, label: "Shipped behaviour · example family" },
    { h: "What does additional cover actually give me?", lay: "c", rule: RULES[1][0], ch: Q[1].p, dec: Q[1].c, ez: Q[1].w, ui: Q[1].ui, cap: Q[1].cap, label: "Example prices",
      extra: `<div class="s-iter"><p class="e-label">What I tried first</p><p class="s-iter-p">An earlier version filled the selected panel in solid teal. It made the panel the loudest thing on the page, louder than the numbers inside it. The shipped version uses light grey, with the price beside the cover.</p>
        <div class="e-cmp" data-mode="reveal"><div class="e-cmp-tabs" role="tablist" aria-label="Comparison style"><button type="button" role="tab" aria-selected="true" data-m="reveal">Reveal</button><button type="button" role="tab" aria-selected="false" data-m="sticky">Sticky</button><button type="button" role="tab" aria-selected="false" data-m="slide">Slide over</button></div>
          <div class="e-cmp-stage" id="reveal" style="--pos:50%"><div class="ly b"><img src="img/cmp-before.png" alt="Iteration: the Base Policy step with the selected panel in solid teal." loading="lazy" draggable="false"></div><div class="ly a"><img src="img/cmp-after.png" alt="Shipped: the same step with the panel in light grey and the price beside the cover." loading="lazy" draggable="false"></div>
            <div class="line" aria-hidden="true"><span class="knob"><svg viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></span></div><input type="range" min="0" max="100" step=".5" value="50" aria-label="Compare iteration and shipped"></div>
          <div class="e-cmp-cap"><p><b>Iteration.</b> Solid teal panel.</p><p><b>Shipped.</b> Light grey, price beside the cover.</p></div></div></div>` },
    { h: "What does family floater mean?", lay: "b", rule: "Every policy shows its type; individual cover asks for a sum insured per member.", ch: Q[2].p, dec: Q[2].c, ez: Q[2].w, ui: Q[2].ui, cap: "", label: "Explainer · illustrative, not a product screen" },
    { h: "What happens if I opt out?", lay: "d", rule: RULES[3][0], ch: Q[3].p, dec: Q[3].c, ez: Q[3].w, tone: "irrev",
      ui: `<div class="s-vs"><figure>${frame(img("img/old-notes.png", "The original portal's notes: lock-in rules in a long bulleted block above Confirm."))}<figcaption>${tag("Original")} The lock-in rule sits inside a block of notes, after the choices.</figcaption></figure>
        <figure>${frame(img("img/real-consent.png", "The shipped welcome page: a two-point disclaimer and a checkbox to confirm the parents' lock-in."))}<figcaption>${tag("Shipped")} Confirmed on the welcome page, before any cover is picked.</figcaption></figure></div>
        <div class="s-next"><p class="e-label">Proposed next, not shipped</p>${Q[3].ui.replace('<p class="e-label e-tag">Proposed next</p>', "")}</div>`, cap: "" },
    { h: "What will this cost me?", lay: "b", rule: RULES[1][0], ch: Q[4].p, dec: Q[4].c, ez: Q[4].w, ui: Q[4].ui + `<figure class="s-strip">${frame(img("img/real-premium-bar.png", "The shipped running total: Save and proceed beside Total Premium ₹14,045 yearly."))}<figcaption>${tag("Shipped")} The running total stays pinned at the bottom of every step.</figcaption></figure>`, cap: Q[4].cap, label: "Example prices" },
    { h: "How can this work across different companies?", lay: "c", rule: RULES[4][0], ch: Q[5].p, dec: Q[5].c, ez: Q[5].w, ui: Q[5].ui, cap: "", label: "Illustration of configuration" }];
  const decisions = `<section class="s-dec" id="redesign"><div class="wrap">
      <p class="e-label">The decisions</p>
      <h2 class="s-h2" data-r>Every decision had a reason.</h2>
      <p class="s-intro" data-r>Six questions an employee like Ananya, choosing cover for herself, her spouse, two children and her parents, would ask. Each one shaped a part of the product.</p>
      ${DEC.map((d, i) => `<article class="s-d lay-${d.lay} ${d.tone || ""}" id="sc${i}">
        <div class="s-d-t"><p class="s-d-n">${pad(i + 1)}</p><h3 class="s-d-h">${esc(d.h)}</h3>
          <p class="s-d-ch">${esc(d.ch)}</p>
          <dl class="s-d-dl"><div><dt>The rule</dt><dd>${esc(d.rule)}</dd></div><div><dt>What I did</dt><dd>${esc(d.dec)}</dd></div><div><dt>What's easier now</dt><dd>${esc(d.ez)}</dd></div></dl></div>
        <div class="s-d-v">${d.label ? `<p class="s-d-label">${d.label}</p>` : ""}<div class="e-ui">${d.ui}</div>${d.cap ? `<p class="e-cap">${esc(d.cap)}</p>` : ""}</div>
        ${d.extra ? `<div class="s-d-x">${d.extra}</div>` : ""}</article>`).join("")}
    </div></section>`;

  /* the whole journey */
  const journey = `<section class="s-journey" id="experience"><div class="wrap">
      <p class="e-label">Bringing the pieces together</p>
      <h2 class="s-h2" data-r>Six steps, one decision at a time.</h2>
      <p class="s-intro" data-r>Details, cover, family, extras, review, submit. Each step carries one of the decisions above, with the running total along the bottom.</p>
      <div class="e-steps" role="tablist" aria-label="Enrolment steps"><span class="e-line" aria-hidden="true"><i></i></span>${STEPS.map((s, i) => `<button type="button" role="tab" aria-selected="${!i}" data-i="${i}"><span class="n">${pad(i + 1)}</span><b>${s[0]}</b></button>`).join("")}</div>
      <div class="e-jstage"><div class="e-jdesc" aria-live="polite"><span class="k"></span><b>${STEPS[0][2]}</b><span class="d">${STEPS[0][1]}</span></div><div class="e-jui">${frame(`<div class="e-jshots">${["details","cover","family","extras","review","submit"].map((k, i) => `<img class="${i ? "" : "on"}" src="img/j-${k}.jpg" alt="${esc(["Welcome page with personal details pre-filled from HR.","Base Policy: sum insured, top-up slider, coverage and premium side by side.","Add dependants, with the member count against the limit.","Optional policies, each listing the relations it covers.","Sum insured details: every member, policy and premium in one breakdown.","The full breakdown, reviewed before submitting."][i])}" loading="lazy" draggable="false">`).join("")}</div>`)}</div></div>
      <div class="e-film" data-r><div class="e-film-k"><span class="e-label">The product, end to end</span><span class="e-cap">Sign-in to submission · example data</span></div>
        ${frame(`<div class="film-box"><iframe src="img/portal-film.html" title="Pre-Enrolment Portal film: sign-in to submission" loading="lazy"></iframe></div>`, "xl")}</div>
    </div></section>`;

  /* the before and after */
  const BA = [
    ["One long page → one decision at a time", "img/old-portal.png", "The original portal: every plan on one long page.", "img/real-steps.png", "The redesign: base policy, optional policies and flex benefits as separate steps.", "The page stopped being a form to get through and became a sequence of decisions.", "tall"],
    ["The family, entered once", "img/old-dup.png", "Parents listed under the top-up again, with the plan's member table repeated.", "img/real-members.png", "Add dependants: one list, with a member count against the limit.", "Who's covered is one list you build, not something to reconstruct across tables."],
    ["Cover and cost, side by side", "img/old-cost.png", "Sum insured, top-up, deductible and premium in separate tables and columns.", "img/real-topup.png", "Coverage, premium and instalments move together with the top-up.", "You see what a top-up adds and costs in the same place you choose it."],
    ["Conditions before commitment", "img/old-notes.png", "Lock-in and opt-out rules in a long block of notes above Confirm.", "img/real-consent.png", "The parents' lock-in confirmed on the welcome page, before any choice.", "The rule that can't be undone is understood before anything is chosen.", "irrev"],
    ["The total, always in view", "img/old-total.png", "One total premium, near the bottom of the page.", "img/real-premium-bar.png", "Total premium pinned at the bottom of every step, with a breakdown.", "The cost of each choice is visible as you make it, not at the end."]];
  const before = `<section class="s-ba" id="results"><div class="wrap">
      <p class="e-label">The before and after</p>
      <h2 class="s-h2" data-r>Same decisions. A different way to make them.</h2>
      <div class="s-ba-k" aria-hidden="true"><span>Original portal</span><span>Redesign, shipped</span></div>
      ${BA.map((b, i) => `<article class="s-ba-row ${b[6] || ""}" data-r><h3 class="s-ba-h"><span>${pad(i + 1)}</span>${esc(b[0])}</h3>
        <figure class="o">${frame(img(b[1], b[2]))}<figcaption>${esc(b[2])}</figcaption></figure>
        <figure class="n">${frame(img(b[3], b[4]))}<figcaption>${esc(b[4])}</figcaption></figure>
        <p class="s-ba-why">${esc(b[5])}</p></article>`).join("")}
    </div></section>`;

  /* measurement + reflection + close */
  const measure = `<section class="s-measure" id="learned"><div class="wrap">
      <p class="e-label">Measuring it honestly</p>
      <h2 class="s-h2" data-r>What I could measure, and what I'd measure next.</h2>
      <div class="s-m-g">
        <div data-r><h3 class="s-m-h">What the data establishes</h3><p>33,609 enrolments were submitted across four companies on the portal. At Zepto, 5,179 of 6,247 employees in the data submitted (82.9%), declaring 12,751 members in those enrolments.</p></div>
        <div data-r><h3 class="s-m-h">What it can't</h3><p>There's no comparable before-and-after measurement, so these numbers can't show whether the redesign changed completion. They describe how the flow performed, not why some people didn't submit.</p></div>
        <div data-r><h3 class="s-m-h">What I'd measure next <span class="s-tag">Proposed</span></h3><ul><li>Completion and drop-off at each step</li><li>Time to complete enrolment</li><li>Eligibility errors, like adding a relation the policy doesn't cover</li><li>Support queries during the window</li><li>The same Zepto numbers, next window</li></ul></div>
      </div>
      <div class="s-reflect" data-r><p class="e-label">What I learned</p><p>Complex benefits aren't hard because there's too much information. They're hard when the information arrives at the wrong moment. Most of the design work was moving each rule to the decision it belongs to, and keeping one journey steady while every company's rules changed underneath it.</p></div>
    </div></section>
    <section class="s-close" id="end"><div class="wrap"><h2 class="s-close-h" data-r>Make the complex easier to understand, one decision at a time.</h2>
      <footer class="e-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer></div></section>`;

  $("#page").innerHTML = hero + numbers + portal + turn + thinking + decisions + journey + before + measure;
  const NAV = [["Overview", ["overview", "numbers"]], ["Problem", ["why", "problem"]], ["Approach", ["found"]], ["Design", ["redesign", "experience"]], ["Results", ["results", "learned", "end"]]];
  $("#links").innerHTML = NAV.map(g => `<li><a href="#${g[1][0]}">${g[0]}</a></li>`).join("");
  /* #01 who can I add */
  (function () {
    const w = $("#who"); if (!w) return; let members = ["Spouse"], parentsIn = "base";
    const list = $(".wList", w), add = $(".wAdd", w), menu = $(".wMenu", w), rl = $(".rel-list", menu), seg = $(".seg", w), ind = $(".seg-ind", seg);
    const row = rel => { const t = document.createElement("ul"); t.innerHTML = `<li class="p-m" data-rel="${esc(rel)}"><div><span><span class="rel">${esc(rel)}</span><span class="nm">${esc(NAMES[rel])}</span></span><button type="button" class="p-del" aria-label="Delete ${esc(rel)}">Delete</button></div></li>`; return t.firstElementChild; };
    const elig = r => !(parentsIn === "parental" && (r === "Father" || r === "Mother"));
    const fam = () => scene("family", s => s.layout(["Self", ...members]));
    const paintMenu = () => { rl.innerHTML = ELIG.filter(r => !members.includes(r)).map(r => elig(r) ? `<li><span>${r}</span><button type="button" class="p-btn" style="padding:7px 10px" data-rel="${r}">Add</button></li>` : `<li class="no"><span>${r}</span><span class="st">Under parental policy</span></li>`).join(""); };
    const refresh = () => { setNum($(".wCount", w), members.length, n => `${Math.round(n)} of ${LIMIT}`, true); const full = members.length >= LIMIT; add.disabled = full; $(".wNote", w).textContent = full ? "Limit reached for this policy. Delete someone to add a different relation." : ""; paintMenu(); if (full && !menu.hidden) { grow(menu, false, () => { menu.hidden = true; menu.style.display = ""; }); add.setAttribute("aria-expanded", "false"); } fam(); };
    members.forEach(m => list.appendChild(row(m)));
    add.addEventListener("click", () => { const open = menu.hidden; add.setAttribute("aria-expanded", String(open)); if (open) { menu.hidden = false; grow(menu, true); const m = MO(); if (m) m.animate($$("li", rl), { opacity: [0, 1], x: [-8, 0] }, { delay: m.stagger(.04), duration: .25 }); } else grow(menu, false, () => { menu.hidden = true; menu.style.display = ""; }); });
    rl.addEventListener("click", e => { const b = e.target.closest("button[data-rel]"); if (!b) return; members.push(b.dataset.rel); const li = row(b.dataset.rel); li.style.display = "none"; list.appendChild(li); grow(li, true); refresh(); });
    list.addEventListener("click", e => { const b = e.target.closest(".p-del"); if (!b) return; const li = b.closest(".p-m"); members = members.filter(r => r !== li.dataset.rel); grow(li, false, () => li.remove()); refresh(); });
    const place = (btn, anim) => { const m = anim ? MO() : null, to = { x: btn.offsetLeft - 4, width: btn.offsetWidth + "px" }; if (m) m.animate(ind, to, SNAPPY); else { ind.style.transform = `translateX(${to.x}px)`; ind.style.width = to.width; } };
    $$("button", seg).forEach(b => b.addEventListener("click", () => { parentsIn = b.dataset.v; $$("button", seg).forEach(x => x.setAttribute("aria-pressed", String(x === b))); place(b, true);
      if (parentsIn === "parental") { const gone = members.filter(r => !elig(r)); gone.forEach(r => { const li = $(`.p-m[data-rel="${r}"]`, list); if (li) grow(li, false, () => li.remove()); }); members = members.filter(elig); } refresh();
      const m = MO(); if (m && !menu.hidden) m.animate($$("li", rl), { opacity: [0, 1], y: [4, 0] }, { delay: m.stagger(.03), duration: .2 }); }));
    requestAnimationFrame(() => place($('[aria-pressed="true"]', seg), false)); addEventListener("resize", () => place($('[aria-pressed="true"]', seg), false)); refresh();
  })();
  /* #02 cover */
  (function () {
    const r = $("#cvTop"); if (!r) return;
    const draw = () => { const i = +r.value, t0 = TOP[i], p0 = TOP_P[i]; fill(r); $(".cvOut").textContent = lac(t0); setNum($(".cvTot"), 500000 + t0, inr, true); setNum($(".cvP"), p0, inr); setNum($(".cvM"), p0 / 12, inr);
      scene("cover", s => s.set(i, t0 / 500000)); };
    r.addEventListener("input", draw); draw();
  })();
  /* #03 floater */
  (function () {
    const c = $("#claims"); if (!c) return; let used = 0; const POOL = 500000;
    const paint = who => { setNum($(".flLeft"), POOL - used, inr, true); scene("floater", s => s.set((POOL - used) / POOL, who)); $$("button[data-i]", c).forEach(b => b.disabled = used >= POOL); };
    c.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("flReset")) { used = 0; $(".flSay").textContent = "Everyone draws from the same ₹5L."; paint(); return; }
      if (used >= POOL) return; used += 100000; const n = b.textContent.split(" ")[0]; $(".flSay").textContent = used >= POOL ? `${n}'s claim uses the last of it. The pool is empty for everyone.` : `${n} used ₹1L. The whole family now has ${L(POOL - used)} left.`; paint(+b.dataset.i); });
    paint();
  })();
  /* #04 undo, proposed */
  (function () {
    const u = $("#undo"); if (!u) return; const btn = $(".undoBtn", u), box = $(".confirm", u), st = $(".undoState", u);
    btn.addEventListener("click", () => { if (!box.hidden) return; box.hidden = false; grow(box, true); btn.disabled = true; const m = MO(); if (m) m.animate($$("p, .acts", box), { opacity: [0, 1], y: [6, 0] }, { delay: m.stagger(.15, { startDelay: .12 }), duration: .3 }); });
    $(".keepBtn", u).addEventListener("click", () => grow(box, false, () => { box.hidden = true; box.style.display = ""; btn.disabled = false; }));
    $(".rmBtn", u).addEventListener("click", () => { st.textContent = "Removed · can't be added back"; btn.textContent = "Removed"; const m = MO(); if (m) m.animate(st, { opacity: [0, 1], y: [-4, 0] }, { duration: .3 });
      grow(box, false, () => { box.hidden = true; box.style.display = ""; }); });
  })();
  /* #05 cost */
  (function () {
    const c = $("#cost"); if (!c) return; const si = $("#cmSi"), tp = $("#cmTop"), par = $("#cmPar"), fx = $("#cmFx");
    const draw = () => { const i = +tp.value, lock = i === 0; if (lock) fx.checked = false; fx.disabled = lock; $(".cmLock").textContent = lock ? "· 📌 add top up to unlock" : "";
      const pay = TOP_P[i] + (par.checked ? PAR_P : 0) + (fx.checked ? 2613 : 0);
      setNum($(".cmPay"), pay, inr, true); setNum($(".cmTot"), pay, inr, true); setNum($(".cmMon"), pay / 12, v => `≈ ${inr(v)} a month`); scene("coins", s => s.set(Math.min(12, Math.ceil(pay / 1600)))); };
    [si, tp, par, fx].forEach(el => el.addEventListener("change", draw)); draw();
  })();
  /* #06 configuration: the same UI adapts; sections enter and leave in place */
  (function () {
    const c = $("#cfg"); if (!c) return; const box = $(".mini", c), secs = $(".cfg-sections", c), rules = $(".cfg-rules", c), tabs = $$("[role=tab]", c), ind = $(".cfg-ind", c);
    rules.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin:-2px 0 2px";
    const SEC = { Base: () => `<div class="cfg-k">STEP 1 · BASE POLICY</div><div class="cfg-chips"><span>Spouse</span><span>Children</span></div>`,
      "Top-up": () => `<div class="cfg-pols"><div><span>Top-up · up to 5 Lac</span><i></i></div></div>`, Parents: () => `<div class="cfg-pols"><div><span>Parental policy · Father, Mother</span><i></i></div></div>`,
      Flex: () => `<div class="cfg-pols"><div><span>Flex benefits</span><i></i></div></div>` };
    const place = (i, anim) => { const b = tabs[i], m = anim ? MO() : null; if (m) m.animate(ind, { x: b.offsetLeft, width: b.offsetWidth + "px" }, SNAPPY); else { ind.style.transform = `translateX(${b.offsetLeft}px)`; ind.style.width = b.offsetWidth + "px"; } };
    function set(i, anim) {
      const d = CO()[i], m = anim ? MO() : null; box.style.setProperty("--brand", d.c); $(".cfg-name", c).textContent = d.n; $(".cfg-logo", c).textContent = d.n.slice(-1); $(".cfg-login", c).textContent = d.login;
      rules.innerHTML = Object.entries(d.rules).map(([k, v]) => `<span style="font:500 13px/1 var(--sans);padding:8px 12px;border-radius:999px;background:${v ? "#E6F0E6" : "var(--soft)"};color:${v ? "var(--green)" : "var(--muted)"}">${k} ${v ? "✓" : "✕"}</span>`).join("");
      const want = ["Base", ...["Top-up", "Parents", "Flex"].filter(k => d.rules[k])];
      const first = new Map($$(":scope > [data-k]", secs).map(el => [el.dataset.k, el.getBoundingClientRect().top]));
      const ORDER = ["Base", "Top-up", "Parents", "Flex"];
      $$(":scope > [data-k]", secs).forEach(el => { if (!want.includes(el.dataset.k) && !el._out) { el._out = true; if (m) grow(el, false, () => el.remove()); else el.remove(); } });
      want.forEach(k => { let el = $(`:scope > [data-k="${k}"]:not(.gone)`, secs); if (el && el._out) { el.remove(); el = null; }
        if (!el) { el = document.createElement("div"); el.dataset.k = k; el.innerHTML = SEC[k](); el._n = true;
          const after = $$(":scope > [data-k]", secs).find(x => ORDER.indexOf(x.dataset.k) > ORDER.indexOf(k)); secs.insertBefore(el, after || null); } });
      want.forEach(k => { const el = $(`:scope > [data-k="${k}"]`, secs); if (el._n) { el._n = false; if (m) { el.style.display = "none"; grow(el, true); } } else if (m && first.has(k)) { const dy = first.get(k) - el.getBoundingClientRect().top; if (dy) m.animate(el, { y: [dy, 0] }, SOFT); } });
      if (m) m.animate($$(".cfg-name,.cfg-login,.cfg-logo", c), { opacity: [0, 1], y: [4, 0] }, { duration: .25 });
      tabs.forEach((b, j) => b.setAttribute("aria-selected", String(j === i))); place(i, anim);
    }
    tabs.forEach(b => b.addEventListener("click", () => set(+b.dataset.i, true))); set(0, false); addEventListener("resize", () => place(tabs.findIndex(b => b.getAttribute("aria-selected") === "true"), false));
  })();
  /* 05 the hands-on prototype */
  if ($("#tportal")) mountPortal($("#tportal"), ["base", "family", "extra", "review"]);
  /* drag tracks + before/after */
  $$(".track-wrap").forEach(bindTrack); $$(".compare").forEach(bindCompare);
  function bindTrack(wrap) {
    const tr = $(".track", wrap), items = $$(":scope > figure", tr), dots = $$(".track-dots i", wrap), [prev, nxt] = $$(".track-btns button", wrap); let x = 0, idx = 0;
    const max = () => Math.max(0, tr.scrollWidth - (wrap.clientWidth - parseFloat(getComputedStyle(wrap).paddingLeft) * 2)), offs = () => items.map(it => Math.min(it.offsetLeft - items[0].offsetLeft, max()));
    const sd = () => { dots.forEach((d, i) => d.classList.toggle("on", i === idx)); if (prev) { prev.disabled = idx === 0; nxt.disabled = idx >= items.length - 1 || x >= max() - 2; } };
    const goTo = (i, v = 0) => { idx = Math.max(0, Math.min(items.length - 1, i)); const to = -offs()[idx], m = MO(); if (m) m.animate(tr, { x: to }, { type: "spring", stiffness: 260, damping: 32, velocity: v }); else tr.style.transform = `translateX(${to}px)`; x = -to; sd(); };
    prev && prev.addEventListener("click", () => goTo(idx - 1)); nxt && nxt.addEventListener("click", () => goTo(idx + 1));
    if (matchMedia("(max-width: 700px)").matches) { wrap.addEventListener("scroll", () => { idx = Math.round(wrap.scrollLeft / (items[0].offsetWidth + 20)); sd(); }, { passive: true }); sd(); return; }
    let down = false, sx = 0, sx0 = 0, lx = 0, lt = 0, vel = 0, moved = false;
    tr.addEventListener("pointerdown", e => { down = true; moved = false; sx = e.clientX; sx0 = x; lx = e.clientX; lt = performance.now(); vel = 0; tr.classList.add("dragging"); tr.setPointerCapture(e.pointerId); });
    tr.addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 3) moved = true; let nx = sx0 - dx; const mx = max(); if (nx < 0) nx /= 3; if (nx > mx) nx = mx + (nx - mx) / 3; x = nx; tr.style.transform = `translateX(${-x}px)`; const now = performance.now(); vel = (e.clientX - lx) / Math.max(1, now - lt) * 1000; lx = e.clientX; lt = now; });
    const up = () => { if (!down) return; down = false; tr.classList.remove("dragging"); const proj = x - vel * .18, o = offs(); let b = 0; o.forEach((v, i) => { if (Math.abs(v - proj) < Math.abs(o[b] - proj)) b = i; }); goTo(b, vel); };
    tr.addEventListener("pointerup", up); tr.addEventListener("pointercancel", up); tr.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    wrap.addEventListener("keydown", e => { if (e.key === "ArrowRight") goTo(idx + 1); if (e.key === "ArrowLeft") goTo(idx - 1); }); addEventListener("resize", () => goTo(idx)); sd();
  }
  function bindCompare(cmp) {
    const input = $("input", cmp), knob = $(".knob", cmp); let pos = 50, drag = false, jump = null;
    const apply = p => { pos = Math.max(0, Math.min(100, p)); cmp.style.setProperty("--pos", pos + "%"); input.value = pos; input.setAttribute("aria-valuetext", `${Math.round(100 - pos)}% shipped, ${Math.round(pos)}% before`); };
    const fromE = e => { const r = cmp.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
    cmp.addEventListener("pointerdown", e => { drag = true; cmp.setPointerCapture(e.pointerId); const m = MO(); if (m) { jump = m.animate(pos, fromE(e), { type: "spring", stiffness: 500, damping: 40, onUpdate: apply }); m.animate(knob, { scale: 1.12 }, SNAPPY); } else apply(fromE(e)); });
    cmp.addEventListener("pointermove", e => { if (!drag) return; if (jump) { jump.stop(); jump = null; } apply(fromE(e)); });
    const end = () => { if (!drag) return; drag = false; const m = MO(); if (m) m.animate(knob, { scale: 1 }, SNAPPY); };
    cmp.addEventListener("pointerup", end); cmp.addEventListener("pointercancel", end); input.addEventListener("input", () => apply(+input.value)); apply(50);
  }

  function fmtMetric(v, f) { return f === "pct" ? v.toFixed(1) + "%" : f === "dec2" ? v.toFixed(2) : f === "k" ? Math.round(v) + "K+" : f === "lakh" ? v.toFixed(2) + "L+" : f === "plus" ? Math.round(v) + "+" : Math.round(v).toLocaleString("en-US"); }

  /* ================= BEHAVIOUR (one motion language: fade + rise, line drawing, crossfades, counting) ================= */
  const M = MO(), calm = !!M;
  const EASE = "cubic-bezier(.25,.1,.25,1)";
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const once = (el, fn, opts = {}) => { if (!el) return; if (!("IntersectionObserver" in window)) return fn(); const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.disconnect(); fn(); } }), opts); io.observe(el); };
  const progress = (el, fn, offset = ["start start", "end end"]) => { if (calm) M.scroll(p => fn(Math.min(1, Math.max(0, p))), { target: el, offset }); };

  /* reveal */
  $$("[data-r]").forEach(el => { const sib = [...el.parentElement.children].filter(c => c.hasAttribute("data-r")); el.style.setProperty("--d", Math.min(sib.indexOf(el), 4) * 80 + "ms"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -10% 0px" }); });

  /* hero: metadata → headline → copy → product; light parallax */
  if (calm) {
    M.animate($("[data-h=meta]"), { opacity: [0, 1] }, { duration: .6, ease: [.25, .1, .25, 1] });
    M.animate($$("[data-h=line]"), { y: ["105%", "0%"] }, { duration: .9, ease: [.22, 1, .36, 1], delay: M.stagger(.1, { startDelay: .15 }) });
    M.animate($$("[data-h=copy]"), { opacity: [0, 1], y: [14, 0] }, { duration: .7, ease: [.25, .1, .25, 1], delay: M.stagger(.08, { startDelay: .5 }) });
    M.animate($("[data-h=shot]"), { opacity: [0, 1], y: [48, 0] }, { duration: 1, ease: [.22, 1, .36, 1], delay: .7 });
    M.scroll(M.animate($(".e-parallax"), { y: [0, -32] }, { ease: "linear" }), { target: $("#overview"), offset: ["start start", "end start"] });
  }

  /* 01 journey */
  (function () {
    const shots = $$(".e-jshots img"); const jp = { show: i => shots.forEach((im, k) => im.classList.toggle("on", k === i)) };
    const tabs = $$(".e-steps [role=tab]"), line = $(".e-line i"), desc = $(".e-jdesc"); let cur = 0;
    const set = (i, f) => { line.style.transform = `scaleX(${f ?? i / (STEPS.length - 1)})`; if (i === cur) return; cur = i;
      tabs.forEach((t, k) => { t.setAttribute("aria-selected", String(k === i)); t.classList.toggle("done", k < i); }); jp.show(i);
      desc.innerHTML = `<span class="k">${pad(i + 1)} · ${STEPS[i][0]}</span><b>${STEPS[i][2]}</b><span class="d">${esc(STEPS[i][1])}</span>`; desc.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }], { duration: 450, easing: EASE }); };
    let auto = calm, timer = null, inView = false;
    const tick = () => { clearTimeout(timer); if (!auto || !inView) return; timer = setTimeout(() => { set((cur + 1) % STEPS.length); tick(); }, 3200); };
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; tick(); }, { threshold: .4 }).observe($(".e-jstage"));
    tabs.forEach((t, i) => t.addEventListener("click", () => { auto = false; clearTimeout(timer); set(i); }));
    set(0, 0);
  })();

  /* 04 chapters: copy settles, the product enters from the side, then its demo plays the decision once */
  const DEMO = [
    async go => { const w = $("#who"); await wait(900); if (!go()) return; $(".wAdd", w).click(); await wait(1000); if (!go()) return; $('.rel-list button[data-rel="Child 1"]', w)?.click(); await wait(800); if (go() && !$(".wMenu", w).hidden) $(".wAdd", w).click(); },
    async go => { const r = $("#cvTop"); r.value = 0; r.dispatchEvent(new Event("input")); for (const v of [2]) { await wait(1200); if (!go()) return; r.value = v; r.dispatchEvent(new Event("input")); } },
    async go => { for (const i of [0, 1, 2]) { await wait(1200); if (!go()) return; $(`#claims button[data-i="${i}"]`).click(); } },
    null,
    async go => { await wait(1100); if (!go()) return; const fx = $("#cmFx"); if (!fx.checked && !fx.disabled) { fx.checked = true; fx.dispatchEvent(new Event("change")); } },
    async go => { for (const i of [1, 2]) { await wait(1500); if (!go()) return; $$("#cfg [role=tab]")[i].click(); } }
  ];
  /* the top-up line in the sum follows the slider */
  const cvTop = $("#cvTop"); if (cvTop) { const upd = () => setNum($(".cvTopV"), TOP[+cvTop.value], inr, true); cvTop.addEventListener("input", upd); upd(); }
  /* decisions: each settles as it arrives, then its demo plays the decision once */
  $$(".s-d").forEach((d, i) => { let alive = true; d.addEventListener("pointerdown", () => { alive = false; }, { capture: true });
    once(d, () => { d.classList.add("in"); if (calm && DEMO[i]) setTimeout(() => DEMO[i](() => alive), 500); }, { threshold: .3 }); });

  /* before / after: Reveal, Sticky or Slide over; drag the handle (or anywhere), arrow keys via the range input */
  (function () {
    const r = $("#reveal"); if (!r) return; const box = r.closest(".e-cmp"), input = $("input", r), tabs = $$(".e-cmp-tabs [role=tab]", box); let drag = false;
    const set = p => { p = Math.max(0, Math.min(100, p)); r.style.setProperty("--pos", p + "%"); input.value = p; input.setAttribute("aria-valuetext", `${Math.round(p)}% before, ${Math.round(100 - p)}% after`); };
    const at = e => (e.clientX - r.getBoundingClientRect().left) / r.offsetWidth * 100;
    r.addEventListener("pointerdown", e => { drag = true; r.setPointerCapture(e.pointerId); box.classList.add("drag"); set(at(e)); });
    r.addEventListener("pointermove", e => { if (drag) set(at(e)); });
    const end = () => { drag = false; box.classList.remove("drag"); }; r.addEventListener("pointerup", end); r.addEventListener("pointercancel", end);
    input.addEventListener("input", () => set(+input.value));
    tabs.forEach(t => t.addEventListener("click", () => { box.dataset.mode = t.dataset.m; tabs.forEach(x => x.setAttribute("aria-selected", String(x === t))); set(50); }));
    /* a short hint the first time it's seen: the handle eases across and back */
    once(r, () => { if (!calm) return; const t0 = performance.now(); const f = t => { const k = Math.min(1, (t - t0) / 1600); if (drag) return; set(50 - Math.sin(k * Math.PI) * 18); if (k < 1) requestAnimationFrame(f); }; setTimeout(() => requestAnimationFrame(f), 400); }, { threshold: .6 });
    set(50);
  })();

  /* transitions: screens unmask, problems and figures arrive in sequence, results open out */
  if (calm) {
    $$(".frame, .app, .e-cmp-stage").filter(el => !el.closest(".s-open, .e-jui, .s-d .e-ui, .s-ba-row, .s-prin")).forEach(el => { el.classList.add("tx-mask"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -12% 0px" }); });
    $$(".e-rlist > div").forEach((d, i) => d.style.setProperty("--i", i));
    const res = $("#numbers");
    M.scroll(p => { const k = Math.min(1, Math.max(0, p)), e = 1 - Math.pow(1 - k, 3), side = (1 - e) * Math.min(64, innerWidth * .05), r = (1 - e) * 40;
      res.style.clipPath = `inset(0 ${side}px 0 ${side}px round ${r}px ${r}px 0 0)`; }, { target: res, offset: ["start end", "start 25%"] });
  }

  /* numbers count once, then settle on the exact figure */
  $$("[data-count]").forEach(el => once(el, () => { const v = +el.dataset.count, f = el.dataset.fmt; if (!calm) { el.textContent = fmtMetric(v, f); return; }
    const t0 = performance.now(), D = 1400; const tick = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3); el.textContent = fmtMetric(v * e, f); if (k < 1) requestAnimationFrame(tick); else el.textContent = fmtMetric(v, f); }; requestAnimationFrame(tick); }, { threshold: .6 }));
  $$(".e-results .bar").forEach(b => once(b, () => b.classList.add("in"), { threshold: .6 }));

  /* nav: small, with a tiny active dot */
  const secs = NAV.flatMap(g => g[1]).map(id => $("#" + id)).filter(Boolean), links = $$("#links a"); let lastG = -1;
  const onScroll = () => { const y = scrollY + innerHeight * .35; let id = "overview"; secs.forEach(s => { if (s.offsetTop <= y) id = s.id; });
    const gi = NAV.findIndex(g => g[1].includes(id)); if (gi !== lastG) { lastG = gi; links.forEach((a, k) => k === gi ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); }
    document.documentElement.classList.toggle("on-dark", id === "numbers"); };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true }); onScroll();

  function smooth() {
    const start = () => { if (reduce || !window.Lenis || !matchMedia("(pointer: fine)").matches || window.__lenis) return; const l = window.__lenis = new window.Lenis({ lerp: .1 });
      const raf = t => { l.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
      document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute("href"); if (id.length < 2) return; const tg = document.querySelector(id); if (!tg) return; e.preventDefault(); l.scrollTo(tg, { offset: -80, duration: 1.2 }); history.replaceState(null, "", id); }); };
    if (window.Lenis) start(); else addEventListener("load", start);
  }
  smooth();
})();
