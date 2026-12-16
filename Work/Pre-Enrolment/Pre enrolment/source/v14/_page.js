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
