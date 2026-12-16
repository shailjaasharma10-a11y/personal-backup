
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
    ["Base cover", "Employees see who the policy covers before picking a sum insured, and the price moves with the top-up.", "Eligibility comes before the amount"],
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

  /* ---------- concise, visual-first ---------- */
  const tag = t => `<span class="s-tag">${t}</span>`;
  const shot = (src, alt, cap) => `<figure class="c-shot">${frame(img(src, alt))}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  const head = (n, k, h) => `<header class="c-head"><p class="c-n">${n}</p><p class="e-label">${k}</p><h2 class="c-h2" data-r>${h}</h2></header>`;

  /* 01 overview */
  const s1 = `<section class="c-s c-over" id="overview"><div class="wrap">
      <p class="e-label" data-h="meta">01 <span class="sl">/</span> Overview</p>
      <h1 class="c-h1" data-h="copy">Pre-Enrolment Portal</h1>
      <p class="c-one" data-h="copy">Where employees choose health cover for themselves and their family, once a year.</p>
      <p class="c-intro" data-h="copy">During a short annual window, employees confirm their details, pick a sum insured, add eligible family, choose optional benefits, review the premium and submit. I redesigned that journey so each rule and cost appears at the choice it affects.</p>
      <figure class="c-hero" data-h="shot"><div class="e-parallax">${frame(img("img/real-base.png", "The redesigned Base Policy step: eligible relations, sum insured, top-up slider, and coverage and premium side by side."), "xl")}</div></figure>
      <dl class="c-facts" data-h="copy"><div><dt>Role</dt><dd>Product Design · UX · UI</dd></div><div><dt>Team</dt><dd>2 PMs + engineering</dd></div><div><dt>Client</dt><dd>Bajaj Finserv Health · 2026</dd></div><div><dt>Scale</dt><dd>74+ companies on the portal</dd></div></dl>
    </div></section>`;

  /* 02 the why */
  const PINS = [[52, 25, "Every plan repeats the same wall of tables"], [58, 31, "Cover, top-up and premium in separate columns"], [22, 44, "Family re-entered under each plan"], [38, 86, "Lock-in rules in notes, above Confirm"]];
  const s2 = `<section class="c-s c-why" id="why"><div class="wrap">
      ${head("02", "The why", "Important decisions, hard to read.")}
      <p class="c-lead" data-r>Every year, employees choose insurance for their whole family in a short window. At Zepto, one in six didn't submit.</p>
      <div class="c-bar" data-r role="img" aria-label="Zepto: 6,247 employees; 5,179 submitted (82.9%), 1,068 did not submit.">
        <div class="c-bar-h"><span>Zepto MIS · 6,247 employees</span><b>82.9% completed</b></div>
        <div class="c-bar-t"><span class="a" style="flex:5179">5,179 submitted</span><span class="b" style="flex:1068">1,068 didn't</span></div>
        <p class="c-bar-n">The data shows where to look, not why people stopped.</p></div>
      <div class="c-why-g">
        <figure class="c-annot" data-r><div class="c-annot-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables for each plan, a block of notes and a Confirm button.")}${PINS.map((p, i) => `<span class="pin" style="left:${p[0]}%;top:${p[1]}%">${i + 1}</span>`).join("")}</div><figcaption>The original portal. Company and personal details blurred.</figcaption></figure>
        <div class="c-why-r"><ol class="c-pins">${PINS.map((p, i) => `<li data-r><span class="pin">${i + 1}</span>${p[2]}</li>`).join("")}</ol>
          <div class="c-ps" data-r><p class="e-label">Problem statement</p><p>Employees needed to make important insurance decisions, but policy rules, eligibility requirements, and financial implications needed to be easier to understand and act on.</p></div>
          <div class="c-hmw" data-r><p class="e-label">How might we</p><p>make employee pre-enrolment easier to understand and complete, while helping employees make informed coverage decisions?</p></div></div>
      </div>
    </div></section>`;

  /* 03 the how */
  const F = [
    ["Rules arrived before the choices they affected.", "img/compare-before.png", "The original login pop-up: six rules in red, including the parents' lock-in.", "Show each rule at the step it governs."],
    ["Cover and its cost were never in one place.", "img/old-cost.png", "Sum insured, top-up, deductible and premium in separate tables.", "Keep cover, top-up, total and premium together."],
    ["Eligibility changed by company and by policy.", "img/old-dup.png", "Family re-entered under each plan; 74+ companies, each with its own rules.", "Drive eligibility from configuration, not from separate flows."]];
  const s3 = `<section class="c-s c-how" id="how"><div class="wrap">
      ${head("03", "The how", "Three sources, three findings.")}
      <ol class="c-seq" data-r>
        <li><b>Investigate</b><span>Zepto MIS · the old journey, screen by screen · the PRD's policy and eligibility rules</span></li>
        <li><b>Identify</b><span>Where each rule met the employee, and what they'd need to know there</span></li>
        <li><b>Prioritise</b><span>The three issues that touched every enrolment</span></li></ol>
      <ol class="c-finds">${F.map((f, i) => `<li data-r><span class="c-fn">F${i + 1}</span><h3>${f[0]}</h3>${shot(f[1], f[2], f[2])}<p class="c-impl"><span>Implication</span>${f[3]}</p></li>`).join("")}</ol>
      <p class="c-src">Sources: Zepto enrolment report (30 Sep 2026), the old portal, and the PRD. No user interviews or usability tests.</p>
    </div></section>`;

  /* 04 the design */
  const D = [
    { f: "F1", h: "Conditions before choices", p: "The lock-in rule was one bullet in a login pop-up.", r: "It gets its own checkbox on the welcome page, confirmed before any cover is picked.", w: "The one choice that can't be undone is read deliberately, first.",
      v: `<div class="c-ba">${shot("img/compare-before.png", "The original pop-up of six rules.", `${tag("Before")} Six rules at login`)}${shot("img/real-consent.png", "The shipped welcome page with the lock-in checkbox.", `${tag("After")} Lock-in confirmed on its own`)}</div>` },
    { f: "F2", h: "Cover and cost, together", p: "Sum insured, top-up and premium lived in separate tables.", r: "Base, top-up and total coverage sit side by side, moving with the slider, premium beside them.", w: "You see what a top-up adds and costs where you choose it.",
      v: `<div class="c-sum" aria-label="Example from the real screen: ₹5L base plus ₹3L top-up equals ₹8L total cover, ₹4,500 premium."><span><b>₹5L</b>base</span><i>+</i><span><b>₹3L</b>top-up</span><i>=</i><span class="t"><b>₹8L</b>total cover</span><span class="p"><b>₹4,500</b>premium</span></div>
        <div class="c-ba">${shot("img/old-cost.png", "Old: cover, top-up, deductible and premium in separate tables.", `${tag("Before")} Four tables, four columns`)}${shot("img/real-topup.png", "New: coverage, premium and instalments move together with the top-up.", `${tag("After")} One panel that moves together`)}</div>` },
    { f: "F3", h: "Eligibility built into the family step", p: "Family was re-entered under each plan, with no limit shown.", r: "Only relations this policy covers are offered, with a live count against the member limit.", w: "Nobody discovers a rule by breaking it.",
      v: `<div class="c-ba">${shot("img/old-dup.png", "Old: parents listed again under the top-up.", `${tag("Before")} The same family, twice`)}${shot("img/real-members.png", "New: add dependants with relations offered and Members: 2 of 3 added.", `${tag("After")} One list, counted against the limit`)}</div>` },
    { f: "F3", h: "One journey, configured per company", p: "74+ companies, each with different policies and dependencies.", r: "Every difference is a setting; flex stays visible but locked until a top-up is chosen, with the reason.", w: "The steps stay predictable while each employer's rules change.",
      v: `<div class="c-logic" aria-label="Conditional logic: if a top-up is selected, integrated flex options unlock; if not, they stay locked with the message Add top up to unlock flex.">
          <div class="q">Top-up selected?</div><div class="br"><div><span class="y">Yes</span>Integrated flex unlocks</div><div><span class="n">No</span>Flex shown, locked: “Add top up to unlock flex”</div></div></div>
        <div class="c-ba">${shot("img/real-flexlock.png", "Shipped: integrated flex options locked until a top-up is added.", `${tag("Shipped")} The dependency, stated`)}${shot("img/real-optional.png", "Shipped: each optional policy lists its eligible relations.", `${tag("Shipped")} Eligibility per policy, from configuration`)}</div>` }];
  const s4 = `<section class="c-s c-design" id="design"><div class="wrap">
      ${head("04", "The design", "Four decisions, one per finding.")}
      ${D.map((d, i) => `<article class="c-dec" data-r><div class="c-dec-t"><p class="c-dn">${pad(i + 1)} <span>answers ${d.f}</span></p><h3>${d.h}</h3>
          <dl><div><dt>Problem</dt><dd>${d.p}</dd></div><div><dt>Design response</dt><dd>${d.r}</dd></div><div><dt>Why it works</dt><dd>${d.w}</dd></div></dl></div>
        <div class="c-dec-v">${d.v}</div></article>`).join("")}
    </div></section>`;

  /* 05 the final experience */
  const J = [["Sign in", "img/real-login.png", "Username and password, then a one-time code."],
    ["Confirm details", "img/j-details.jpg", "Details arrive pre-filled from HR; the lock-in is confirmed before any choice."],
    ["Base policy", "img/j-cover.jpg", "Pick a sum insured; a top-up shows its cover and premium as you slide."],
    ["Dependants", "img/j-family.jpg", "Add family from eligible relations only, counted against the member limit."],
    ["Optional policies", "img/j-extras.jpg", "Parental and other policies, each listing who it covers before opting in."],
    ["Flex benefits", "img/real-flex.png", "Standalone flex options, with members and sum insured per option."],
    ["Review", "img/j-review.jpg", "Every member, policy and premium in one breakdown before submitting."]];
  const EDGE = [["img/real-flexlock.png", "Locked state: flex needs a top-up first."], ["img/real-members.png", "Limit state: members counted against the policy limit."], ["img/real-floater-choice.png", "Policy variation: floater or individual sum insured."]];
  const s5 = `<section class="c-s c-final" id="experience"><div class="wrap">
      ${head("05", "The final experience", "From sign-in to review.")}
      <ol class="c-flow" data-r>${J.map((j, i) => `<li><span>${pad(i + 1)}</span>${j[0]}</li>`).join("")}</ol>
      <div class="c-screens">${J.map((j, i) => `<figure class="c-scr${i === 2 ? " big" : ""}" data-r>${frame(img(j[1], j[0] + ": " + j[2]))}<figcaption><b>${pad(i + 1)} ${j[0]}.</b> ${j[2]}</figcaption></figure>`).join("")}</div>
      <div class="c-edge"><p class="e-label">States and variations</p><div>${EDGE.map(e => shot(e[0], e[1], e[1])).join("")}</div></div>
      <div class="e-film c-film" data-r><div class="e-film-k"><span class="e-label">The whole flow, in motion</span><span class="e-cap">Product film · example data</span></div>
        ${frame(`<div class="film-box"><iframe src="img/portal-film.html" title="Pre-Enrolment Portal film: sign-in to review" loading="lazy"></iframe></div>`, "xl")}</div>
    </div></section>`;

  /* 06 the numbers */
  const s6 = `<section class="c-s c-num" id="numbers"><div class="wrap">
      ${head("06", "The numbers", "What the Zepto data shows.")}
      <div class="c-num-g">
        <div class="c-big" data-r><b data-count="82.9" data-fmt="pct">82.9%</b><span>of 6,247 employees completed enrolment</span>
          <div class="c-bar-t"><span class="a" style="flex:5179">5,179 submitted</span><span class="b" style="flex:1068">1,068 didn't</span></div></div>
        <div class="c-mem" data-r><p class="e-label">Family members</p>
          <div class="c-mrow"><span>Declared</span><i style="--w:100%"></i><b>14,294</b></div>
          <div class="c-mrow"><span>In submitted enrolments</span><i style="--w:${(12751 / 14294 * 100).toFixed(1)}%"></i><b>12,751</b></div>
          <p class="c-avg"><b>2.46</b> members per completed enrolment</p></div>
      </div>
      <div class="c-num-f" data-r><p><b>Read this as observed enrolment data.</b> There is no comparable post-redesign baseline, so it can't show the redesign's impact.</p>
        <p class="c-next"><span>Measure next</span>Step-level drop-off · time to complete · eligibility errors · support queries · the same figures next window</p></div>
      <p class="c-src">Zepto dataset only, enrolment report of 30 Sep 2026. Not platform-wide performance.</p>
    </div></section>`;

  /* 07 what I learnt */
  const LS = [["Timing matters as much as content.", "I stopped asking what to show and started asking when: the lock-in moved from login to the moment before cover is chosen."],
    ["Choices need context.", "Cover, top-up and premium now move together, so I design any choice alongside the number it changes."],
    ["Consistency doesn't mean identical journeys.", "Designing one set of steps for 74+ companies taught me to treat policy differences as settings, not new screens."]];
  const s7 = `<section class="c-s c-learn" id="learned"><div class="wrap">
      ${head("07", "What I learnt", "Three things I'd carry forward.")}
      <ol class="c-ls">${LS.map((l, i) => `<li data-r><span>${pad(i + 1)}</span><h3>${l[0]}</h3><p>${l[1]}</p></li>`).join("")}</ol>
      <p class="c-reflect" data-r>Complex benefits aren't hard because there's too much information; they're hard when it arrives at the wrong moment. Most of this project was moving each rule to the decision it belongs to.</p>
      <footer class="e-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer>
    </div></section>`;

  $("#page").innerHTML = s1 + s2 + s3 + s4 + s5 + s6 + s7;
  const NAV = [["Overview", ["overview"]], ["Why", ["why"]], ["How", ["how"]], ["Design", ["design"]], ["Experience", ["experience"]], ["Numbers", ["numbers"]], ["Learnt", ["learned"]]];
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

  /* the step indicator: sticky, follows the step in view; links jump to each step */
  (function () {
    const bar = $(".s-jbar"); if (!bar) return; const links = $$("a", bar), fillEl = $(".s-jbar-p", bar), steps = $$(".s-step");
    const set = i => { links.forEach((a, k) => { a.classList.toggle("on", k === i); a.classList.toggle("done", k < i); if (k === i) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current"); }); fillEl.style.transform = `scaleX(${(i + 1) / steps.length})`; };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) set(+e.target.dataset.i); }), { rootMargin: "-40% 0px -55% 0px" });
    steps.forEach(st => io.observe(st)); set(0);
    links.forEach(a => a.addEventListener("click", e => { const t = $(a.getAttribute("href")); if (!t) return; e.preventDefault(); const y = t.getBoundingClientRect().top + scrollY - 130; window.__lenis ? window.__lenis.scrollTo(y) : scrollTo({ top: y, behavior: "smooth" }); }));
    const sec = $("#redesign"); new IntersectionObserver(([e]) => bar.classList.toggle("live", e.isIntersecting), { rootMargin: "-120px 0px -40% 0px" }).observe(sec);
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
  /* demos: each plays its decision once, when its module comes into view; touching it hands over control */
  [["#q-who", 0], ["#q-cover", 1], ["#q-floater", 2], ["#q-cost", 4], [".s-cfg", 5]].forEach(([sel, i]) => { const el = $(sel); if (!el) return; let alive = true;
    el.addEventListener("pointerdown", () => { alive = false; }, { capture: true });
    once(el, () => { if (calm && DEMO[i]) setTimeout(() => DEMO[i](() => alive), 400); }, { threshold: .4 }); });
  $$(".s-step").forEach(st => once(st, () => st.classList.add("in"), { rootMargin: "0px 0px -15% 0px" }));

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
    $$(".frame, .app, .e-cmp-stage").filter(el => !el.closest(".c-over, .c-ba, .c-scr, .c-edge, .c-finds")).forEach(el => { el.classList.add("tx-mask"); once(el, () => el.classList.add("in"), { rootMargin: "0px 0px -12% 0px" }); });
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
