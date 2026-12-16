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
  const CHIPS = ["₹5L cover", "+₹3L top-up", "₹8L total", "Parents", "Spouse", "Child", "Floater", "Non-floater", "Premium", "Eligibility", "Policy dates", "Company rules"];
  function CO() { return [
    { n: "Company A", c: "#0E5A8A", login: "Email + OTP", rules: { Parents: 1, "Top-up": 1, Flex: 1 } },
    { n: "Company B", c: "#7A2E8E", login: "Username + password", rules: { Parents: 1, "Top-up": 0, Flex: 1 } },
    { n: "Company C", c: "#1D7A55", login: "Single sign-on", rules: { Parents: 0, "Top-up": 1, Flex: 0 } }]; }

  /* hero */
  const hero = `<section class="e-hero" id="overview"><div class="wrap">
      <div class="e-hero-grid"><div class="e-hero-in">
        <p class="e-eyebrow" data-h="meta"><i></i>Case study · Employee health insurance</p>
        <h1 class="e-display" aria-label="Pre-Enrolment Portal"><span class="ln" aria-hidden="true"><span data-h="line">Pre-Enrolment</span></span><span class="ln" aria-hidden="true"><span data-h="line">Portal</span></span></h1>
        <p class="e-lede" data-h="copy">Choosing health insurance shouldn't feel like reading a policy document.</p>
        <p class="e-sup" data-h="copy">I redesigned the employee enrolment experience, from choosing cover to adding family members and understanding what each choice actually means.</p></div>
        <figure class="e-hero-shot" data-h="shot"><div class="e-parallax">${frame(img("img/real-base.png", "The Base Policy step of the redesigned portal: cover, top-up and the total, side by side."))}</div></figure></div>
      <dl class="e-hero-meta" data-h="copy"><div><dt>Work</dt><dd>Product Design · UX · UI</dd></div><div><dt>For</dt><dd>Bajaj Finserv Health</dd></div><div><dt>Year</dt><dd>2026</dd></div><div><dt>Team</dt><dd>2 PMs + engineering</dd></div></dl>
    </div></section>`;

  /* metrics, set as editorial numbers */
  const NUMS = [["33", "k", "33K+", "employees submitted enrolment", "at Schneider Electric, FIS, Zepto and Everest"], ["1.64", "lakh", "1.64L+", "people across employee and family records", "same four companies"], ["74", "plus", "74+", "companies, each with its own rules", "on the portal"], ["82.9", "pct", "82.9%", "Zepto completion", "5,179 of 6,247 employees · Zepto only"]];
  const scale = `<section class="e-scale" id="scale" aria-label="Scale"><div class="wrap">
      <div class="e-stats">${NUMS.map((n, i) => `<div data-r><b data-count="${n[0]}" data-fmt="${n[1]}">${n[2]}</b><span>${n[3]}</span><small>${n[4]}</small></div>`).join("")}</div>
      <p class="e-note-l" data-r>From the four companies' enrolment reports, 30 Sep 2026. These show scale, not improvement; there's no before-and-after baseline.</p>
    </div></section>`;

  /* 01 what is this: one statement, then the journey as one line */
  const what = `<section class="e-journey" id="what"><div class="wrap">
      ${label("01 <span class='sl'>/</span> What is this?")}
      <h2 class="e-statement" data-r>One window a year to set up a family's health cover.</h2>
      <p class="e-body e-after" data-r>Employees log in, check their details, pick cover, add family and extras, then submit. You can try it yourself further down.</p></div>
    <div class="e-jscroll"><div class="e-jsticky"><div class="wrap">
      <div class="e-steps" role="tablist" aria-label="Enrolment steps"><span class="e-line" aria-hidden="true"><i></i></span>${STEPS.map((s, i) => `<button type="button" role="tab" aria-selected="${!i}" data-i="${i}"><span class="n">${pad(i + 1)}</span><b>${s[0]}</b></button>`).join("")}</div>
      <div class="e-jstage"><div class="e-jdesc" aria-live="polite"><span class="k">01 · ${STEPS[0][0]}</span><b>${STEPS[0][2]}</b><span class="d">${STEPS[0][1]}</span></div><div class="e-jui">${frame(`<div class="e-jshots">${["details","cover","family","extras","review","submit"].map((k, i) => `<img class="${i ? "" : "on"}" src="img/j-${k}.jpg" alt="${esc(["The welcome page with personal details pre-filled from HR.","The Base Policy step: sum insured, top-up slider, and coverage and premium side by side.","Add dependants, with the member count against the policy limit.","Optional policies, each listing the relations it covers.","The sum insured details sheet: every member, policy and premium in one breakdown.","The full breakdown, reviewed before submitting."][i])}" loading="lazy" draggable="false">`).join("")}</div>`)}</div></div>
    </div></div></div></section>`;

  /* 02 Ananya, then the rule beat, then the statement */
  const NEEDS = [["Verify her details", "Confirm the parents' lock-in before any cover is picked."], ["Choose cover", "A top-up changes both total cover and premium."], ["Add family", "Who can be added changes by company and by policy."],
    ["Understand the extras", "Integrated flex only unlocks with a top-up."], ["Understand the premium", "The premium moves with every top-up, policy and flex option."], ["Submit in time", "Some choices, like dropping parents' cover, can't be undone."]];
  const why = `<section class="e-ananya" id="why"><div class="wrap">
      ${label("02 <span class='sl'>/</span> Why was it hard?")}
      <div class="e-ananya-g"><div class="e-ananya-l"><div class="e-sticky"><p class="e-label e-tagline" data-r>Example persona</p><h2 class="e-display-2" data-r>Meet Ananya.</h2>
          <p class="e-persona" data-r>35, choosing health cover for herself, her spouse, two children and her parents, with two days left in the enrolment window.</p>
          <dl class="e-facts" data-r><div><dt>Covering</dt><dd>6 people</dd></div><div><dt>Window</dt><dd>2 days left</dd></div><div><dt>Decisions</dt><dd>6</dd></div></dl></div></div>
        <div class="e-ananya-r"><h3 class="e-h3" data-r>Six decisions. Each came with a rule.</h3>
          <ol class="e-asks">${NEEDS.map((n, i) => `<li><span class="n">${pad(i + 1)}</span><div><b>${n[0]}</b><p><span>Rule</span>${esc(n[1])}</p></div></li>`).join("")}</ol></div></div>
    </div></section>
    <section class="e-problem" id="problem"><div class="wrap">
      ${label("Problem statement")}
      <p class="e-ps" data-r>Once a year, employees get a short window to choose health cover for their whole family. Every choice carried a rule that changed by company, and the old flow showed all of them at once, in a pop-up at login, before any choice was in front of them.</p>
      <div class="e-ps-row"><p class="e-say" id="say">The problem wasn't that information was missing. <span class="mute">It was that employees had to understand the rules while making the decision.</span></p>
        <div class="e-hmw" data-r><p class="e-label">How might we</p><p>explain each rule at the moment its decision is made?</p></div></div>
    </div></section>`;

  /* 03 findings: an investigation with the shipped screen as evidence; then one screen that evolves */
  const EVO = [["Before", "The old pop-up", "Every rule in one red pop-up at login.", "img/compare-before.png", "The old enrolment pop-up with six rules in red."],
    ["Iteration", "Teal policy panel", "An earlier version filled the selected panel in solid teal.", "img/early-base.png", "An earlier version of the base policy step with a solid teal panel."],
    ["Shipped", "Light panel, price beside cover", "The same panel in light grey, with the price next to the cover.", "img/real-base.png", "The final base policy step with a light grey panel."]];
  const found = `<section class="e-found" id="found"><div class="wrap">
      ${label("03 <span class='sl'>/</span> What I found")}
      <div class="e-head-g"><h2 class="e-h2" data-r>What I found in the existing flow.</h2><p class="e-body" data-r>I mapped every rule in the PRD against the old flow. Not a research study; the rules, and where each one hit the employee.</p></div>
      <div class="e-inv"><ol class="e-finds">${RULES.map((r, i) => `<li class="${r[3]}" data-i="${i}"><span class="n">${pad(i + 1)}</span><h3>${esc(r[0])}</h3><div class="e-more"><div><p><span class="e-label">What could go wrong</span>${esc(r[1])}</p><p class="resp"><span class="e-label">Design response</span>${esc(r[2])}</p></div></div></li>`).join("")}</ol>
        <aside class="e-evid"><div class="e-sticky"><div class="e-evid-k"><span class="e-label">Evidence</span><span class="e-count"><b class="cur">01</b> / ${pad(RULES.length)}</span></div>
          <div class="e-evid-stack">${RULES.map((r, i) => `<figure class="${i ? "" : "on"}" data-i="${i}">${frame(img(r[4], r[5]))}<figcaption>${esc(r[5])}</figcaption></figure>`).join("")}</div>
          <span class="e-prog"><i></i></span></div></aside></div>
    </div>
    </section>`;

  /* 04 six questions as chapters: problem → what I changed → the product → why */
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
  const redesign = `<section class="e-redesign" id="redesign"><div class="wrap">
      ${label("04 <span class='sl'>/</span> The redesign")}
      <div class="e-head-g"><h2 class="e-display-2" data-r>Six questions Ananya actually had.</h2><p class="e-body" data-r>Each one became a design change. Each answer is built to be tried.</p></div>
      <div class="e-film" data-r><div class="e-film-k"><span class="e-label">Product film</span><span class="e-cap">Sign-in to submission · example data · plays on a loop</span></div>
        ${frame(`<div class="film-box"><iframe src="img/portal-film.html" title="Pre-Enrolment Portal film: sign-in to submission" loading="lazy"></iframe></div>`, "xl")}</div>
      <div class="e-ba"><div class="e-sub-h"><p class="e-label">Before and after</p><p class="e-cap">Drag the handle to compare</p></div>
        <div class="e-cmp" data-mode="reveal">
          <div class="e-cmp-tabs" role="tablist" aria-label="Comparison style"><button type="button" role="tab" aria-selected="true" data-m="reveal">Reveal</button><button type="button" role="tab" aria-selected="false" data-m="sticky">Sticky</button><button type="button" role="tab" aria-selected="false" data-m="slide">Slide over</button></div>
          <div class="e-cmp-stage" id="reveal" style="--pos:50%">
            <div class="ly b"><img src="img/cmp-before.png" alt="Before: the Base Policy step with the selected panel filled in solid teal." loading="lazy" draggable="false"></div>
            <div class="ly a"><img src="img/cmp-after.png" alt="After: the shipped Base Policy step, the same panel in light grey with the price beside the cover." loading="lazy" draggable="false"></div>
            <div class="line" aria-hidden="true"><span class="knob"><svg viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></span></div>
            <input type="range" min="0" max="100" step=".5" value="50" aria-label="Compare before and after"></div>
          <div class="e-cmp-cap"><p><b>Before · iteration.</b> An earlier version filled the selected panel in solid teal.</p><p><b>After · shipped.</b> The same panel in light grey, with the price next to the cover.</p></div></div></div>
      <div class="e-probs"><div class="e-sub-h"><p class="e-label">The design problems, and what changed</p><p class="e-cap">Pick a problem to see the redesign</p></div>
        <div class="e-ptabs" role="tablist" aria-label="Design problems">${Q.map((q, i) => `<button type="button" role="tab" id="pt${i}" aria-controls="sc${i}" aria-selected="${!i}" tabindex="${i ? -1 : 0}" class="${q.tone || ""}"><span class="n">${pad(i + 1)}</span><b>${esc(q.t)}</b><span class="p">${esc(q.p)}</span><i class="pf" aria-hidden="true"></i></button>`).join("")}</div></div>
      <div class="e-scenes">${Q.map((q, i) => `<article class="e-scene ${q.tone || ""}${q.lock ? " lock" : ""}" id="sc${i}" data-i="${i}" role="tabpanel" aria-labelledby="pt${i}"${i ? " hidden" : ""}>
        <div class="e-scene-l"><p class="e-qn">Problem ${pad(i + 1)}</p><h3 class="e-q">${esc(q.t)}</h3><p class="e-body">${esc(q.p)}</p><div class="e-why"><p class="e-label">Why it matters</p><p>${esc(q.w)}</p></div></div>
        <div class="e-scene-r"><p class="e-label">What I changed</p><p class="e-sol">${esc(q.c)}</p><div class="e-ui">${q.ui}</div>${q.cap ? `<p class="e-cap">${esc(q.cap)}</p>` : ""}</div></article>`).join("")}</div>
    </div></section>`;

  /* 05 the experience: the product, large */
  const experience = `<section class="e-try" id="experience"><div class="wrap">
      ${label("05 <span class='sl'>/</span> The experience")}
      <div class="e-head-g"><h2 class="e-display-2" data-r>Try the enrolment flow.</h2><p class="e-body" data-r>A small working version of the product. Cover, family, extras, review. Your choices carry through.</p></div></div>
      <div class="e-try-stage" data-r><div class="wrap-wide">${portalShell("tportal", ["base", "family", "extra", "review"], "Interactive prototype of the enrolment flow")}
        <p class="e-hint">Change the cover. Add family. Try the extras.</p></div></div>
    </section>`;

  /* 06 results */
  const ADD = [["Group Personal Accident (Spouse)", 583], ["Non-Payables Fully Covered", 355], ["OPD Add-on", 290], ["Enhanced Parent Cover", 105], ["Serious Illness Plan", 87]];
  const ZL = [[5179, "submitted"], [1068, "didn't submit"], [6247, "employees in Zepto's data"], [14294, "members declared"], [12751, "members in submitted enrolments"], [2.46, "members per completed enrolment", "dec2"]];
  const results = `<section class="e-results" id="results"><div class="wrap">
      ${label("06 <span class='sl'>/</span> What happened")}
      <div class="e-rrow">
        <div class="e-rcol" data-r><b class="e-giant" data-count="33609" data-fmt="int">33,609</b><p>employees submitted their enrolment<small>Schneider Electric, FIS, Zepto and Everest</small></p></div>
        <div class="e-rcol" data-r><b class="e-giant" data-count="82.9" data-fmt="pct">82.9%</b><p>of Zepto employees completed enrolment<small>5,179 of 6,247 · Zepto only</small></p><span class="bar"><i style="--w:${(5179 / 6247 * 100).toFixed(1)}%"></i></span></div>
        <dl class="e-rcol e-rlist" data-r><p class="e-label">Zepto, in detail</p>${ZL.map(([v, l, f]) => `<div><dt data-count="${v}" data-fmt="${f || "int"}">${fmtMetric(v, f || "int")}</dt><dd>${l}</dd></div>`).join("")}</dl>
      </div>
      <div class="e-rrow2"><div class="e-adds" data-r><h3 class="e-h3">What Zepto employees added on top</h3><ul>${ADD.map(([l, n]) => `<li><span>${l}</span><span class="bar"><i style="--w:${(n / 583 * 100).toFixed(1)}%"></i></span><b>${n}</b></li>`).join("")}</ul></div>
        <p class="e-note" data-r>Zepto figures are Zepto only, from its report of 30 Sep 2026, of 5,179 completed enrolments; not an average across all 74+ companies. There's no before-and-after baseline, so this shows how the flow performed, not how much the redesign changed things.</p></div>
    </div></section>`;

  /* 07 learnings */
  const LESSONS = [
    ["Rules belong at the decision, not at login.", "The old flow put six rules in one red pop-up before any choice. The shipped version moved the parents' lock-in into its own checkbox on the welcome page; the proposed next step shows the consequence at the moment of removal."],
    ["Price has to sit beside the choice.", "Premium changed with every top-up, policy and flex option. Each option now shows its price, and the total premium stays pinned, with a breakdown by member and policy."],
    ["With 74+ companies, the configuration was the design.", "Each company's differences became settings on one set of steps and components, instead of a separate flow per company."],
    ["Agree the baseline before launch.", "There was no before-and-after baseline, so the data shows scale (33,609 enrolments; 82.9% completion at Zepto) but not how much the redesign changed things."]];
  const learned = `<section class="e-learn" id="learned"><div class="wrap">
      ${label("07 <span class='sl'>/</span> What I learned")}
      <ol class="e-lessons">${LESSONS.map((l, i) => `<li data-r><span class="n">${pad(i + 1)}</span><h3>${esc(l[0])}</h3><p><span class="k">In this project</span>${esc(l[1])}</p></li>`).join("")}</ol>
      <footer class="e-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer>
    </div></section>`;

  $("#page").innerHTML = hero + scale + what + why + found + redesign + experience + results + learned;
  const NAV = [["Overview", ["overview", "scale", "what"]], ["Problem", ["why", "problem"]], ["Approach", ["found"]], ["Design", ["redesign", "experience"]], ["Results", ["results", "learned"]]];
  $("#links").innerHTML = NAV.map(g => `<li><a href="#${g[1][0]}">${g[0]}</a></li>`).join("");
