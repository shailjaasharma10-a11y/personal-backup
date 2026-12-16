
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
    const authTop = `<div class="p-auth-top"><span class="p-co">Employer logo</span><img src="img/vidal-tpa.png" alt="Vidal Health, insurance third-party administrator"></div>`;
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
    { w: 1, h: "Show cover and price together", q: "How much extra cover to buy, and what it will cost.", r: "Choosing a top-up sum insured changes the premium.", src: "", s: "Coverage and premium sit beside the top-up slider.", im: "fg16-topup2.jpg", b: [[7.5, 37.5, 82, 24.5]] },
    { w: 2, h: "Offer only the family members a policy covers", q: "Whom to include, and how many members to add.", r: "Only relations the policy covers can be added, up to its limit: self plus 3, 5 or 7 dependants.", src: "", s: "Only eligible relations are offered, and “Members: 2 of 3 added” shows the count against the limit.", im: "fg16-members.jpg", b: [[11, 40.5, 18.5, 14.5], [79.5, 8, 11.5, 3.2]] },
    { w: 3, h: "Say why flex is locked, and how to unlock it", q: "Whether to add flex benefits.", r: "Integrated flex comes with a top-up.", src: "", s: "Flex shows as locked, with “Add top up to unlock flex”.", im: "fg16-flexlock.jpg", b: [[10.5, 13, 16.5, 3.8]] }];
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
  const s1 = `<section class="x-hero" id="overview"><div class="x-grid-bg" aria-hidden="true"></div><div class="wrap x-hero-in">
      <div class="x-hero-t">
        <p class="x-eye x-eye-l" data-h="meta"><span>01</span>Case study · 4 min read</p>
        <h1 class="x-h1" aria-label="Pre-Enrolment Portal"><span class="ln"><span data-h="line">Pre-</span></span><span class="ln"><span data-h="line">Enrolment</span></span><span class="ln x-ind"><span data-h="line">Portal</span></span></h1>
        <div class="x-lead" data-h="copy"><p class="x-lead-h">Making employee <span class="nw">pre-enrolment</span> easier to navigate.</p><p class="x-lead-s">A redesign of how employees choose health cover, add family members and navigate the rules behind their benefits.</p></div>
      </div>
      <div class="x-hero-v">
        <div class="gx-stack" role="group" aria-label="Screens from the redesign">
          <button type="button" class="gx-l gx-b1" data-go="1" data-d="1" aria-label="Confirm details screen: see this step in the flow"><img src="img/sc-104.jpg" alt="Redesign, welcome page: details from HR, the policy dates and the parents’ lock-in, confirmed before any cover." draggable="false"></button>
          <button type="button" class="gx-l gx-b2" data-go="2" data-d="2" aria-label="Add Dependants screen: see this step in the flow"><img src="img/fg16-members.jpg" alt="Redesign, Add Dependants: eligible relations offered, Members: 2 of 3 added." draggable="false"></button>
          <button type="button" class="gx-l gx-f" data-go="2" data-d="3" aria-label="Base Policy screen: see this step in the flow"><img src="img/sc-96.jpg" alt="Redesign, Base Policy: sum insured, the top-up and its premium beside the cover." draggable="false"></button>
          <span class="gx-t t1" data-for="gx-b1" aria-hidden="true">Lock-in, first</span><span class="gx-t t2" data-for="gx-f" aria-hidden="true">Price beside cover</span><span class="gx-t t3" data-for="gx-b2" aria-hidden="true">Members: 2 of 3</span>
        </div>
      </div>
      <dl class="x-meta" data-h="copy"><div><dt>Role</dt><dd>Product designer</dd></div><div><dt>Team</dt><dd>2 PMs, engineering</dd></div><div><dt>Client</dt><dd>Bajaj Finserv Health · Vidal Health TPA</dd></div><div><dt>Scope</dt><dd>Sign-in to review · 72 client companies</dd></div></dl>
    </div></section>`;

  /* stats row: 2 of 72 companies */
  /* hero summary: overall reach first, then two client implementations kept apart */
  const hsn = (v, f, txt) => `<span class="x-hs-v" data-hs="${v}"${f ? ` data-fmt="${f}"` : ""}>${txt}</span>`;
  const hsc = (i, name, rate, rateTxt, of, second) => `<article class="x-hs-c x-hs-r" style="--i:${i + 1}" aria-labelledby="hs-c${i}">
          <h3 class="x-hs-co" id="hs-c${i}">${name}</h3>
          <div class="x-hs-m"><p class="x-hs-big">${hsn(rate, "pct", rateTxt)}</p><p class="x-hs-l">Employee submission rate<span>${of}</span></p></div>
          <div class="x-hs-m">${second}</div>
        </article>`;
  const s1b = `<section class="x-stats x-hs" aria-label="The numbers, in short"><div class="wrap x-hs-g">
      <div class="x-hs-reach x-hs-r" style="--i:0">
        <p class="x-hs-k">Overall product reach</p>
        <p class="x-hs-72">${hsn(72, "", "72")}<span>client companies</span></p>
        <p class="x-hs-sub">The metrics below are from two individual client implementations.</p>
        <a href="#numbers" data-cursor="Read">Method and caveats →</a>
      </div>
      <div class="x-hs-clients">
        <p class="x-hs-k x-hs-r" style="--i:1">Two client implementations</p>
        <div class="x-hs-pair">
          ${hsc(0, "Zepto", 82.9, "82.9%", "5,179 of 6,247 employees", `<p class="x-hs-mid">${hsn(14294, "", "14,294")}</p><p class="x-hs-l">People covered, including employees</p>`)}
          ${hsc(1, "Everest Group", 88.9, "88.9%", "544 of 612 employees", `<p class="x-hs-mid">${hsn(65, "", "65")}<small> of 68</small></p><p class="x-hs-l">Non-submitters never logged in</p>`)}
        </div>
      </div>
    </div></section>`;

  /* problem | approach */
  const s1c = "";

  /* 02 why */
  const PF = [
    { t: "Understand", c: "x-pf-und", k: "The problem", h: "Several connected choices, each with its own rules", d: "Cover, family, optional policies and flex are chosen in one sitting.",
      v: `<div class="x-pf-q"><p>Employees had to choose health benefits without an easy way to understand <mark class="x-mk">all the rules behind their choices</mark>.</p><ol>${JSTEPS.map((t, i) => `<li><span>${i + 1}</span>${t}</li>`).join("")}</ol></div>` },
    { t: "Investigate", k: "Original portal · audit finding", h: "The same family, entered twice",
      th: [["What I found", "Parents entered under the parental plan had to be entered again under its top-up."], ["What it meant for the employee", "A top-up covers the same people, so re-entering them was extra work and a chance to mismatch."], ["What it required", "A top-up takes its members from the base policy.", 1]],
      v: `<figure class="x-pf-shot">${win(`<div class="ed-fr">${img("img/op16-family2.jpg", "Original portal: the same parents entered under the parental plan and again under its super top-up.")}<span class="x-hlb" style="left:1%;top:14%;width:97%;height:12.5%;--i:0" aria-hidden="true"></span><span class="x-hlb" style="left:1%;top:65%;width:97%;height:16%;--i:1" aria-hidden="true"></span></div>`)}<figcaption><b>Same parents, twice</b>Original portal</figcaption></figure>` },
    { t: "Define", k: "Policy rule → design requirement", h: "Each rule becomes something the screen must do",
      th: [["Policy rule", "Each policy allows self plus 3, 5 or 7 dependants, from the relations it covers."], ["What it meant for the employee", "Only some relations can be added, and only up to the policy’s limit."], ["What the screen must do", "Offer only covered relations, show added against allowed, and disable Add at the limit.", 1]],
      v: `<figure class="x-pf-shot x-pf-crop">${win(`<div class="ed-fr">${img("img/fg16-members.jpg", "Redesign, Dependants step: the relation list offers only covered relations, and Members: 2 of 3 added shows the count against the limit.")}<span class="x-hlb" style="left:11%;top:65.3%;width:18.5%;height:23.4%;--i:0" aria-hidden="true"></span><span class="x-hlb" style="left:79.5%;top:12.9%;width:11.5%;height:5.2%;--i:1" aria-hidden="true"></span></div>`)}<figcaption><b>Design response</b>Covered relations only · Members: 2 of 3 added</figcaption></figure>` },
    { t: "Design", c: "x-pf-fin", k: "Step 03 · Dependants", h: "Make eligibility clear before adding a member", d: "Show only eligible relationships and display the number of dependants added against the policy limit.",
      v: `<figure class="x-pf-shot">${win(`<div class="ed-fr">${img("img/fg16-members.jpg", "Redesign: Add Dependants, with eligible relations in the dropdown and Members: 2 of 3 added.")}<span class="x-hlb" style="left:11%;top:40.5%;width:18.5%;height:14.5%;--i:0" aria-hidden="true"></span><span class="x-hlb" style="left:79.5%;top:8%;width:11.5%;height:3.2%;--i:1" aria-hidden="true"></span><span class="x-hlb" style="left:9.4%;top:66%;width:14.8%;height:5%;--i:2" aria-hidden="true"></span></div>`)}<figcaption>Final design · Dependants selection</figcaption></figure>` }];
  const stp = t => `<em class="ed-st ed-st-${t.toLowerCase().replace(/\s+/g, "")}">${t}</em>`;
  const s2 = `<section class="x-s" id="why"><div class="wrap">
      ${H("02", "The why", "A year of family cover, decided in one sitting", "What the original portal asked of employees, and the problem that follows.")}
      ${bl("why", 0, "The original portal", "Observed")}
      <div class="x-panel x-why" data-r>
        <figure class="ed-annot">${win(`<div class="ed-port x-fp"><div class="ed-annot-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables for each plan, a block of notes and a Confirm button.")}</div><div class="x-fp-ov"><span class="x-fp-hl" aria-hidden="true"></span>${PINS.map((p, i) => `<button type="button" class="pin" data-pin="${i}" data-at="${p[0]},${p[1]}" data-reg="${p[4]}" data-t="${esc(p[2])} → D${p[3]}" aria-pressed="false" aria-label="Issue ${i + 1}: ${esc(p[2])}">${i + 1}</button>`).join("")}</div><div class="x-fp-cap"><p aria-live="polite"></p><button type="button" class="x-fp-x" aria-label="Show the full portal">Full portal <span aria-hidden="true">✕</span></button></div></div>`)}<figcaption>The original portal. Details blurred. <button type="button" class="x-zbtn" data-zoom="why">Enlarge</button></figcaption></figure>
        <ol class="ed-pins x-issues">${PINS.map((p, i) => `<li data-pin="${i}" tabindex="0" role="button" aria-pressed="false" data-cursor="Focus"><span class="pin">${i + 1}</span>${p[2]}</li>`).join("")}</ol>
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
        <div class="x-pf-stage">${PF.map((p, i) => `<div class="x-pf-p${i ? "" : " on"}${p.c ? " " + p.c : ""}" id="pf-p${i}"><p class="vh">Stage ${i + 1} of 4: ${p.t}.</p><div class="x-pf-txt"><p class="x-pf-k">${p.k}</p><h3>${p.h}</h3>${p.th ? `<ol class="x-pf-th">${p.th.map(s => `<li${s[2] ? ` class="end"` : ""}><small>${s[0]}</small><p>${s[1]}</p></li>`).join("")}</ol>` : `<p>${p.d}</p>`}</div><div class="x-pf-vis">${p.v}</div></div>`).join("")}</div>
        <div class="x-pf-foot"><p class="x-pf-n" aria-live="polite"><b>01</b> of 04</p><button type="button" class="x-pf-ar x-pf-prev" aria-label="Previous stage" disabled><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M19 12H6m5-5-5 5 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="x-pf-ar x-pf-next" aria-label="Next stage"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      </div>
      ${bl("design", 1, "Rule → employee decision → design response")}
      <div class="x-rf" data-r>
        <div class="x-rn"><div class="x-rn-track" aria-hidden="true"><i></i></div><ol class="x-rn-ix" aria-label="Journey steps">${RULES.map((r, i) => `<li${i ? "" : ` class="on" aria-current="step"`}><button type="button" class="x-rn-s" aria-label="Show step ${r.w + 1}: ${JSTEPS[r.w]}"><i aria-hidden="true"></i><span>${JSTEPS[r.w]}</span></button></li>`).join("")}</ol></div>
        <div class="x-rf-stage">${RULES.map((r, i) => `<div class="x-rf-p${i ? "" : " on"}"><p class="vh">Step ${r.w + 1} of 5, ${JSTEPS[r.w]}.</p>
          <div class="x-rf-txt"><h3>${r.h}</h3><p class="x-rf-q"><b>Employee decision</b>${r.q}</p>
            <div class="x-rf-ex"><div><small>Policy rule${r.src ? " · " + r.src : ""}</small><p>${r.r}</p></div><span class="x-rf-ar" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 5v13m-5-5 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span><div class="res"><small>Design response</small><p>${r.s}</p></div></div></div>
          <figure class="x-rf-shot">${win(`<div class="ed-fr">${img("img/" + r.im, "Redesign, " + JSTEPS[r.w] + " step: " + r.s)}${r.b.map((b, j) => `<span class="x-hlb" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%;--i:${j}" aria-hidden="true"></span>`).join("")}</div>`)}<figcaption><b>Step ${r.w + 1} · ${JSTEPS[r.w]}</b>Final design</figcaption></figure></div>`).join("")}</div>
        <div class="x-pf-foot"><p class="x-pf-n" aria-live="polite"><b>01</b> of ${pad(RULES.length)}</p><button type="button" class="x-pf-ar x-pf-prev" aria-label="Previous step" disabled><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M19 12H6m5-5-5 5 5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="x-pf-ar x-pf-next" aria-label="Next step"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
      </div>
      ${bl("design", 2, "Original and redesign", "Shipped")}
      <div class="x-panel" data-r>${tabs("decs", "8000", D.map((d, i) => ({ k: `${d.x ? "F1–F3" : d.f} → D${i + 1}`, l: ["Rules first", "Cost beside cover", "Family limits", "Configuration"][i], c: `<article class="ed-dec2" id="d${i + 1}"><p class="ed-dec2-k">${d.x ? "Cross-cutting · supports F1–F3" : "Answers " + d.f}${st("Shipped")}</p><h3>${d.h}</h3>
        <div class="ed-dec2-g"><dl><div><dt>${d.x ? "Requirement" : "Finding " + d.f}</dt><dd>${d.x ? "Each company sets its own rules." : F[+d.f[1] - 1].o}</dd></div><div><dt>Decision</dt><dd>${d.d}</dd></div><div><dt>Why</dt><dd>${d.w}</dd></div></dl><div class="ed-dec2-v">${d.v}</div></div></article>` })))}</div>
    </div></section>`;

  /* the happy path through the design file, stage by stage: [stage, [[screen, title, note], …]]; images blurred for names, contacts and client logos */
  const HS = [["Sign-in", [[118, "Email or phone", "Sign in with a one-time code: enter your work email or phone."], [119, "Enter the code", "The six-digit code goes to the masked phone and email."]]],
    ["Confirm details", [[104, "Confirm details", "Details from HR, the policy dates and the parents’ lock-in, confirmed before any cover."]]],
    ["Base policy", [[96, "Cover, top-up and dependants", "Cover and premium beside the top-up slider, then the family, counted against the limit."], [125, "Choose how to pay", "The premium in 3, 6, 9 or 12 months, with the total alongside."]]],
    ["Optional policies", [[98, "Optional policies", "Parental, parent-in-law and sibling policies, each listing whom it covers."], [97, "Parental policy added", "The parental policy turned on, with one shared sum insured for the parents."]]],
    ["Flex benefits", [[99, "Standalone flex", "Critical illness cover added for a chosen member."]]],
    ["Review", [[127, "Sum insured details", "Every member, policy, cover and premium, before submitting."]]]];
  const SQ = HS.flatMap((g, st) => g[1].map((x, k) => ({ n: x[0], t: x[1], d: x[2], st, k, m: g[1].length })));
  const galFr = (n, t) => `<div class="ed-fr x-gal-fr" tabindex="0" aria-label="${esc(t)}: the full screen, scrollable"><div class="x-fl-ly"><img src="img/sc-${n}.jpg" alt="Design file screen: ${esc(t)}" draggable="false"></div></div>`;
  const arw = d => `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  /* plays itself: each stage's screens pan top to bottom, the stage completes, then the next stage; arrows, stages and keys take over */
  const flow = `<div class="x-panel x-white x-flow" id="scr" data-r role="region" aria-roledescription="carousel" aria-label="Every screen, as designed">
        <div class="x-fl-rail"><div class="x-fl-track" aria-hidden="true"><i></i></div><ol class="x-fl-ch" aria-label="Stages">${HS.map((g, i) => `<li${i ? "" : ' class="on"'}><button type="button"${i ? "" : ' aria-current="step"'}><i aria-hidden="true"><svg viewBox="0 0 16 16"><path d="M4 8.4 6.8 11 12 5.5"/></svg></i><small>${pad(i + 1)}</small><span>${g[0]}</span><em class="x-fl-pips" aria-hidden="true">${g[1].map((_, k) => `<b${!i && !k ? ' class="on"' : ""}></b>`).join("")}</em></button></li>`).join("")}</ol></div>
        <figure class="x-gal-v"><div class="x-fv" aria-label="The flow, screen by screen"><div class="x-fv-track">${SQ.map((q, i) => `${i ? `<div class="x-fv-link${SQ[i - 1].st !== q.st ? " x" : ""}" aria-hidden="true"><svg viewBox="0 0 64 14" preserveAspectRatio="none"><path class="bg" d="M2 7h54"/><path class="fg" d="M2 7h54" pathLength="1"/><path class="hd" d="M52 2.5 58 7l-6 4.5"/></svg></div>` : ""}<div class="x-fv-n${i ? "" : " on"}" data-i="${i}"><p class="x-fv-st${!i || SQ[i - 1].st !== q.st ? "" : " cont"}"><small>${pad(q.st + 1)}</small>${HS[q.st][0]}</p><button type="button" class="x-fv-card" aria-label="Screen ${i + 1} of ${SQ.length}: ${esc(q.t)}"${i ? ' tabindex="-1"' : ""}><span class="x-fv-bar" aria-hidden="true"><i></i><i></i><i></i></span><span class="x-fv-vp"><img src="img/sc-${q.n}.jpg" alt="Design file screen: ${esc(q.t)}" draggable="false"${i > 2 ? ' loading="lazy"' : ""}></span></button><p class="x-fv-t">${q.t}</p></div>`).join("")}</div>
          <div class="x-fl-done" aria-hidden="true"><span class="ck"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17 19 7"/></svg></span><b>Enrolment complete</b><small>${HS.length} stages · ${SQ.length} screens, sign-in to review</small></div></div>
          <figcaption><b class="x-gal-t">${SQ[0].t}</b><span class="x-gal-d">${SQ[0].d}</span></figcaption></figure>
        <div class="x-fl-bar"><p class="x-fl-where"><button type="button" class="x-fl-play" aria-pressed="false"><svg class="pa" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg><svg class="pl" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg><span>Pause</span></button><span class="x-fl-sub">Screen 1 of 2</span><a class="x-gal-o" href="img/sc-${SQ[0].n}.jpg" target="_blank" rel="noopener">Open full size<span class="vh"> (new tab)</span></a></p>
          <div class="x-pf-foot"><p class="x-pf-n" aria-live="polite">Stage <b>01</b> of ${pad(HS.length)}</p><button type="button" class="x-pf-ar x-pf-prev" aria-label="Previous screen" disabled>${arw("M19 12H6m5-5-5 5 5 5")}</button><button type="button" class="x-pf-ar x-pf-next" aria-label="Next screen">${arw("M5 12h13m-5-5 5 5-5 5")}</button></div></div>
        <p class="vh x-fl-live" aria-live="polite"></p></div>`;
  /* 05 experience: the step heading follows the prototype */
  const s5 = `<section class="x-s" id="experience"><div class="wrap">
      ${H("05", "The final experience", "Experience", "The redesigned enrolment flow, from sign-in to review.")}
      ${ix("experience", ["The whole flow, in motion", "Every screen, as designed"])}
      ${bl("experience", 0, "The whole flow, in motion", "Shipped")}
      <div class="x-step x-step-film" data-r><div><h3>The whole flow, in motion</h3><p class="x-step-d">Sign-in to review, as designed. Its premiums (₹10,000 rows, a ₹14,045 total) are placeholders from the design file.</p></div></div>
      <div class="x-panel" data-r>${win(`<div class="ed-fr"><div class="film-box"><iframe src="img/portal-film.html" title="Pre-Enrolment Portal film: sign-in to review" loading="lazy"></iframe></div></div>`)}</div>
      ${bl("experience", 1, "Every screen, as designed", "Design file")}
      <div class="x-step x-step-film" data-r><div><h3>Every screen, as designed</h3><p class="x-step-d">The happy path through the design file, stage by stage: from sign-in to a completed enrolment. Pause it, pick a stage or use the arrows. Premiums are placeholders from the design file.</p></div></div>
      ${flow}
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
  /* chapters: the one place a case study names its sections. `nav` labels the top bar, `n` and `rail` label the side
     rail (the overview has no rail); the rail's A/B/C parts come from each section's part labels (.x-bl). */
  const CASE = { chapters: [
    { id: "overview", nav: "Overview", n: "01", rail: null },
    { id: "why", nav: "Problem", n: "02", rail: "The why" },
    { id: "how", nav: "Approach", n: "03", rail: "The how" },
    { id: "design", nav: "Redesign", n: "04", rail: "The design" },
    { id: "experience", nav: "Experience", n: "05", rail: "The final experience" },
    { id: "numbers", nav: "Evidence", n: "06", rail: "The numbers" },
    { id: "learned", nav: "Evidence", n: "07", rail: "What I learnt" }
  ] };
  /* consecutive chapters that share a `nav` label are one top-bar item (Evidence = numbers + learnings) */
  const NAV = CASE.chapters.reduce((g, c) => { const last = g[g.length - 1]; if (last && last[0] === c.nav) last[1].push(c.id); else g.push([c.nav, [c.id]]); return g; }, []);
  $("#links").innerHTML = NAV.map(g => `<li><a href="#${g[1][0]}">${g[0]}</a></li>`).join("");

  /* side rail: section number, name and its A/B/C parts; content moves to the right-hand column */
  const RN = Object.fromEntries(CASE.chapters.filter(c => c.rail).map(c => [c.id, [c.n, c.rail]]));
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
  $$(".ed-card").forEach(c => c.addEventListener("click", () => { const box = $("#scr"); if (!box) return; box.__go(+c.dataset.go); box.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); }));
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
  /* screens flow, drawn as a flow: screen cards joined by arrows. The camera glides card to card; the current card pans
     its screen top to bottom, then its arrow fills and the next card takes the centre. After Review the camera pulls back
     to the whole flow, complete, then starts again. Arrows, stages, cards, keys or a touch hand control to the reader. */
  (function () {
    const box = $("#scr"); if (!box) return;
    const fv = $(".x-fv", box), track = $(".x-fv-track", box), nodes = $$(".x-fv-n", box), links = $$(".x-fv-link", box), cards = nodes.map(n => $(".x-fv-card", n));
    const t = $(".x-gal-t", box), d = $(".x-gal-d", box), o = $(".x-gal-o", box), num = $(".x-pf-n b", box), sub = $(".x-fl-sub", box), play = $(".x-fl-play", box), live = $(".x-fl-live", box);
    const prev = $(".x-pf-prev", box), next = $(".x-pf-next", box), chs = $$(".x-fl-ch li", box), bs = chs.map(li => $("button", li)), fill = $(".x-fl-track i", box), rl = chs[0].parentElement;
    const done = $(".x-fl-done", box), N = SQ.length, S = HS.length, SOFTE = [.22, 1, .36, 1], PANE = [.45, 0, .25, 1];
    let cur = 0, auto = calm, seen = false, tok = 0, pa = null, wide = false;
    const wait = (ms, my) => new Promise((res, rej) => setTimeout(() => my === tok ? res() : rej("stop"), ms));
    const vp = i => $(".x-fv-vp", nodes[i]), pic = i => $("img", nodes[i]);
    const ty = el => { const m = getComputedStyle(el).transform; return m && m !== "none" ? new DOMMatrixReadOnly(m).m42 : 0; };
    const ready = im => im.complete && im.naturalHeight ? Promise.resolve() : new Promise(r => { im.loading = "eager"; im.addEventListener("load", r, { once: true }); im.addEventListener("error", r, { once: true }); });
    /* card width follows the panel; the camera centres the current card */
    const size = () => { const w = fv.clientWidth, fit = Math.max(280, (innerHeight - 230) * 1440 / 1024); fv.style.setProperty("--w", Math.round(Math.min(840, fit, w * (w < 600 ? .9 : .76))) + "px"); };
    const camX = i => fv.clientWidth / 2 - (nodes[i].offsetLeft + nodes[i].offsetWidth / 2);
    const cam = () => { const m = getComputedStyle(track).transform; if (!m || m === "none") return [0, 1]; const k = new DOMMatrixReadOnly(m); return [k.m41, k.a]; };
    const place = (i, anim) => { const x = camX(i); if (anim && calm) { const [x0, s0] = cam(); return M.animate(track, { x: [x0, x], scale: [s0, 1] }, { duration: 1, ease: SOFTE }); } track.style.transform = `translateX(${x}px)`; };
    /* stage names under each group of cards, at reading size (the track itself is scaled down) */
    const labels = (x, s) => { $(".x-fv-map", fv)?.remove(); const map = document.createElement("div"); map.className = "x-fv-map"; map.setAttribute("aria-hidden", "true");
      const h = track.offsetHeight, y = fv.clientHeight / 2 + (h * s) / 2 + 12;
      HS.forEach((g, st) => { const ns = nodes.filter((_, i) => SQ[i].st === st), a = ns[0].offsetLeft, b = ns[ns.length - 1].offsetLeft + ns[ns.length - 1].offsetWidth;
        const el = document.createElement("span"); el.style.cssText = `left:${x + a * s}px;width:${(b - a) * s}px;top:${y}px`; el.innerHTML = `<svg viewBox="0 0 16 16"><path d="M4 8.4 6.8 11 12 5.5"/></svg>${esc(g[0])}`; map.appendChild(el); });
      fv.appendChild(map); if (calm) M.animate($$("span", map), { opacity: [0, 1], y: [6, 0] }, { delay: M.stagger(.08, { startDelay: .9 }), duration: .5, ease: SOFTE }); };
    /* on phones the whole flow is too small to read side by side, so it settles into a list of stages, top to bottom */
    const narrow = () => matchMedia("(max-width: 720px)").matches;
    const grow = (fn) => { const h0 = fv.offsetHeight; fn(); const h1 = fv.offsetHeight; if (calm && h0 !== h1) M.animate(fv, { height: [h0 + "px", h1 + "px"] }, { duration: .8, ease: SOFTE }).then(() => { fv.style.height = ""; }); };
    const unlist = () => { if (!fv.classList.contains("vlist")) return; grow(() => { $(".x-fv-list", fv)?.remove(); fv.classList.remove("vlist"); }); };
    const vlist = () => { const ol = document.createElement("ol"); ol.className = "x-fv-list";
      ol.innerHTML = HS.map((g, st) => { const qs = SQ.filter(q => q.st === st); return `<li><button type="button" data-st="${st}" aria-label="Go to stage ${st + 1}: ${esc(g[0])}"><span class="th"><img src="img/sc-${qs[0].n}.jpg" alt="" loading="lazy"></span><span class="nm"><small>${pad(st + 1)}</small>${esc(g[0])}<em>${qs.length > 1 ? qs.length + " screens" : "One screen"}</em></span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 8.4 6.8 11 12 5.5"/></svg></button></li>`; }).join("");
      $$("button", ol).forEach(b => b.addEventListener("click", () => { take(); show(SQ.findIndex(q => q.st === +b.dataset.st), 1); }));
      wide = true; grow(() => { fv.classList.add("wide", "vlist"); fv.appendChild(ol); });
      if (calm) M.animate($$("li", ol), { opacity: [0, 1], y: [10, 0] }, { delay: M.stagger(.09, { startDelay: .25 }), duration: .55, ease: SOFTE }); };
    const overview = () => { if (narrow()) return vlist(); const pad = 28, s = (fv.clientWidth - pad * 2) / track.scrollWidth, x = pad; labels(x, s);
      wide = true; fv.classList.add("wide"); if (calm) { const [x0, s0] = cam(); M.animate(track, { x: [x0, x], scale: [s0, s] }, { duration: 1.3, ease: SOFTE }); } else track.style.transform = `translateX(${x}px) scale(${s})`; };
    const mark = (i, f = 0, complete = false) => { const q = SQ[i];
      chs.forEach((li, k) => { li.classList.toggle("on", k === q.st && !complete); li.classList.toggle("done", k < q.st || complete);
        if (k === q.st) bs[k].setAttribute("aria-current", "step"); else bs[k].removeAttribute("aria-current");
        $$(".x-fl-pips b", li).forEach((b, j) => b.classList.toggle("on", k < q.st || complete || (k === q.st && j <= q.k))); });
      fill.style.setProperty("--p", complete ? 1 : Math.min(1, (q.st + (q.st < S - 1 ? (q.k + f) / q.m : 0)) / (S - 1)));
      links.forEach((l, k) => l.classList.toggle("on", complete || k < i)); nodes.forEach((n, k) => n.classList.toggle("past", complete || k < i)); };
    /* hand a GPU pan to native scrolling so the reader picks up exactly where the motion was */
    const settle = () => { if (pa) { pa.stop(); pa = null; } };
    function halt() { tok++; if (pa) { pa.stop(); pa = null; } }
    async function run(step = false) { halt(); const my = tok; if (!(auto || step) || !seen || document.hidden || wide) return;
      try { const im = pic(cur), v = vp(cur); await ready(im); if (my !== tok) return; if (nodes[cur + 1]) ready(pic(cur + 1));
        if (v.scrollTop) { im.style.transform = `translateY(${-v.scrollTop}px)`; v.scrollTop = 0; }
        const from = -ty(im), max = Math.max(0, im.offsetHeight - v.clientHeight);
        await wait(from ? 500 : 1500, my);
        if (max - from > 4) { const dur = Math.min(8, 1.6 + (max - from) / 260); pa = M.animate(im, { y: [-from, -max] }, { duration: dur, ease: PANE }); await wait(dur * 1000 + 60, my); pa = null; }
        if (!auto) return;
        await wait(max ? 700 : 1500, my);
        if (cur === N - 1) { mark(cur, 0, true); await wait(500, my); overview(); await wait(900, my); done.classList.add("show"); live.textContent = "Enrolment complete: " + HS.map(g => g[0]).join(", ") + ".";
          if (calm) { M.animate($(".ck", done), { scale: [.6, 1], opacity: [0, 1] }, { duration: .7, ease: SOFTE }); M.animate($(".ck svg", done), { strokeDashoffset: [30, 0] }, { duration: .6, delay: .2, ease: SOFTE }); }
          await wait(5200, my); show(0, 1); return; }
        mark(cur, 1); links[cur].classList.add("on"); await wait(700, my); show(cur + 1, 1);
      } catch (e) {} }
    function show(i, dir = 0) { if (i < 0 || i >= N || (i === cur && !wide)) return; halt(); const was = cur, q = SQ[i]; cur = i;
      if (was !== i) { const im = pic(was), v = vp(was), y = ty(im) - v.scrollTop; v.scrollTop = 0; if (calm && y) M.animate(im, { y: [y, 0] }, { duration: .9, ease: SOFTE }); else im.style.transform = "none"; }
      done.classList.remove("show"); wide = false; unlist(); fv.classList.remove("wide"); $(".x-fv-map", fv)?.remove();
      nodes.forEach((n, k) => n.classList.toggle("on", k === i)); cards.forEach((c, k) => { c.tabIndex = k === i ? 0 : -1; });
      place(i, true); o.href = `img/sc-${q.n}.jpg`;
      num.textContent = pad(q.st + 1); sub.textContent = q.m > 1 ? `Screen ${q.k + 1} of ${q.m}` : "One screen"; prev.disabled = !i; next.disabled = i === N - 1;
      mark(i); if (rl.scrollWidth > rl.clientWidth) rl.scrollTo({ left: chs[q.st].offsetLeft - (rl.clientWidth - chs[q.st].offsetWidth) / 2, behavior: calm ? "smooth" : "auto" });
      if (calm) M.animate([t, d], { opacity: [1, 0], y: [0, -4] }, { duration: .2, ease: [.4, 0, .2, 1] }).then(() => { t.textContent = SQ[cur].t; d.textContent = SQ[cur].d; M.animate([t, d], { opacity: [0, 1], y: [6, 0] }, { delay: M.stagger(.06), duration: .5, ease: SOFTE }); });
      else { t.textContent = q.t; d.textContent = q.d; }
      run(!auto); }
    const sync = () => { box.classList.toggle("auto", auto); play.setAttribute("aria-pressed", String(!auto)); $("span", play).textContent = auto ? "Pause" : "Play"; play.setAttribute("aria-label", auto ? "Pause the flow" : "Play the flow"); if (auto) { if (wide) show(0, 1); else run(); } else { halt(); settle(); } };
    const take = () => { if (auto) { auto = false; sync(); } };
    play.addEventListener("click", () => { auto = !auto; sync(); });
    prev.addEventListener("click", () => { take(); show(cur - 1, -1); }); next.addEventListener("click", () => { take(); show(cur + 1, 1); });
    bs.forEach((b, st) => b.addEventListener("click", () => { take(); show(SQ.findIndex(q => q.st === st), 1); }));
    cards.forEach((c, i) => c.addEventListener("click", () => { if (i === cur && !wide) return; take(); show(i, Math.sign(i - cur)); }));
    box.addEventListener("keydown", e => { if (e.target === play) return; const s = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!s) return; e.preventDefault(); take(); show(cur + s, s); if (e.target.closest(".x-fv")) cards[cur].focus({ preventScroll: true }); });
    new IntersectionObserver(([e]) => { seen = e.isIntersecting && e.intersectionRatio >= .4; if (seen) run(); else halt(); }, { threshold: [0, .4] }).observe(box);
    document.addEventListener("visibilitychange", () => { if (document.hidden) halt(); else run(); });
    addEventListener("resize", () => { size(); if (wide && fv.classList.contains("vlist") !== narrow()) { $(".x-fv-map", fv)?.remove(); unlist(); overview(); } else if (wide && fv.classList.contains("vlist")) return; else if (wide) { const s = (fv.clientWidth - 56) / track.scrollWidth; track.style.transform = `translateX(28px) scale(${s})`; labels(28, s); } else track.style.transform = `translateX(${camX(cur)}px)`; });
    box.__go = st => { take(); const i = SQ.findIndex(q => q.st === st); if (i >= 0) show(i, 1); };
    size(); place(0, false); mark(0); sync();
  })();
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
    const gi = NAV.findIndex(g => g[1].includes(id)); if (gi !== lastG) { lastG = gi; links.forEach((a, k) => k === gi ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); if (NAV[gi]) $(".nav-cur").textContent = NAV[gi][0]; const cur = links[gi], ul = cur && cur.closest("ul"); if (ul && ul.scrollWidth > ul.clientWidth) ul.scrollTo({ left: cur.offsetLeft - 40, behavior: "smooth" }); }
    document.documentElement.classList.toggle("on-dark", id === "numbers");
    prog.style.transform = `scaleX(${Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))})`; };
  addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true }); onScroll();
  /* phones: the sections fold into a menu behind a hamburger */
  (function () {
    const nav = $(".nav"), tg = $(".nav-tg"), ul = $("#links"), mq = matchMedia("(max-width: 720px), (max-height: 500px)");
    const set = open => { nav.classList.toggle("open", open); tg.setAttribute("aria-expanded", String(open)); tg.setAttribute("aria-label", open ? "Close sections menu" : "Open sections menu"); };
    tg.addEventListener("click", () => { const open = !nav.classList.contains("open"); set(open); if (open) ($("a[aria-current]", ul) || $("a", ul)).focus({ preventScroll: true }); });
    /* capture phase: the section-jump handler stops the click before it would reach the list */
    document.addEventListener("click", e => { if (e.target.closest("#links a")) set(false); }, true);
    document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { set(false); tg.focus(); } });
    document.addEventListener("pointerdown", e => { if (nav.classList.contains("open") && !e.target.closest(".nav-bar")) set(false); });
    mq.addEventListener("change", () => set(false));
  })();
  /* sideways-scrolling rows (the nav, tab rows, the flow's stages) mark which edge still has more */
  $$("#links, .ed-tabs-l, .x-fl-ch").forEach(el => { const f = () => { const m = el.scrollWidth - el.clientWidth; el.classList.toggle("x-sx", m > 1); el.classList.toggle("l", m > 1 && el.scrollLeft > 2); el.classList.toggle("r", m > 1 && el.scrollLeft < m - 2); };
    el.addEventListener("scroll", f, { passive: true }); addEventListener("resize", f); new ResizeObserver(f).observe(el); f(); });

  /* themed cursor: a teal dot with a trailing ring. Position lives on the outer element, size on the inner one,
     so growing or pressing never moves it. Hidden over the film iframe (its own page owns the pointer there). */
  (function () {
    /* v74: the native cursor stays (no custom cursor); feedback lives on the controls themselves */
    if (true) return;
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

  /* hero summary: one reveal when it enters, reach first and then each client a beat later; numbers count up once */
  (function () {
    const sec = $(".x-hs"); if (!sec) return;
    const count = el => { const v = +el.dataset.hs, f = el.dataset.fmt || "", end = fmtMetric(v, f); if (!calm) { el.textContent = end; return; }
      const t0 = performance.now(), D = v > 1000 ? 1300 : 1000; const tick = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 4);
        el.textContent = k < 1 ? fmtMetric(v * e, f) : end; if (k < 1) requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
    if (calm) $$(".x-hs-v", sec).forEach(el => { el.textContent = fmtMetric(0, el.dataset.fmt || ""); });
    once(sec, () => { sec.classList.add("in"); $$(".x-hs-r", sec).forEach(r => setTimeout(() => $$(".x-hs-v", r).forEach(count), calm ? (+r.style.getPropertyValue("--i") || 0) * 160 + 120 : 0)); }, { threshold: .3 });
  })();

  $$(".x-waf, .x-dots, .x-mbar").forEach(w => once(w, () => w.classList.add("in"), { threshold: .4 }));

  /* the problem's three key phrases highlight one after another as the statement arrives */
  $$(".x-prob-p").forEach(p => once(p, () => p.classList.add("lit"), { threshold: .45 }));

  /* section breakdown: the index under each heading follows the part being read */
  $$(".x-ix").forEach(nav => { const links = $$("a", nav); const mark = id => links.forEach(a => a.classList.toggle("on", a.dataset.b === id));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) mark(e.target.id); }), { rootMargin: "-30% 0px -60% 0px" });
    links.forEach(a => { const t = document.getElementById(a.dataset.b); if (t) io.observe(t); }); mark(links[0].dataset.b); });

  /* side rail: the part being read lights up. v103: the current part is the last one whose label has passed 35% of the
     viewport (the old 30–40% band missed parts that a rail click lands above it), and a clicked part is marked at once. */
  $$(".x-rail").forEach(r => { const links = $$("a[data-b]", r); if (!links.length) return; const mark = id => links.forEach(a => { const on = a.dataset.b === id; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "location") : a.removeAttribute("aria-current"); });
    const parts = links.map(a => document.getElementById(a.dataset.b)); let held = 0, q = 0;
    const read = () => { q = 0; if (Date.now() < held) return; const line = innerHeight * .35; let cur = 0; parts.forEach((p, i) => { if (p && p.getBoundingClientRect().top <= line) cur = i; }); mark(links[cur].dataset.b); };
    links.forEach(a => a.addEventListener("click", () => { mark(a.dataset.b); held = Date.now() + 900; }));
    addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(read); }, { passive: true }); mark(links[0].dataset.b); read(); });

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

  /* ================= v85 · graphic direction: layered hero, requirement map, reach before the two datasets =================
     The hero's three real screens arrive back to front and then hold still; they shift a few pixels with the pointer
     and drift apart slightly as the hero scrolls away, so the layers read as depth rather than decoration. */
  (function () {
    /* hero layers: a screen opens its step in the flow; a tag lights the screen it describes */
    const stack = $(".gx-stack");
    if (stack) {
      const layers = $$(".gx-l", stack), tags = $$(".gx-t", stack);
      layers.forEach(l => l.addEventListener("click", () => { const box = $("#scr"); if (!box || !box.__go) return; box.__go(+l.dataset.go); box.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); }));
      tags.forEach(t => { const l = $("." + t.dataset.for, stack);
        t.addEventListener("pointerenter", () => l && l.classList.add("lit")); t.addEventListener("pointerleave", () => l && l.classList.remove("lit")); });
      layers.forEach(l => { const ts = tags.filter(t => t.dataset.for && l.classList.contains(t.dataset.for));
        l.addEventListener("pointerenter", () => ts.forEach(t => t.classList.add("lit"))); l.addEventListener("pointerleave", () => ts.forEach(t => t.classList.remove("lit"))); });
      if (calm) {
        /* entrance: back screens, then the front one, then the tags */
        stack.classList.add("gx-pre"); requestAnimationFrame(() => requestAnimationFrame(() => { stack.classList.remove("gx-pre"); stack.classList.add("gx-in"); }));
        /* depth: a few pixels with the pointer (fine pointers only), a slight spread with the scroll */
        const hero = $(".x-hero"); let px = 0, py = 0, q = 0;
        const set = () => { q = 0; const s = Math.min(1, Math.max(0, scrollY / (hero.offsetHeight || 1)));
          stack.style.setProperty("--px", px.toFixed(3)); stack.style.setProperty("--py", py.toFixed(3)); stack.style.setProperty("--sy", s.toFixed(3)); };
        if (matchMedia("(pointer: fine)").matches) hero.addEventListener("pointermove", e => { const r = hero.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5; if (!q) q = requestAnimationFrame(set); });
        hero.addEventListener("pointerleave", () => { px = 0; py = 0; if (!q) q = requestAnimationFrame(set); });
        addEventListener("scroll", () => { if (scrollY < innerHeight * 1.5 && !q) q = requestAnimationFrame(set); }, { passive: true });
      }
    }

    /* the requirements as a relationship map, built only from the five PRD requirements listed under it */
    const req = $("#how .x-req");
    if (req) {
      req.insertAdjacentHTML("beforebegin", `<figure class="el-d" aria-label="How the requirements connect: a base policy offers covered relations up to self plus 3, 5 or 7; a top-up covers the same members; flex is tied to choosing a top-up; each changes the premium, whose total stays visible; then the choices are reviewed and confirmed.">
        <div class="el-row">
          <div class="el-n" data-q="0"><small>Base policy</small><b>Covered relations only</b><span>up to self plus 3, 5 or 7</span></div>
          <div class="el-e"><i></i><em>same members</em></div>
          <div class="el-n" data-q="1"><small>Top-up</small><b>Covers the base policy’s members</b><span>can’t be added or removed there</span></div>
          <div class="el-e"><i></i><em>unlocks</em></div>
          <div class="el-n" data-q="2"><small>Flex</small><b>Tied to choosing a top-up</b><span>integrated flex</span></div>
        </div>
        <div class="el-drops" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="el-n el-p" data-q="3"><small>Premium · every step</small><b>A top-up, policy or flex changes it; the total stays visible</b></div>
        <div class="el-v" aria-hidden="true"><i></i></div>
        <div class="el-n el-r" data-q="4"><small>Review and submit</small><b>Reviewed before final submission, then confirmed</b></div>
        <figcaption>The five requirements below, as one system</figcaption></figure>`);
      const d = req.previousElementSibling, nodes = $$(".el-n", d), rows = $$(":scope > li", req);
      const hot = i => { nodes.forEach(n => n.classList.toggle("hot", +n.dataset.q === i)); rows.forEach((r, k) => r.classList.toggle("hot", k === i)); d.classList.toggle("focus", i !== null); };
      [...nodes, ...rows].forEach(el => { const i = el.dataset.q != null ? +el.dataset.q : rows.indexOf(el);
        el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hot(i); }); el.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") hot(null); }); });
      if (calm) once(d, () => d.classList.add("in"), { rootMargin: "0px 0px -15% 0px" }); else d.classList.add("in");
    }

    /* the numbers: the reach first, in its own line, then the two client datasets */
    const ng = $("#numbers .x-num-g");
    if (ng) ng.insertAdjacentHTML("beforebegin", `<div class="gx-reach"><p class="gx-72">72</p><div><p class="x-eye">Overall product reach</p><p class="gx-rs">client companies on the portal. The metrics below are from two individual client implementations, each read on its own.</p></div></div>`);
  })();
  /* ================= v74 · motion and interaction only (layout and look unchanged) =================
     After Rauno: headlines rise out of a mask, section numbers roll up, screenshots open from a clipped frame,
     the dark bands open from an inset, controls give immediate feedback,
     tab changes arrive in reading order. After Genie: the problem and the closing line ink word by word as
     they cross the viewport. Motion only when the reader allows it (calm); otherwise everything is simply there. */
  (function () {
    const E = MT.ease;
    const enter = (el, fn, m = "-10%") => once(el, fn, { rootMargin: `0px 0px ${m} 0px` });
    const words = (el, cls, inner) => {
      const walk = node => [...node.childNodes].forEach(c => {
        if (c.nodeType === 3) {
          const f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(t => { if (!t) return; if (/^\s+$/.test(t)) { f.appendChild(document.createTextNode(t)); return; }
            const w = document.createElement("span"); w.className = cls; if (inner) { const i = document.createElement("span"); i.textContent = t; w.appendChild(i); } else w.textContent = t; f.appendChild(w); });
          c.replaceWith(f);
        } else if (c.nodeType === 1 && !c.classList.contains(cls)) walk(c);
      });
      walk(el);
    };
    if (!calm) return;

    /* 1. headlines rise line by line out of a mask; lines are measured once fonts settle */
    const TYPE = $$(".x-h2, .x-hmw2 > p:last-child");
    const lines = el => { let top = null, l = -1; $$(".v-w", el).forEach(w => { const t = w.getBoundingClientRect().top; if (top === null || Math.abs(t - top) > 6) { top = t; l++; } w.style.setProperty("--l", l); }); };
    TYPE.forEach(el => { el.removeAttribute("data-r"); words(el, "v-w", true); el.classList.add("v-split"); enter(el, () => el.classList.add("v-go")); });
    const measure = () => TYPE.forEach(lines);
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(measure);
    let rt = 0; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(measure, 200); });

    /* 2. section numbers roll up into place as their section arrives */
    $$(".x-rail .x-rn").forEach(n => { n.innerHTML = `<span class="v-roll"><span>${n.textContent}</span></span>`; enter(n, () => n.classList.add("v-go")); });

    /* 3. ink: the problem statement and the closing line darken word by word as they cross the viewport (never pinned) */
    const INK = $$(".x-pbig, .x-reflect, .x-lead-h");
    INK.forEach(el => { words(el, "v-iw", false); el.classList.add("v-inking"); });
    const ink = () => INK.forEach(el => { const r = el.getBoundingClientRect(), ws = el.__w || (el.__w = $$(".v-iw", el));
      const end = scrollY >= document.scrollingElement.scrollHeight - innerHeight - 4 || r.bottom < innerHeight * .62;
      const p = end ? 1 : Math.min(1, Math.max(0, (innerHeight * .88 - r.top) / (r.height + innerHeight * .3))), n = Math.ceil(p * ws.length * 1.08);
      if (n === el.__n) return; el.__n = n; ws.forEach((w, i) => w.classList.toggle("on", i < n)); });
    let iq = 0; addEventListener("scroll", () => { if (!iq) iq = requestAnimationFrame(() => { iq = 0; ink(); }); }, { passive: true }); addEventListener("resize", ink); ink();

    /* 4. screenshots open from a clipped frame; the clip comes off afterwards so shadows and zoom behave as before */
    $$(".mk-plate").forEach(p => {
      if (p.closest("#scr, .x-hero, .x-fv") || p.querySelector("iframe")) return;
      p.classList.add("v-clip");
      p.addEventListener("transitionend", e => { if (e.propertyName === "clip-path") p.classList.add("v-done"); });
      enter(p, () => { p.classList.add("v-in"); setTimeout(() => p.classList.add("v-done"), 1400); }, "-8%");
    });

    /* 5. the "how" band opens from an inset as it arrives, the way the numbers band already does */
    const how = $("#how");
    if (how && M.scroll) M.scroll(p => { const k = Math.min(1, Math.max(0, p)), e = 1 - Math.pow(1 - k, 3), side = (1 - e) * Math.min(48, innerWidth * .04), r = (1 - e) * 28;
      how.style.clipPath = `inset(0 ${side}px 0 ${side}px round ${r}px ${r}px 0 0)`; }, { target: how, offset: ["start end", "start 30%"] });

    /* 6. press feedback: a small, immediate squeeze that settles back; it animates the individual `scale`
       property, so it composes with whatever transform a control already uses */
    if (Element.prototype.animate) $$(".x-pf-ar, .x-pf-s, .x-fl-play, .x-zbtn, .nav-tg, .ed-tabs-l [role=tab], .x-fl-ch button, .x-rn-s, .x-fp-x, .x-cmp-c, .ed-pins li, .x-gal-o, .x-rix a").forEach(b => {
      let a = null;
      const down = () => { a && a.cancel(); a = b.animate({ scale: ["1", ".96"] }, { duration: 110, easing: "cubic-bezier(.2, 0, 0, 1)", fill: "forwards" }); };
      const up = () => { if (!a) return; a.cancel(); a = null; b.animate({ scale: [".96", "1"] }, { duration: 320, easing: "cubic-bezier(.16, 1, .3, 1)" }); };
      b.addEventListener("pointerdown", down); ["pointerup", "pointerleave", "pointercancel"].forEach(ev => b.addEventListener(ev, up));
      b.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { down(); setTimeout(up, 110); } });
    });

    /* 7. finding → decision: when a tab changes, its parts arrive in reading order (evidence, then what it led to) */
    $$("#finds, #decs").forEach(box => { let seen = false; box.addEventListener("tab", e => { if (!seen) { seen = true; return; }
      const p = document.getElementById(e.detail); if (!p) return;
      M.animate($$(".ed-find > *, .x-fd > div, .ed-dec2 > *", p), { opacity: [0, 1], y: [8, 0] }, { delay: M.stagger(.06, { startDelay: .05 }), duration: .45, ease: E }); }); });

    /* 8. hero stats: the dividers between overall reach and each client draw in as the figures count */
    const hs = $(".x-hs"); if (hs) { hs.classList.add("v-hs"); once(hs, () => hs.classList.add("v-on"), { threshold: .3 }); }
  })();
  /* ================= v100 · motion (after Rauno Freiberg) =================
     One grammar, three verbs: text rises (y + opacity), evidence opens (clip), state changes travel in the direction
     the reader moved. 200–600 ms, one ease. Only what starts below the fold is staged, everything plays once, and
     without motion (or JS) every element is simply in place. */
  (function () {
    if (!calm) return;
    const once1 = (el, fn, m = "-10%") => once(el, fn, { rootMargin: `0px 0px ${m} 0px` });
    const below = el => el.getBoundingClientRect().top > innerHeight * .92;
    const stage = (el, cls, d) => { el.classList.add(cls); el.style.setProperty("--md", d || 0); };
    const next2 = fn => requestAnimationFrame(() => requestAnimationFrame(fn));

    /* 1. hero: the title rises line by line out of its mask, then the kicker and lead, then the facts */
    const h1 = $(".x-h1");
    if (h1) { $$(".ln", h1).forEach((l, i) => l.style.setProperty("--l", i)); h1.classList.add("m-h1"); next2(() => h1.classList.add("m-go")); }
    [".x-hero .x-eye-l", ".x-lead-h", ".x-lead-s"].forEach((s, i) => { const el = $(s); if (el) stage(el, "m-up", 3 + i); });
    $$(".x-meta > div").forEach((el, i) => stage(el, "m-up", 6 + i * .6));
    next2(() => $$(".x-hero .m-up").forEach(el => el.classList.add("m-in")));

    /* 2. sections: the heading rises (the existing line split), its hairline draws, then the sub-line and the parts
       list; then each block in reading order. Text rises; evidence opens from a clip; card lists step in 60 ms apart. */
    $$(".x-s").forEach(sec => {
      const head = $(".x-head", sec), rail = $(".x-rail", sec);
      if (head && below(head)) { const sub = $(".x-sub", head); if (sub) { stage(sub, "m-up", 4); once1(head, () => sub.classList.add("m-in")); } }
      if (rail && below(rail)) { $$(".x-rname, .x-rix li", rail).forEach((el, i) => stage(el, "m-up", 2 + i)); once1(rail, () => $$(".m-up", rail).forEach(e => e.classList.add("m-in"))); }
    });
    const TEXT = ".x-bl, .x-step, .x-note, .x-appr, .x-prob-p > .x-eye, .x-hmw2, .x-read, .x-reflect";
    const EVID = ".x-why, .x-panel, .el-d, .x-pf, .x-rf, .gx-reach, .x-flow";
    const LIST = [".x-p3 > li", ".x-req > li", ".x-ls > li", ".x-num-g > .x-co3"];
    $$(EVID).forEach(el => { if (below(el) && !el.parentElement.closest(".m-clip")) { stage(el, "m-clip"); once1(el, () => el.classList.add("m-in"), "-6%"); } });
    $$(TEXT).forEach(el => { if (below(el) && !el.parentElement.closest(".m-up, .m-clip")) { stage(el, "m-up"); once1(el, () => el.classList.add("m-in")); } });
    LIST.forEach(sel => { const items = $$(sel); if (!items.length || !below(items[0])) return;
      items.forEach((el, i) => stage(el, "m-up", i % 4));
      once1(items[0].parentElement, () => items.forEach(el => el.classList.add("m-in"))); });

    /* 3. the original portal: each numbered pin lands as it scrolls into view, with the area it marks */
    const annot = $(".x-why .ed-annot");
    if (annot) { annot.classList.add("m-pins"); $$(".pin", annot).forEach(p => once(p, () => p.classList.add("pin-in"), { rootMargin: "0px 0px -15% 0px" })); }

    /* 6. before / after: when a comparison first arrives, or its decision is picked, the handle travels from the
       original toward the middle, so the change is shown being made. Any touch, drag or key stops it at once. */
    const sweep = scope => {
      const box = scope && $(".x-cmp", scope); if (!box || box.__sw) return; const input = $("input", box); if (!input) return;
      let raf = 0, t0 = 0; box.__sw = 1;
      const evs = ["pointerdown", "keydown", "input"];
      const stop = () => { cancelAnimationFrame(raf); box.__sw = 0; box.classList.remove("m-sweep"); evs.forEach(ev => box.removeEventListener(ev, stop, true)); };
      evs.forEach(ev => box.addEventListener(ev, stop, true));
      const from = 88, to = 50, D = 600, ease = t => 1 - Math.pow(1 - t, 4);
      box.classList.add("m-sweep");
      const tick = t => { if (!t0) t0 = t; const k = Math.min(1, (t - t0) / D), v = from + (to - from) * ease(k);
        box.style.setProperty("--pos", v + "%"); input.value = Math.round(v); input.setAttribute("aria-valuetext", Math.round(100 - v) + "% redesign showing");
        if (k < 1) raf = requestAnimationFrame(tick); else stop(); };
      raf = requestAnimationFrame(tick);
    };

    /* 4. finding → decision: on a tab change the evidence wipes in from the side the reader moved toward, the reasoning
       follows (existing), and what it led to is underlined. Both states stay legible; nothing is hidden past 520 ms. */
    $$("#finds, #decs").forEach(box => {
      const tabs = $$("[role=tab]", box); let prev = Math.max(0, tabs.findIndex(t => t.getAttribute("aria-selected") === "true"));
      box.addEventListener("tab", e => { const p = document.getElementById(e.detail); if (!p) return;
        let now = tabs.findIndex(t => t.getAttribute("aria-controls") === e.detail); if (now < 0) now = tabs.findIndex(t => t.getAttribute("aria-selected") === "true");
        const dir = now < prev ? -1 : 1; if (now === prev) return; prev = now;
        const shot = $(".ed-find > div:first-child, .x-cmp-st", p);
        if (shot && Element.prototype.animate) shot.animate({ clipPath: [dir > 0 ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)", "inset(0 0 0 0)"] }, { duration: 520, easing: "cubic-bezier(.16, 1, .3, 1)" });
        const led = $(".x-fd > div:last-child dd, .ed-dec2-g dl > div:nth-child(2) dd", p);
        if (led) { led.classList.remove("m-mark"); void led.offsetWidth; led.classList.add("m-mark"); }
        sweep(p);
      });
    });
    const firstCmp = $("#decs .x-cmp");
    if (firstCmp) once(firstCmp, () => sweep(firstCmp.parentElement), { threshold: .45 });

    /* 5. steppers (design process, rule rows): the box eases to the new step's height while the content travels in
       the direction of travel; markers, line and count change with it (their logic is untouched) */
    $$("#pf, .x-rf").forEach(box => {
      const st = $(".x-pf-stage, .x-rf-stage", box); if (!st || !Element.prototype.animate) return;
      let h = st.offsetHeight;
      new MutationObserver(() => { const nh = st.offsetHeight; if (nh === h) return; st.animate({ height: [h + "px", nh + "px"] }, { duration: 420, easing: "cubic-bezier(.16, 1, .3, 1)" }); h = nh; })
        .observe(st, { subtree: true, attributes: true, attributeFilter: ["class"] });
      addEventListener("resize", () => { h = st.offsetHeight; });
    });

    /* 7. hero stats: the figures count (existing, 72 first, then each client); each label follows its figure */
    const hs = $(".x-hs"); if (hs) hs.classList.add("m-hs");

    /* 8. press feedback reaches the controls the earlier pass missed */
    if (Element.prototype.animate) $$(".x-p3 a, .x-gal-o, .links a, .x-cmp-c, .x-fl-play, .back-home").forEach(b => {
      b.addEventListener("pointerdown", () => b.animate({ scale: ["1", ".97", "1"] }, { duration: 260, easing: "cubic-bezier(.2, 0, 0, 1)" })); });

    /* a jump (nav link, fast flick) can pass a block before its observer fires: anything at or above the fold is shown */
    document.addEventListener("transitionend", e => { if (e.propertyName === "clip-path" && e.target.classList.contains("m-clip")) e.target.classList.add("m-done"); });
    let q = 0;
    const show = () => { q = 0; $$(".m-up:not(.m-in), .m-clip:not(.m-in)").forEach(el => { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("m-in"); }); };
    addEventListener("scroll", () => { if (!q) q = requestAnimationFrame(show); }, { passive: true });
  })();
  /* ================= v101 · Prism sign-off: a faint outlined wordmark under the last chapter (decorative) ================= */
  (function () {
    const foot = $(".ed-foot"); if (!foot) return;
    const m = document.createElement("p"); m.className = "p-mark"; m.setAttribute("aria-hidden", "true"); m.textContent = "Pre-Enrolment";
    foot.after(m);
  })();
  /* ================= v102 (as kept in v103) · the sign-off wordmark and the film's room =================
     v103 retires v102's dash fields, the scroll-scaled hero stage and the lifted letters (no perpetual or
     decorative motion). What stays: the wordmark is fitted to its column, and the film sits on the page's stage tone. */
  (function () {
    const mark = $(".p-mark");
    if (mark) {
      const fit = () => { mark.style.removeProperty("--g-fs"); const w = mark.clientWidth, sw = mark.scrollWidth, fs = parseFloat(getComputedStyle(mark).fontSize);
        if (w && sw) mark.style.setProperty("--g-fs", Math.min(240, fs * w / sw * .995).toFixed(1) + "px"); };
      fit(); (document.fonts ? document.fonts.ready : Promise.resolve()).then(fit);
      if ("ResizeObserver" in window) { let q = 0; new ResizeObserver(() => { cancelAnimationFrame(q); q = requestAnimationFrame(fit); }).observe(mark.parentElement); }
    }

    /* the flow film is its own page with a cream room; on this page it sits on the stage tone */
    const film = $('iframe[src*="portal-film"]');
    if (film) { const tone = getComputedStyle(document.documentElement).getPropertyValue("--cs-stage").trim() || "#F2F1EC";
      const tint = () => { try { const d = film.contentDocument; if (d && d.documentElement) { d.documentElement.style.setProperty("--cream", tone); d.body && (d.body.style.background = tone); } } catch (e) {} };
      film.addEventListener("load", tint); tint(); }
  })();
  /* ================= v103 · the rail's part marker slides to the part being read =================
     _tail.js already marks the current part with .on; this only adds one marker that travels between them.
     It follows layout changes, and with reduced motion the move is instant (no transition in the CSS path). */
  (function () {
    $$(".x-rix").forEach(list => {
      const ind = document.createElement("i"); ind.className = "cs-ind"; ind.setAttribute("aria-hidden", "true");
      list.append(ind); list.classList.add("has-ind");
      if (!calm) ind.style.transition = "none";
      const place = () => { const a = $("a.on", list); if (!a) { ind.style.height = "0px"; return; }
        const r = a.getBoundingClientRect(), b = list.getBoundingClientRect();
        ind.style.translate = `0 ${(r.top - b.top + 6).toFixed(1)}px`; ind.style.height = Math.max(0, r.height - 12).toFixed(1) + "px"; };
      new MutationObserver(place).observe(list, { subtree: true, attributes: true, attributeFilter: ["class"] });
      if ("ResizeObserver" in window) new ResizeObserver(place).observe(list);
      place();
    });
  })();
  /* ================= v104 · nothing new in script: the layered hero, its entrance, pointer depth and the pill
     links all come from _gx.js; the pills' slow bob is CSS and stops under reduced motion. ================= */

  /* ================= v106 · DESIGN.md: the 2px progress line on the chapter bar, and one page ground that blends
     from chapter to chapter (bone → white → pale) instead of hard-cut section backgrounds. ================= */
  (() => {
    const bar = document.querySelector(".nav-bar"), root = document.documentElement;
    const GROUND = { overview: "#FAF8F3", why: "#F3F7EF", how: "#FFFFFF", design: "#FAF8F3", experience: "#FFFFFF", numbers: "#F3F7EF", learned: "#FFFFFF" };
    const secs = [...document.querySelectorAll("main > section")];
    let raf = 0;
    const tick = () => {
      raf = 0;
      const max = document.scrollingElement.scrollHeight - innerHeight;
      if (bar) bar.style.setProperty("--prog", max > 0 ? Math.min(1, Math.max(0, scrollY / max)).toFixed(4) : "0");
      const mid = innerHeight * .5;
      let cur = secs[0];
      for (const s of secs) if (s.getBoundingClientRect().top <= mid) cur = s;
      const key = cur && (cur.id || (cur.classList.contains("x-hs") ? "stats" : ""));
      const g = GROUND[key] || (key === "stats" ? "#FFFFFF" : "#FAF8F3");
      if (root.style.getPropertyValue("--ground") !== g) root.style.setProperty("--ground", g);
    };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    addEventListener("resize", tick);
    tick();
  })();

  /* ================= v107 · the Utilisation case study's page furniture (utilisation-case-study.vercel.app):
     a fixed "Contents" rail on wide screens, "02 / The why" chapter markers, two-tone headlines and
     02.1-style part numbers. Copy is unchanged: words are only re-coloured, never edited. ================= */
  (() => {
    const root = document.documentElement;
    const secs = [...document.querySelectorAll("main > section.x-s")];
    if (!secs.length) return;

    /* the clause of each chapter headline that turns accent (first word of the second clause) */
    const EM = { why: ["decided", "because"], how: ["and"], design: ["to"], numbers: ["completed"], learned: ["about"] };
    const SIDE = new Set(["design", "experience", "numbers", "learned"]);

    const chapters = [{ id: "overview", n: "01", name: "Overview", subs: [] }];
    for (const s of secs) {
      const n = (s.querySelector(".x-rail .x-rn")?.textContent || "").trim();
      const name = (s.querySelector(".x-rail .x-rname")?.textContent || "").trim();
      const bls = [...s.querySelectorAll(".x-bl")];
      chapters.push({ id: s.id, n, name, subs: bls.map(b => ({ id: b.id, name: [...b.childNodes].filter(x => x.nodeType === 3).map(x => x.textContent).join("").trim() })) });

      /* chapter marker above the headline */
      const head = s.querySelector(".x-head");
      if (head && !head.querySelector(".v7-mk")) {
        const mk = document.createElement("p");
        mk.className = "v7-mk";
        mk.innerHTML = `<span>${n}</span>${name}`;
        head.prepend(mk);
        if (SIDE.has(s.id)) head.classList.add("v7-side");
      }
      /* part numbers: A → 02.1 */
      bls.forEach((b, i) => { const sp = b.querySelector(":scope > span"); if (sp) { sp.textContent = `${n}.${i + 1}`; } });

      /* two-tone headlines */
      const starts = EM[s.id] || [];
      s.querySelectorAll("h2").forEach(h => {
        const words = [...h.querySelectorAll(".v-w")];
        if (words.length) {
          const k = words.findIndex(w => starts.includes(w.textContent.trim()));
          if (k > 0) words.slice(k).forEach(w => w.classList.add("v7-em"));
          return;
        }
        /* plain-text headline: wrap the clause */
        const tw = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
        let t;
        while ((t = tw.nextNode())) {
          for (const st of starts) {
            const i = t.textContent.search(new RegExp("\\b" + st + "\\b"));
            if (i > 0) {
              const tail = t.splitText(i), em = document.createElement("span");
              em.className = "v7-em"; tail.parentNode.insertBefore(em, tail); em.appendChild(tail);
              return;
            }
          }
        }
      });
    }

    /* the fixed contents rail */
    const rail = document.createElement("nav");
    rail.className = "v7-rail";
    rail.setAttribute("aria-label", "Contents");
    rail.innerHTML = `<p class="v7-rh"><span>Contents</span><span class="v7-rc">01 / ${chapters[chapters.length - 1].n}</span></p>
      <div class="v7-rt" aria-hidden="true"><i></i></div>
      <ol class="v7-rl">${chapters.map(c => `<li data-c="${c.id}"><a href="#${c.id}"><small>${c.n}</small>${c.name}</a>${c.subs.length ? `<ol>${c.subs.map(x => `<li><a href="#${x.id}" data-s="${x.id}">${x.name}</a></li>`).join("")}</ol>` : ""}</li>`).join("")}</ol>
      <a class="v7-top" href="#page">Back to top <span aria-hidden="true">↑</span></a>`;
    document.body.appendChild(rail);
    rail.addEventListener("click", e => {
      const a = e.target.closest("a"); if (!a) return;
      const t = a.getAttribute("href") === "#page" ? document.body : document.querySelector(a.getAttribute("href"));
      if (!t) return;
      e.preventDefault();
      const y = a.getAttribute("href") === "#page" ? 0 : t.getBoundingClientRect().top + scrollY - 72;
      window.scrollTo({ top: y, behavior: root.hasAttribute("data-static") ? "auto" : "smooth" });
    });

    const items = [...rail.querySelectorAll(".v7-rl > li")], count = rail.querySelector(".v7-rc"), fill = rail.querySelector(".v7-rt i");
    const subs = [...rail.querySelectorAll("[data-s]")];
    const allBl = subs.map(a => document.getElementById(a.dataset.s));
    const why = document.getElementById("why");
    let raf = 0;
    const place = () => {
      const r = document.querySelector(".x-s .x-rail")?.getBoundingClientRect();
      if (r && r.width) { rail.style.left = r.left + "px"; rail.style.width = Math.max(180, r.width) + "px"; }
    };
    const tick = () => {
      raf = 0;
      const mid = innerHeight * .4;
      rail.classList.toggle("on", !!why && why.getBoundingClientRect().top < innerHeight * .55);
      let ci = 0;
      chapters.forEach((c, i) => { const el = document.getElementById(c.id); if (el && el.getBoundingClientRect().top <= mid) ci = i; });
      items.forEach((li, i) => { li.classList.toggle("on", i === ci); li.firstElementChild.toggleAttribute("aria-current", i === ci); });
      count.textContent = `${chapters[ci].n} / ${chapters[chapters.length - 1].n}`;
      fill.style.transform = `scaleX(${((ci + 1) / chapters.length).toFixed(3)})`;
      let si = -1;
      allBl.forEach((b, i) => { if (b && b.getBoundingClientRect().top <= mid) si = i; });
      subs.forEach((a, i) => a.classList.toggle("on", i === si && a.closest(".v7-rl > li").classList.contains("on")));
    };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(tick); }, { passive: true });
    addEventListener("resize", () => { place(); tick(); });
    place(); tick();
    setTimeout(() => { place(); tick(); }, 600);
  })();
  function smooth() {
    const start = () => { if (reduce || !window.Lenis || !matchMedia("(pointer: fine)").matches || window.__lenis) return; const l = window.__lenis = new window.Lenis({ lerp: .1 });
      const raf = t => { l.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf);
      document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute("href"); if (id.length < 2) return; const tg = document.querySelector(id); if (!tg) return; e.preventDefault(); l.scrollTo(tg, { offset: -80, duration: 1.2 }); history.replaceState(null, "", id); }); };
    if (window.Lenis) start(); else addEventListener("load", start);
  }
  smooth();
})();
