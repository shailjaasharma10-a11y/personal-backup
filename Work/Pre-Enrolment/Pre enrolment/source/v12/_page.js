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
