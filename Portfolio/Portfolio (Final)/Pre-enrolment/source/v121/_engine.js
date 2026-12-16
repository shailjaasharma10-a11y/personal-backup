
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

  /* product data: only values visible in the design screens (screens/Desktop-96…127).
     Base ₹5,00,000 at ₹0 · top-up stops Nil/2/3/4/5 Lac, rate shown only for 3 Lac (₹4,500) ·
     integrated flex ₹2,613 / ₹6,104, ailment capping ₹2,028 · parental ₹5,00,000 at ₹0 · critical illness ₹5,00,000 at ₹0 ·
     "Members: 2 of 3". Rates the screens don't show (other top-ups, parent-in-law, sibling, additional flex, OPD) stay unknown. */
  const TOP = [0, 200000, 300000, 400000, 500000], TOP_P = [0, null, 4500, null, null], SI = [500000];
  const FLEX = [{ k: "room", name: "Double the Room Rent Limit", p: 2613 }, { k: "hospi", name: "Hospi-Cash: fixed per day allowance beyond 3 days of hospital stay", p: 2613 },
    { k: "care", name: "Family Care: plan to cater to specific needs of Women & Child", p: 2613 }, { k: "ail", name: "Ailment Capping (except maternity)", p: 2028, lv: "Double Ailment Capping" },
    { k: "child", name: "Additional Child Cover: option to cover 3rd and 4th child", p: 6104 }];
  /* optional policies: each covers its own relations, as a floater or (where the company allows) per member */
  const OPT = [{ k: "par", name: "Parental Policy", rels: ["Father", "Mother"], p: 0, types: true }, { k: "inl", name: "Parent-In-Law Policy", rels: ["Father In Law", "Mother In Law"], p: null },
    { k: "sib", name: "Sibling Policy", rels: ["Brother", "Sister"], p: null }];
  const OPT_SI = 500000, IND_SI = [300000, 500000], CI_SI = 500000, CI_MAX = 3, INST = [3, 6, 9, 12], DEMO_OTP = "246810";
  const LIMIT = 3, NAMES = { Spouse: "Rohan Mehta", "Child 1": "Myra Mehta", "Child 2": "Kabir Mehta", Father: "Suresh Rao", Mother: "Lata Rao", "Father In Law": "Anil Mehta", "Mother In Law": "Usha Mehta", Brother: "Arjun Rao", Sister: "Meera Rao" };
  const ELIG = ["Spouse", "Child 1", "Child 2", "Father", "Mother", "Father In Law", "Mother In Law"];
  const known = v => v !== null && v !== undefined;
  const inrU = v => known(v) ? inr(v) : "Rate not shown";
  const inr2 = n => "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const mask = v => v.includes("@") ? (([u, d]) => `${u.slice(0, 2)}*****${u.slice(-2)}@***${d.slice(-5)}`)(v.split("@")) : "+91 ******" + v.replace(/\D/g, "").slice(-4);

  /* ================= PORTAL ENGINE ================= */
  const ALLVIEWS = { details: { card: "Confirm details", sub: "Pre-filled from HR" }, base: { card: "Base policy", sub: "Sum insured and top-up" }, family: { card: "Dependants", sub: "Members on the policy" },
    extra: { card: "Optional & flex", sub: "Optional policies, flex" }, review: { card: "Review", sub: "Sum insured details" } };
  function portalShell(id, keys, label) {
    return `<div class="app" id="${id}" role="region" aria-label="${esc(label)}"><div class="p-prog" aria-hidden="true"><i></i></div>
      <div class="p-head-band"><div class="p-top"><img class="p-logo" src="img/vidal-logo.png" alt="Vidal Health"><div class="p-user"><b>Ananya Mehta</b>Window closes in: <em>2 Days</em></div></div>
        <div class="p-cards">${keys.map((k, i) => `<button type="button" class="p-card" data-i="${i}" tabindex="-1">${String(i + 1).padStart(2, "0")} ${esc(ALLVIEWS[k].card)}<small>${esc(ALLVIEWS[k].sub)}</small></button>`).join("")}</div></div>
      <div class="p-body"><div class="p-view"></div></div>
      <div class="p-foot"><button type="button" class="p-btn ghost p-back">Back</button>
        <div class="p-inst"><button type="button" class="p-inst-b" aria-expanded="false" aria-controls="${id}-inst"><small>Premium (<span class="p-inst-n">3</span> months)</small><b class="p-inst-v">₹0.00</b><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg></button>
          <div class="p-inst-m" id="${id}-inst" role="radiogroup" aria-label="Pay the premium in" hidden>${INST.map(n => `<label><input type="radio" name="${id}-inst" value="${n}"${n === 3 ? " checked" : ""}><span>${n} months</span><b data-n="${n}"></b></label>`).join("")}<small>The total premium, split evenly.</small></div></div>
        <button type="button" class="p-btn p-next">Save and proceed</button>
        <span class="p-total">Total Premium <b class="p-prem">₹0</b> <small class="p-yr">yearly</small></span></div><p class="vh" aria-live="polite"></p></div>`;
  }
  function mountPortal(root, keys, opts = {}) {
    const fresh = () => ({ step: 0, authed: !opts.auth, au: { mode: "pw", view: "login", purpose: "login", to: "", tries: 0, locked: false }, confirmed: !!opts.confirmed, si: SI[0], topOn: true, top: 2, members: ["Spouse", "Child 1"], flex: {},
      opt: Object.fromEntries(OPT.map(o => [o.k, { on: false, type: "floater", mem: [...o.rels], si: Object.fromEntries(o.rels.map(r => [r, OPT_SI])) }])), ci: { on: false, rows: ["Self"] }, addf: false, opd: false, inst: 3, submitted: false });
    const S = fresh();
    const body = $(".p-body", root), cards = $$(".p-card", root), next = $(".p-next", root), back = $(".p-back", root), live = $(".vh", root), prem = $(".p-prem", root), yr = $(".p-yr", root);
    const instB = $(".p-inst-b", root), instM = $(".p-inst-m", root);
    const top = () => S.topOn ? TOP[S.top] : 0, topP = () => S.topOn ? TOP_P[S.top] : 0, cover = () => S.si + top();
    const flexOn = () => S.topOn ? FLEX.filter(f => S.flex[f.k]) : [];
    const optOn = () => OPT.filter(o => S.opt[o.k].on && S.opt[o.k].mem.length);
    const unknowns = () => [...(known(topP()) ? [] : ["top-up"]), ...optOn().filter(o => !known(o.p)).map(o => o.name), ...(S.addf ? ["Additional flex"] : []), ...(S.opd ? ["OPD plan"] : [])];
    const pending = () => unknowns().length > 0;
    const premium = () => (known(topP()) ? topP() : 0) + optOn().reduce((a, o) => a + (o.p || 0), 0) + flexOn().reduce((a, f) => a + f.p, 0);
    const standalone = () => [...(S.ci.on ? ["Critical illness"] : []), ...(S.addf ? ["Additional flex"] : []), ...(S.opd ? ["OPD plan"] : [])];
    const snap = () => ({ step: S.step, authed: S.authed, key: !S.authed ? "auth" : S.submitted ? "done" : keys[S.step], cover: cover(), base: S.si, topOn: S.topOn, top: top(), topP: topP(), members: [...S.members],
      parental: S.opt.par.on, optional: optOn().map(o => o.name), flex: [...flexOn().map(f => f.name.split(":")[0].replace(" (except maternity)", "")), ...standalone()], premium: premium(), pending: pending(), confirmed: S.confirmed, submitted: S.submitted });
    const changed = () => opts.onChange && opts.onChange(snap());
    const syncInst = () => { const p = premium(); $(".p-inst-n", root).textContent = S.inst; $(".p-inst-v", root).textContent = inr2(p / S.inst); $$("b[data-n]", instM).forEach(b => { b.textContent = inr2(p / +b.dataset.n); }); };
    const syncTotal = () => { setNum(prem, premium(), inr, true); yr.textContent = pending() ? "yearly + rates not shown" : "yearly"; syncInst(); changed(); };
    const memberRow = rel => `<li class="p-m" data-rel="${esc(rel)}"><div><span><span class="rel">${esc(rel)}</span><span class="nm">${esc(NAMES[rel])}</span></span><button type="button" class="p-del" aria-label="Delete ${esc(rel)}">Delete</button></div></li>`;
    const coverOf = o => { const s = S.opt[o.k]; return s.type === "floater" || !o.types ? inr(OPT_SI) : s.mem.map(r => inr(s.si[r])).join(" + "); };
    /* sign-in: the company sets password or one-time code; the code screens carry the wrong-code and lockout states */
    const authTop = `<div class="p-auth-top"><span class="p-co">Employer logo</span><img decoding="async" src="img/vidal-tpa.png" alt="Vidal Health, insurance third-party administrator"></div>`;
    const field = (cls, label, type = "text", extra = "") => `<label class="p-af">${label}<span class="p-af-in"><input class="${cls}" type="${type}" autocomplete="off" spellcheck="false"${extra}>${type === "password" ? `<button type="button" class="p-eye" aria-label="Show ${esc(label.toLowerCase())}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></button>` : ""}</span></label>`;
    const terms = `<p class="p-terms">By continuing you are indicating that you have read and agree to the <a>Terms of Use</a> and <a>Privacy Policy</a></p>`;
    const backTo = `<button type="button" class="p-auth-back">${icon("arrowL")}Back to log in</button>`;
    const AV = {
      login: () => `<div class="p-mode" role="group" aria-label="Sign-in method, set by the company"><small>Company setting</small>${[["pw", "Password"], ["otp", "One-time code"]].map(m => `<button type="button" data-mode="${m[0]}" aria-pressed="${S.au.mode === m[0]}">${m[1]}</button>`).join("")}</div>
          <h4>Corporate Enrolment Module</h4><p class="p-auth-sub">Enter your details to log in</p>
          ${S.au.mode === "pw" ? `${field("p-in-user", "Username")}${field("p-in-pass", "Password", "password")}<button type="button" class="p-forgot">Forgot Password</button><button type="button" class="p-btn p-ab p-login" disabled>Log In</button>`
            : `${field("p-in-id", "E-mail/ Phone no.", "text", ' inputmode="email"')}<button type="button" class="p-btn p-ab p-send" disabled>Send OTP</button>`}`,
      otp: () => `${backTo}<h4>Verification</h4><p class="p-auth-sub">Enter OTP sent to ${esc(S.au.to)}</p>
          <div class="p-af">Enter OTP<div class="p-otp" role="group" aria-label="One-time code, 6 digits">${Array.from({ length: 6 }, (_, i) => `<input type="text" inputmode="numeric" maxlength="1" pattern="[0-9]*"${i ? "" : ' autocomplete="one-time-code"'} aria-label="Digit ${i + 1} of 6">`).join("")}</div></div>
          <p class="p-otp-msg" aria-live="polite"><span class="p-otp-err"></span><span class="p-otp-q">Didn’t receive the OTP?</span> <button type="button" class="p-resend">Resend</button></p>
          <button type="button" class="p-btn p-ab p-verify" disabled>Verify</button>${terms}
          <p class="p-demo">Prototype: the code is <b>${DEMO_OTP}</b>. Any other code is wrong; three wrong codes lock sign-in.</p>`,
      reset: () => `${backTo}<h4>Reset Password</h4>${field("p-in-user", "Enter Username", "text", ' placeholder="Eg. BA393726"')}<button type="button" class="p-btn p-ab p-send">Send OTP</button>`,
      newpw: () => `<h4>Set New Password</h4>${field("p-in-new", "New Password", "password")}${field("p-in-conf", "Confirm New Password", "password")}<p class="p-pw-err" aria-live="polite"></p><button type="button" class="p-btn p-ab p-proceed" disabled>Proceed</button>`
    };
    const optSec = o => { const s = S.opt[o.k], id = `${root.id}-${o.k}`;
      return `<div class="p-section" data-sec="${o.k}"><div class="p-pol-h"><h4>${o.name} <span class="p-badge">${o.types && s.type === "individual" ? "INDIVIDUAL POLICY" : "FLOATER POLICY"}</span></h4>${toggleHTML(`${root.id}-pp-${o.k}`, o.name, s.on)}</div>
        <div class="p-rel"><b>Eligible relations (Self + ${o.rels.length} Dependants)</b>${o.rels.map(r => `<span>${r}</span>`).join("")}</div>
        <div class="p-collapse${s.on ? " open" : ""}"><div>
          ${o.types ? `<div class="p-row"><span id="${id}-tl">Select sum insured type</span><span class="p-radios" role="radiogroup" aria-labelledby="${id}-tl">${[["floater", "Floater"], ["individual", "Individual"]].map(t => `<label class="p-radio"><input type="radio" name="${id}-type" id="${id}-t-${t[0]}" value="${t[0]}"${s.type === t[0] ? " checked" : ""}><i></i>${t[1]}</label>`).join("")}</span></div>` : ""}
          <div class="p-row p-addm"><span>Add members</span><span class="p-pick">${o.rels.map((r, j) => `<label class="p-chip"><input type="checkbox" id="${id}-m${j}" value="${r}"${s.mem.includes(r) ? " checked" : ""}><span>${r} <small>${esc(NAMES[r])}</small></span></label>`).join("")}</span></div>
          ${s.type === "individual" && o.types ? s.mem.map((r, j) => `<div class="p-row"><label for="${id}-si${j}">Sum insured · ${r}</label><select class="p-select p-isi" data-rel="${r}" id="${id}-si${j}">${IND_SI.map(v => `<option value="${v}"${v === s.si[r] ? " selected" : ""}>${inr(v)}</option>`).join("")}</select></div>`).join("")
            : `<div class="p-row"><span>Sum insured${s.mem.length > 1 ? `, shared by ${s.mem.length}` : ""}</span><span class="p-select" style="display:inline-block">${inr(OPT_SI)} (Premium: ${inrU(o.p)})</span></div>`}
          ${s.mem.length ? "" : `<p class="p-inherit p-warn-t">Pick at least one member, or turn the policy off.</p>`}</div></div></div>`; };
    const ciSec = () => { const id = `${root.id}-ci`, pool = ["Self", ...S.members];
      return `<div class="p-flex-row p-sf" data-sec="ci"><span>Critical Illness Cover: lump-sum cover for listed critical illnesses</span>${toggleHTML(`${root.id}-sf-ci`, "Critical Illness Cover", S.ci.on)}</div>
        <div class="p-collapse${S.ci.on ? " open" : ""}"><div><div class="p-ci">${S.ci.rows.map((r, i) => `<div class="p-ci-r"><b>Member ${i + 1}</b><label>Relation<select class="p-select p-ci-rel" data-i="${i}" aria-label="Member ${i + 1} relation">${pool.filter(x => x === r || !S.ci.rows.includes(x)).map(x => `<option${x === r ? " selected" : ""}>${x}</option>`).join("")}</select></label><label>Sum insured<span class="p-select" style="display:block">${inr(CI_SI)} (Premium: ₹0)</span></label>${i ? `<button type="button" class="p-del p-ci-del" data-i="${i}" aria-label="Remove member ${i + 1}">Delete</button>` : ""}</div>`).join("")}
          <div class="p-ci-f"><button type="button" class="p-btn p-ci-add"${S.ci.rows.length >= Math.min(CI_MAX, pool.length) ? " disabled" : ""}>Add Member</button><small>${S.ci.rows.length}/${CI_MAX} Members Added</small></div></div></div></div>`; };
    const V = {
      auth: () => `<div class="p-auth">${authTop}<div class="p-auth-g"><img class="p-auth-ill" src="img/signin-illus.jpg" alt="" draggable="false"><div class="p-auth-f p-auth-${S.au.view}">${AV[S.au.view]()}</div></div></div>`,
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
            <div><div class="p-kv">Coverage <b class="pCovTop">${inr(top())}</b></div><div class="p-kv">Premium <b class="pTopP">${inrU(topP())}</b></div><p class="p-rate"${known(topP()) ? " hidden" : ""}>Only the 3 Lac rate appears in the shipped screens.</p></div></div></div></div></div>
        <div class="p-strip"><div><small>Base Coverage</small><b class="sBase">${inr(S.si)}</b><em>Premium: ₹0</em></div><span class="op">+</span><div><small>Top Up Coverage</small><b class="sTop">${inr(top())}</b><em class="sTopP">Premium: ${inrU(topP())}</em></div><span class="op">=</span><div><small>Total Coverage</small><b class="sTot" data-share="cover">${inr(cover())}</b><em>Shared by the family</em></div></div>`,
      family: () => `<div class="p-section"><div class="p-members-h"><h4>Add Dependants</h4><span class="p-count">Members: <b class="pCount">${S.members.length} of ${LIMIT}</b> added</span></div>
          <div style="padding:0 18px 12px;font-size:12.5px;color:var(--p-body)">Total coverage <b data-share="cover" style="display:inline-block;color:var(--p-ink)">${inr(cover())}</b> · floater, shared by everyone below${S.topOn ? " · the top-up covers the same members" : ""}</div>
          <ul class="p-mlist"><li class="p-m self"><div>Ananya Mehta | 35 years | Self</div></li>${S.members.map(memberRow).join("")}</ul>
          <div class="p-add"><button type="button" class="p-btn p-addbtn" aria-expanded="false"${S.members.length >= LIMIT ? " disabled" : ""}>+ Add Another Member</button><div class="p-menu" hidden></div><p class="p-limit" aria-live="polite">${S.members.length >= LIMIT ? "Limit reached for this policy." : ""}</p></div></div>`,
      extra: () => `<p class="p-grp">Optional Policies</p>${OPT.map(optSec).join("")}
        <p class="p-grp">Flex Benefits</p>
        <div class="p-section"><div class="p-pol-h"><h4>Integrated Flex Options</h4></div><div class="p-flex${S.topOn ? "" : " locked"}"><p class="p-flex-note">${S.topOn ? "Enhance your base policy." : "📌 Add top up to unlock flex"}</p>
          ${FLEX.map(f => `<div class="p-flex-row"><span>I wish to opt ${esc(f.name)} <em>@ ${inr(f.p)}</em></span>${toggleHTML(root.id + "-pf-" + f.k, f.name, !!S.flex[f.k] && S.topOn, !S.topOn)}</div>${f.lv ? `<div class="p-collapse${S.flex[f.k] && S.topOn ? " open" : ""}" data-lv="${f.k}"><div><div class="p-lv"><label for="${root.id}-lv-${f.k}">Ailment capping</label><select class="p-select" id="${root.id}-lv-${f.k}"><option>${f.lv} (Premium: ${inr(f.p)} yearly)</option></select></div></div></div>` : ""}`).join("")}</div></div>
        <div class="p-section"><div class="p-pol-h"><h4>Standalone Flex Options</h4></div><div class="p-flex"><p class="p-flex-note">Available with or without a top-up.</p>
          <div class="p-sfw">${ciSec()}</div>
          <div class="p-flex-row"><span>Additional flex benefits <em>Rate not shown</em></span>${toggleHTML(`${root.id}-sf-addf`, "Additional flex benefits", S.addf)}</div>
          <div class="p-flex-row"><span>OPD Plan: option to choose OPD plans <em>Rate not shown</em></span>${toggleHTML(`${root.id}-sf-opd`, "OPD Plan", S.opd)}</div></div></div>`,
      review: () => { const K = k => keys.indexOf(k), self = ["Self", ...S.members].join(", ");
        const rows = [["Base", self, inr(S.si), "₹0", K("family")], ["Top up", S.topOn ? self : "–", S.topOn ? inr(top()) : "–", S.topOn ? inrU(topP()) : "–", K("base")],
          ...OPT.map(o => { const s = S.opt[o.k], on = s.on && s.mem.length; return [o.name.replace(" Policy", "") + (on && o.types ? ` · ${s.type}` : ""), on ? s.mem.join(", ") : "–", on ? coverOf(o) : "–", on ? inrU(o.p) : "–", K("extra")]; }),
          ...(flexOn().length ? flexOn().map(f => ["Flex · " + f.name.split(":")[0].replace(" (except maternity)", ""), "Base members", "–", inr(f.p), K("extra")]) : [["Integrated flex", "–", "–", "–", K("extra")]]),
          ["Critical illness", S.ci.on ? S.ci.rows.join(", ") : "–", S.ci.on ? inr(CI_SI) + " each" : "–", S.ci.on ? "₹0" : "–", K("extra")],
          ...(S.addf ? [["Additional flex", "–", "–", "Rate not shown", K("extra")]] : []), ...(S.opd ? [["OPD plan", "–", "–", "Rate not shown", K("extra")]] : [])];
        const people = [["Ananya Mehta", "Self"], ...S.members.map(r => [NAMES[r], r]), ...optOn().flatMap(o => S.opt[o.k].mem.filter(r => !S.members.includes(r)).map(r => [NAMES[r], r]))];
        const pols = rel => [rel === "Self" || S.members.includes(rel) ? "Base" + (S.topOn ? ", Top up" : "") : "", ...optOn().filter(o => S.opt[o.k].mem.includes(rel)).map(o => o.name.replace(" Policy", "")), ...(S.ci.on && S.ci.rows.includes(rel) ? ["Critical illness"] : [])].filter(Boolean).join(", ");
        return `<div class="p-review"><h4 class="p-rv-h">Sum insured details</h4><p class="p-rv-k">Member breakup</p><div class="p-tblw"><table class="p-tbl p-tbl-m"><thead><tr><th>Member</th><th>Relation</th><th>Policies</th></tr></thead><tbody>${people.map(p => `<tr><td>${esc(p[0])}</td><td>${esc(p[1])}</td><td>${esc(pols(p[1]))}</td></tr>`).join("")}</tbody></table></div>
          <p class="p-rv-k">Policies</p><div class="p-tblw"><table class="p-tbl"><thead><tr><th>Policies opted</th><th>Relation covered</th><th>Cover</th><th>Premium</th><th><span class="vh">Edit</span></th></tr></thead>
          <tbody>${rows.map(r => `<tr${r[1] === "–" && r[3] === "–" ? ' class="off"' : ""}>${r.slice(0, 4).map(c => `<td>${esc(c)}</td>`).join("")}<td><button type="button" class="p-edit" data-go="${r[4]}" aria-label="Edit ${esc(r[0])}">Edit</button></td></tr>`).join("")}</tbody>
          <tfoot><tr><td colspan="3">Total Premium</td><td data-share="prem">${inr(premium())}${pending() ? " + rates not shown" : ""}</td><td></td></tr></tfoot></table></div></div>`; },
      done: () => `<div class="p-done"><span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17 19 7"/></svg></span><b>Choices submitted</b>
          <dl class="p-done-sum"><div><dt>Total cover</dt><dd data-share="cover">${inr(cover())}</dd></div><div><dt>Members</dt><dd>Self + ${S.members.length}</dd></div><div><dt>Total premium</dt><dd>${inr(premium())}${pending() ? " + rates not shown" : ""}</dd></div></dl>
          <p>Prototype end state: the shipped confirmation screen isn't in the source files.</p>${opts.driven ? "" : '<div class="p-done-acts"><button type="button" class="p-btn ghost-d p-reedit">Back to review</button><button type="button" class="p-btn p-restart">Start again</button></div>'}</div>`
    };
    let wasAuth = !S.authed;
    function layoutCards(anim) {
      if (!S.authed) return;
      const m = anim ? MO() : null, i0 = S.submitted ? keys.length - 1 : S.step, W = cards[0].parentElement.clientWidth, cw = cards[0].offsetWidth, slots = { "-1": 0, "0": (W - cw) / 2, "1": W - cw };
      cards.forEach((c, i) => { const k = i - i0, vis = Math.abs(k) <= 1, pos = { x: vis ? slots[k] : k < 0 ? -cw * .4 : W - cw * .6, y: k === 0 ? 0 : 10, scale: k === 0 ? 1 : .96, opacity: vis ? 1 : 0 };
        c.classList.toggle("on", k === 0); c.classList.toggle("done", i < i0 || S.submitted); c.style.zIndex = k === 0 ? 3 : vis ? 2 : 1; c.style.pointerEvents = vis && !opts.driven ? "" : "none";
        if (m) m.animate(c, pos, SOFT); else { c.style.transform = `translate(${pos.x}px, ${pos.y}px) scale(${pos.scale})`; c.style.opacity = pos.opacity; } });
    }
    function render(dir) {
      const key = !S.authed ? "auth" : S.submitted ? "done" : keys[S.step], m = dir !== undefined ? MO() : null;
      root.classList.toggle("p-signin", !S.authed); instShow(false);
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
      wire(nv); layoutCards(dir !== undefined && !wasAuth); wasAuth = !S.authed;
      $(".p-prog i", root).style.transform = `scaleX(${!S.authed ? 0 : S.submitted ? 1 : (S.step + 1) / (keys.length + 1)})`; syncFoot();
      live.textContent = !S.authed ? ({ login: "Sign-in.", otp: "Verification: enter the one-time code.", reset: "Reset password.", newpw: "Set a new password." })[S.au.view] : S.submitted ? "Choices submitted." : `Step ${S.step + 1} of ${keys.length}: ${ALLVIEWS[keys[S.step]].card}.`;
    }
    function syncFoot() { back.style.visibility = S.authed && S.step > 0 && !S.submitted ? "visible" : "hidden"; next.style.display = S.submitted ? "none" : ""; next.textContent = S.step === keys.length - 1 ? "Submit" : "Save and proceed";
      next.disabled = keys[S.step] === "details" && !S.confirmed; next.title = next.disabled ? "Confirm the lock-in condition first" : ""; syncTotal(); }
    function go(to, dir) { if (to < 0 || to > keys.length - 1) return; const d = dir ?? (to > S.step ? 1 : -1); if (to === S.step && !S.submitted && S.authed) return; S.authed = true; S.step = to; render(d); }
    function signIn() { S.authed = true; S.step = 0; S.submitted = false; render(1); }
    function auth(view, dir, patch = {}) { Object.assign(S.au, { view }, patch); render(dir); }
    function instShow(o) { instM.hidden = !o; instB.setAttribute("aria-expanded", String(o)); const m = MO(); if (o && m) m.animate(instM, { opacity: [0, 1], y: [6, 0] }, { duration: .2, ease: [.22, 1, .36, 1] }); }
    function wireAuth(v) {
      const q = s => $(s, v);
      $$("[data-mode]", v).forEach(b => b.addEventListener("click", () => { if (S.au.mode !== b.dataset.mode) { S.au.mode = b.dataset.mode; render(0); $(`[data-mode="${S.au.mode}"]`, body)?.focus({ preventScroll: true }); } }));
      $$(".p-eye", v).forEach(b => b.addEventListener("click", () => { const i = $("input", b.parentElement), sh = i.type === "password"; i.type = sh ? "text" : "password"; b.setAttribute("aria-pressed", String(sh)); }));
      q(".p-auth-back")?.addEventListener("click", () => auth("login", -1));
      const user = q(".p-in-user"), pass = q(".p-in-pass"), login = q(".p-login");
      if (login) { const ok = () => { login.disabled = !(user.value.trim() && pass.value); }; [user, pass].forEach(i => i.addEventListener("input", ok)); login.addEventListener("click", signIn); [user, pass].forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter" && !login.disabled) signIn(); })); }
      q(".p-forgot")?.addEventListener("click", () => auth("reset", 1));
      const id = q(".p-in-id"), send = q(".p-send");
      if (send && id) { id.addEventListener("input", () => { send.disabled = !id.value.trim(); }); send.addEventListener("click", () => auth("otp", 1, { purpose: "login", to: mask(id.value.trim()), tries: 0, locked: false })); }
      else if (send) send.addEventListener("click", () => auth("otp", 1, { purpose: "reset", to: "+91 ******1111 or an*****ta@***y.com", tries: 0, locked: false }));
      const boxes = $$(".p-otp input", v);
      if (boxes.length) {
        const verify = q(".p-verify"), err = q(".p-otp-err"), q2 = q(".p-otp-q"), resend = q(".p-resend"), grp = q(".p-otp");
        const code = () => boxes.map(b => b.value).join("");
        const state = msg => { grp.classList.toggle("err", !!msg); err.textContent = msg || ""; q2.hidden = !!msg; verify.disabled = S.au.locked || code().length < 6; resend.disabled = S.au.locked; boxes.forEach(b => { b.disabled = S.au.locked; }); };
        const fillFrom = (i, s) => { s.replace(/\D/g, "").split("").slice(0, 6 - i).forEach((d, k) => { boxes[i + k].value = d; }); const n = Math.min(5, i + s.replace(/\D/g, "").length); boxes[n].focus({ preventScroll: true }); };
        boxes.forEach((b, i) => {
          b.addEventListener("input", () => { const s = b.value; if (s.length > 1) { b.value = ""; fillFrom(i, s); } else if (s && !/\d/.test(s)) b.value = ""; else if (s && i < 5) boxes[i + 1].focus({ preventScroll: true }); if (!S.au.locked) state(""); });
          b.addEventListener("keydown", e => { if (e.key === "Backspace" && !b.value && i) { boxes[i - 1].value = ""; boxes[i - 1].focus({ preventScroll: true }); state(""); e.preventDefault(); } else if (e.key === "ArrowLeft" && i) boxes[i - 1].focus(); else if (e.key === "ArrowRight" && i < 5) boxes[i + 1].focus(); else if (e.key === "Enter" && !verify.disabled) verify.click(); });
          b.addEventListener("paste", e => { e.preventDefault(); fillFrom(i, (e.clipboardData || window.clipboardData).getData("text")); state(""); }); });
        verify.addEventListener("click", () => { if (code() === DEMO_OTP) { if (S.au.purpose === "reset") auth("newpw", 1); else signIn(); return; }
          S.au.tries++; S.au.locked = S.au.tries >= 3; state(S.au.locked ? "Please try again after 30 mins" : "Incorrect OTP");
          if (S.au.locked) { const r = document.createElement("button"); r.type = "button"; r.className = "p-demo-reset"; r.textContent = "Prototype: start sign-in again"; r.addEventListener("click", () => auth("login", -1, { tries: 0, locked: false })); q(".p-demo").appendChild(r); }
          const m = MO(); if (m) m.animate(grp, { x: [0, -6, 6, -4, 4, 0] }, { duration: .36 }); });
        resend.addEventListener("click", () => { boxes.forEach(b => { b.value = ""; }); state(""); boxes[0].focus({ preventScroll: true }); toast("A new code has been sent."); });
        state("");
      }
      const np = q(".p-in-new"), cp = q(".p-in-conf"), proceed = q(".p-proceed");
      if (proceed) { const ok = () => { const both = np.value && cp.value, same = np.value === cp.value; proceed.disabled = !(both && same); q(".p-pw-err").textContent = both && !same ? "Passwords don’t match." : ""; }; [np, cp].forEach(i => i.addEventListener("input", ok));
        proceed.addEventListener("click", () => { auth("login", -1, { mode: "pw" }); toast("Password updated. Log in with your new password."); }); }
    }
    function wire(v) {
      if (!S.authed) { wireAuth(v); return; }
      const id = root.id, q = s => $(s, v);
      const more = q(".p-more"); if (more) more.addEventListener("click", () => { const c = q(".p-cond"), o = !c.classList.contains("open"); c.classList.toggle("open", o); more.setAttribute("aria-expanded", String(o)); more.textContent = o ? "Hide condition" : "View condition"; });
      const conf = q(".p-confirm"); if (conf) conf.addEventListener("change", () => { S.confirmed = conf.checked; syncFoot(); });
      const si = q(`#${id}-si`); if (si) si.addEventListener("change", () => { S.si = +si.value; upd(); });
      const ton = q(`#${id}-ton`); if (ton) ton.addEventListener("change", () => { S.topOn = ton.checked; if (S.topOn && !S.top) S.top = 2; q(".p-collapse").classList.toggle("open", S.topOn); upd(); });
      const rg = q(`#${id}-top`); if (rg) { fill(rg); rg.addEventListener("input", () => { S.top = +rg.value; fill(rg); rg.setAttribute("aria-valuetext", lac(TOP[S.top])); upd(); }); }
      function upd() { setNum(q(".sBase"), S.si, inr); setNum(q(".sTop"), top(), inr); setNum(q(".sTot"), cover(), inr, true); q(".sTopP").textContent = `Premium: ${inrU(topP())}`;
        setNum(q(".pCovTop"), top(), inr); q(".pTopP").textContent = inrU(topP()); q(".p-rate").hidden = known(topP()); $$(".p-ticks span", v).forEach(s => s.classList.toggle("on", S.topOn && +s.dataset.i === S.top)); syncTotal(); }
      if (rg) $$(".p-ticks span", v).forEach(s => s.classList.toggle("on", S.topOn && +s.dataset.i === S.top));
      const list = q(".p-mlist"), add = q(".p-addbtn"), menu = q(".p-menu");
      if (add) { const refresh = () => { setNum(q(".pCount"), S.members.length, n => `${Math.round(n)} of ${LIMIT}`, true); const full = S.members.length >= LIMIT; add.disabled = full; q(".p-limit").textContent = full ? "Limit reached for this policy." : "";
          menu.innerHTML = ELIG.filter(r => !S.members.includes(r)).map(r => `<button type="button" data-rel="${esc(r)}">${esc(r)}</button>`).join(""); if (full) { menu.hidden = true; add.setAttribute("aria-expanded", "false"); } changed(); };
        add.addEventListener("click", () => { menu.hidden = !menu.hidden; add.setAttribute("aria-expanded", String(!menu.hidden)); const m = MO(); if (!menu.hidden) { if (m) m.animate($$("button", menu), { opacity: [0, 1], y: [-6, 0] }, { delay: m.stagger(.03), duration: .2 }); $("button", menu)?.focus(); } });
        menu.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; S.members.push(b.dataset.rel); S.ci.rows = S.ci.rows.filter(r => r === "Self" || S.members.includes(r)); menu.hidden = true; add.setAttribute("aria-expanded", "false"); const t = document.createElement("ul"); t.innerHTML = memberRow(b.dataset.rel); const li = t.firstElementChild; li.style.display = "none"; list.appendChild(li); grow(li, true); refresh(); (add.disabled ? $(".p-del", li) : add).focus(); });
        list.addEventListener("click", e => { const b = e.target.closest(".p-del"); if (!b) return; const li = b.closest(".p-m"); S.members = S.members.filter(r => r !== li.dataset.rel); S.ci.rows = S.ci.rows.filter(r => r === "Self" || S.members.includes(r)); grow(li, false, () => li.remove()); refresh(); add.focus(); });
        refresh(); }
      /* optional policies and critical illness redraw their own section; focus returns to the control that changed */
      const redraw = (el, html) => { const f = document.activeElement, fid = f && el.contains(f) ? f.id : "";
        const t = document.createElement("div"); t.innerHTML = html; const nw = t.firstElementChild; el.replaceWith(nw); if (fid) document.getElementById(fid)?.focus({ preventScroll: true }); return nw; };
      const wireOpt = sec => { const o = OPT.find(x => x.k === sec.dataset.sec), s = S.opt[o.k];
        const tg = $(`#${id}-pp-${o.k}`, sec), col = $(".p-collapse", sec);
        tg.addEventListener("change", () => { s.on = tg.checked; col.classList.toggle("open", s.on); syncTotal(); });
        const re = () => { const nw = redraw(sec, optSec(o)); wireOpt(nw); syncTotal(); };
        $$(`input[name="${id}-${o.k}-type"]`, sec).forEach(r => r.addEventListener("change", () => { s.type = r.value; re(); }));
        $$(".p-pick input", sec).forEach(c => c.addEventListener("change", () => { s.mem = o.rels.filter(r => r === c.value ? c.checked : s.mem.includes(r)); re(); }));
        $$(".p-isi", sec).forEach(x => x.addEventListener("change", () => { s.si[x.dataset.rel] = +x.value; syncTotal(); })); };
      $$("[data-sec]", v).forEach(sec => { if (OPT.some(o => o.k === sec.dataset.sec)) wireOpt(sec); });
      FLEX.forEach(f => { const tg = q(`#${id}-pf-${f.k}`); if (tg) tg.addEventListener("change", () => { S.flex[f.k] = tg.checked; const lv = q(`[data-lv="${f.k}"]`); if (lv) lv.classList.toggle("open", tg.checked); syncTotal(); }); });
      const sfw = q(".p-sfw"); const wireCi = () => { const ci = $(`#${id}-sf-ci`, sfw); ci.addEventListener("change", () => { S.ci.on = ci.checked; $(".p-collapse", sfw).classList.toggle("open", S.ci.on); syncTotal(); });
        const re = () => { sfw.innerHTML = ciSec(); wireCi(); syncTotal(); };
        $(".p-ci-add", sfw).addEventListener("click", () => { const pool = ["Self", ...S.members].filter(r => !S.ci.rows.includes(r)); if (!pool.length) return; S.ci.rows.push(pool[0]); re(); $$(".p-ci-rel", sfw).pop()?.focus({ preventScroll: true }); });
        $$(".p-ci-del", sfw).forEach(b => b.addEventListener("click", () => { S.ci.rows.splice(+b.dataset.i, 1); re(); $(".p-ci-add", sfw).focus({ preventScroll: true }); }));
        $$(".p-ci-rel", sfw).forEach(x => x.addEventListener("change", () => { S.ci.rows[+x.dataset.i] = x.value; const k = +x.dataset.i; re(); $$(".p-ci-rel", sfw)[k]?.focus({ preventScroll: true }); })); };
      if (sfw) wireCi();
      [["addf", "addf"], ["opd", "opd"]].forEach(([k, p]) => { const tg = q(`#${id}-sf-${k}`); if (tg) tg.addEventListener("change", () => { S[p] = tg.checked; syncTotal(); }); });
      $$(".p-edit", v).forEach(b => b.addEventListener("click", () => { S.submitted = false; go(+b.dataset.go, -1); }));
      const re = q(".p-reedit"); if (re) re.addEventListener("click", () => { S.submitted = false; S.step = keys.length - 1; render(-1); });
      const rs = q(".p-restart"); if (rs) rs.addEventListener("click", () => { Object.assign(S, fresh()); render(-1); });
    }
    next.addEventListener("click", () => { if (S.step === keys.length - 1) { S.submitted = true; render(1); } else go(S.step + 1); });
    back.addEventListener("click", () => go(S.step - 1));
    instB.addEventListener("click", () => instShow(instM.hidden));
    instM.addEventListener("change", e => { S.inst = +e.target.value; syncInst(); changed(); });
    instM.addEventListener("keydown", e => { if (e.key === "Escape") { instShow(false); instB.focus(); } });
    root.addEventListener("click", e => { if (!instM.hidden && !e.target.closest(".p-inst")) instShow(false); });
    cards.forEach(c => c.addEventListener("click", () => { const i = +c.dataset.i; if (opts.driven) return; if (i <= S.step || (i === S.step + 1 && !next.disabled)) { S.submitted = false; go(i); } }));
    render(); addEventListener("resize", () => layoutCards(false));
    root.__go = i => { if (i < 0) { if (S.authed) { S.authed = false; S.au = fresh().au; render(-1); } return; }
      if (!S.authed) { S.submitted = false; go(i > 0 && !S.confirmed ? 0 : i, 1); return; }
      if (i <= S.step || S.submitted || keys[S.step] !== "details" || S.confirmed) { S.submitted = false; go(i); } };
    return { reset() { Object.assign(S, fresh()); render(-1); }, go(i) { S.submitted = false; if (i > 0 && !S.confirmed) { if (S.step !== 0 || !S.authed) go(0, 1); else render(); const c = $(".p-confirm", root); c && c.focus({ preventScroll: true }); return; } if (i === S.step && S.authed) render(); else go(i); }, state: snap };
  }

