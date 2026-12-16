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

  /* ---------- story ---------- */
  const tag = t => `<span class="s-tag">${t}</span>`;
  const shot = (src, alt, cap, cls = "") => `<figure class="s-shot ${cls}">${frame(img(src, alt))}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  const SN = ["Details", "Base cover", "Family", "Extras", "Review", "Submit"];
  const stepStrip = (cls = "") => `<ol class="s-strip6 ${cls}">${SN.map((n, i) => `<li><span>${pad(i + 1)}</span>${n}</li>`).join("")}</ol>`;

  /* 1 · the context */
  const hero = `<section class="s-open" id="overview"><div class="wrap">
      <p class="e-label" data-h="meta">Case study <span class="sl">/</span> Pre-Enrolment Portal <span class="sl">/</span> Bajaj Finserv Health · 2026</p>
      <div class="s-open-g"><div class="s-open-t">
        <h1 class="s-h1"><span class="ln"><span data-h="line">Choose the right health cover</span></span><span class="ln"><span data-h="line">for yourself and your family,</span></span><span class="ln"><span data-h="line">before the window closes.</span></span></h1>
        <p class="s-lede" data-h="copy"><b>That's the employee's job in pre-enrolment:</b> the yearly window when employees review their details, choose their health cover, add eligible family members, pick optional benefits, check what it all costs, and submit.</p>
        <p class="s-lede s-lede-2" data-h="copy">I redesigned the portal they do it in, so each of those decisions comes with what you need to understand it.</p></div>
        <figure class="s-open-shot" data-h="shot"><div class="e-parallax">${frame(img("img/j-cover.jpg", "The redesigned Base cover step: sum insured, a top-up slider, and coverage and premium side by side."))}</div><figcaption>Step 02 of the redesigned portal: choosing base cover.</figcaption></figure></div>
      <div class="s-open-j" data-h="copy"><p class="e-label">The journey, in six steps</p>${stepStrip()}</div>
      <dl class="s-meta" data-h="copy"><div><dt>My role</dt><dd>Product Design · UX · UI</dd></div><div><dt>Team</dt><dd>2 PMs + engineering</dd></div><div><dt>For</dt><dd>Bajaj Finserv Health</dd></div><div><dt>Scale</dt><dd>74+ companies on the portal</dd></div></dl>
    </div></section>`;

  /* 2 · the data */
  const numbers = `<section class="s-num" id="numbers"><div class="wrap">
      <p class="e-label">The data</p>
      <h2 class="s-h2" data-r>The scale made me look closer.</h2>
      <div class="s-num-g">
        <div class="s-num-big" data-r><b data-count="33609" data-fmt="int">33,609</b><p>enrolments submitted across Schneider Electric, FIS, Zepto and Everest.</p></div>
        <div class="s-num-story" data-r><p>Tens of thousands of people go through this every year, usually for their whole family. When I looked at one company closely, Zepto, the numbers raised a question.</p></div>
      </div>
      <div class="s-zep">
        <div class="s-zep-h" data-r><p class="e-label">Zepto · 2026 enrolment window</p><p class="s-zep-k"><b data-count="6247" data-fmt="int">6,247</b> employees in the data</p></div>
        <div class="s-split" data-r role="img" aria-label="Of 6,247 Zepto employees, 5,179 submitted (82.9%) and 1,068 did not submit."><span class="a" style="flex:5179"><b>5,179</b> submitted</span><span class="b" style="flex:1068"><b>1,068</b> didn't submit</span></div>
        <div class="s-zep-r">
          <div class="s-zep-pct" data-r><b data-count="82.9" data-fmt="pct">82.9%</b><span>completed enrolment</span></div>
          <div class="s-zep-story" data-r><p>About one in six didn't submit. The data can't say why: some may have been content with last year's cover, which carried forward by default; others may have stopped partway.</p>
            <p><b>14,294</b> family members were declared, and <b>12,751</b> of them were in enrolments that got submitted.</p>
            <p class="s-q">The numbers didn't explain anything. They told me where to look: at what employees had to understand before they could submit.</p></div></div>
      </div>
      <p class="s-src">Zepto figures are Zepto only, from its enrolment report of 30 Sep 2026; not an average across companies, and not evidence of what caused non-submission.</p>
    </div></section>`;

  /* 3 · the old experience */
  const OBS = [
    { x: 52, y: 25, step: "All steps", t: "Too much competing for attention.", need: "Which decision am I making right now?", d: "Parental plan, super top-up, in-laws plan, another super top-up: each a wall of tables with the same columns. The page reads as one long form, not a set of decisions." },
    { x: 22, y: 44, step: "03 Family", t: "The family is hard to scan.", need: "Who in my family is actually covered?", d: "Parents are entered under the plan, then listed again under the top-up, labelled “Adult-60”. Working out who's covered means reading several tables." },
    { x: 58, y: 31, step: "02 Base cover", t: "Cover and its cost live apart.", need: "What does this choice give me, and what does it cost?", d: "Sum insured in one table, top-up and deductible in another, each premium in its own red column. The total appears only near the bottom." },
    { x: 38, y: 86, step: "01 Details", t: "The rules that lock you in come last.", need: "Can I change this later?", d: "Lock-in periods are flagged in yellow per row; the rules behind them sit in a long block of notes just above Confirm." }];
  const portal = `<section class="s-old" id="why"><div class="wrap">
      <p class="e-label">The old experience</p>
      <h2 class="s-h2" data-r>So I looked at the portal employees were using.</h2>
      <p class="s-intro" data-r>This is the enrolment page from the original portal. I went through it as an employee would, asking at each point what I'd need to understand to decide.</p>
      <div class="s-old-g">
        <figure class="s-old-shot" data-r><div class="s-old-img">${img("img/old-portal.png", "The original enrolment portal: a single long page of tables for the parental plan, super top-up and in-laws plan, followed by a long block of notes and a Confirm button.")}${OBS.map((o, i) => `<span class="pin" style="left:${o.x}%;top:${o.y}%">${i + 1}</span>`).join("")}</div>
          <figcaption>The original portal, one page. Company and personal details blurred.</figcaption></figure>
        <ol class="s-obs">${OBS.map((o, i) => `<li data-r><span class="pin">${i + 1}</span><div><h3>${o.t}</h3><p class="need"><span>The employee needs to know</span>${o.need}</p><p>${o.d}</p><p class="st">Shapes step ${o.step}</p></div></li>`).join("")}</ol>
      </div>
      <p class="s-src"><b>What this is:</b> direct observations of the interface, checked against the product requirements. <b>What it isn't:</b> usability testing. Whether these caused anyone to stop is a hypothesis, not a finding.</p>
    </div></section>`;

  /* 4 · the problem */
  const turn = `<section class="s-turn" id="problem"><div class="wrap">
      <p class="e-label">The problem</p>
      <h2 class="s-h2" data-r>The real challenge wasn't the number of fields.</h2>
      <div class="s-turn-g">
        <p class="s-turn-p" data-r>When I mapped the product requirements against that page, every choice turned out to depend on others. Who you can add depends on the policy. What a top-up gives you depends on the base. What you pay depends on all of it. And some choices can't be undone. Employees were being asked to understand those rules at the same moment they made the decision.</p>
        <ol class="s-chain">
          <li data-r><span class="k">What the data raised</span><p>At Zepto, about one in six employees in the data didn't submit. A question, not an explanation.</p></li>
          <li data-r><span class="k">What I observed</span><p>Interconnected choices spread across repeated tables, with the conditions at the end.</p></li>
          <li data-r class="hl"><span class="k">What I needed to solve</span><p>Explain each rule at the moment its decision is made.</p></li>
        </ol></div>
    </div></section>`;

  /* 5 · my thinking (principles + the configuration challenge, explained once) */
  const PRIN = [["Help employees understand an option before asking them to choose it.", "01 · 04"], ["Keep a choice and its consequence together.", "02 · 05"], ["Show eligibility and restrictions where they matter.", "01 · 03 · 04"], ["Break enrolment into steps without hiding what matters.", "All six"]];
  const thinking = `<section class="s-think" id="found"><div class="wrap">
      <p class="e-label">My thinking</p>
      <h2 class="s-h2" data-r>Design around decisions, not fields.</h2>
      <p class="s-intro" data-r>So instead of fitting every field on one page, I gave each decision its own step, in the order an employee needs them, and set myself four rules.</p>
      <ol class="s-rules4">${PRIN.map((p, i) => `<li data-r><span class="n">${pad(i + 1)}</span><h3>${p[0]}</h3><p>Steps ${p[1]}</p></li>`).join("")}</ol>
      <div class="s-cfg" data-r><div class="s-cfg-t"><p class="e-label">One more constraint</p><h3 class="s-h3">One portal, 74+ companies, different rules.</h3>
          <p>Each company has its own mix of policies: one covers parents, another doesn't; one allows top-ups, another doesn't. A separate flow per company would be impossible to maintain and confusing to support.</p>
          <p><b>So every difference became a setting.</b> The six steps, their order and their components stay the same; each company only switches parts on or off. That's why the steps below look the same whatever the employer.</p></div>
        <div class="s-cfg-v"><p class="s-d-label">Illustration of configuration</p>${Q[5].ui}</div></div>
    </div></section>`;

  /* 6 · the redesign, step by step */
  const ST = [
    { id: 1, goal: "Confirm who you are, and what you're agreeing to, before choosing anything.",
      ch: "In the original portal, every rule appeared in one red pop-up at login, including the parents' lock-in, before any choice was on screen.",
      req: "Some choices can't be undone. Drop parents' cover once and some companies won't let you add it back.",
      think: "The rule with the biggest consequence should be read deliberately, on its own, not as one bullet among six.",
      dec: "HR data arrives pre-filled. The parents' lock-in gets its own checkbox on the welcome page, confirmed before any cover is picked.",
      vis: shot("img/j-details.jpg", "The redesigned welcome page with personal details pre-filled from HR.", `${tag("Shipped")} The welcome page, pre-filled from HR.`),
      more: `<div class="s-pair">${shot("img/compare-before.png", "The original login pop-up listing six rules in red.", `${tag("Original")} Every rule in one red pop-up at login.`)}${shot("img/real-consent.png", "The shipped welcome page: a two-point disclaimer and a checkbox to confirm the parents' lock-in.", `${tag("Shipped")} The lock-in confirmed on its own.`)}</div>
        <div class="s-q2"><h4>What happens if I opt out?</h4><p>The checkbox makes the rule read once, at the start. The next step I proposed shows the consequence again at the moment it applies.</p>
          <div class="s-q2-v"><p class="s-d-label">Proposed, not shipped</p>${Q[3].ui.replace('<p class="e-label e-tag">Proposed next</p>', "")}</div></div>`,
      next: "With the conditions understood, the employee can choose their cover." },
    { id: 2, goal: "Choose how much cover the family shares, and whether to top it up.",
      ch: "Sum insured, top-up, deductible and premium sat in separate tables, each premium in its own column. You couldn't see what a choice added up to.",
      req: "A top-up changes both total cover and premium. Integrated flex options depend on having a top-up.",
      think: "You can't judge a top-up without seeing what it adds up to and what it costs, in the same place.",
      dec: "Base, top-up and total coverage sit side by side and move together, with the premium right next to them.",
      vis: shot("img/j-cover.jpg", "The redesigned Base cover step.", `${tag("Shipped")} Base cover with the top-up slider and the coverage strip.`),
      more: `<div class="s-q2"><h4>What does additional cover give me?</h4><p>Drag the top-up: the total and the premium move together. 3 Lac at ₹4,500 matches the real screen.</p><div class="s-q2-v" id="q-cover"><p class="s-d-label">Example prices</p>${Q[1].ui}</div></div>
        <div class="s-q2"><h4>What I tried first</h4><p>An earlier version filled the selected panel in solid teal. It made the panel louder than the numbers inside it, so the shipped version uses light grey with the price beside the cover.</p>
          <div class="e-cmp" data-mode="reveal"><div class="e-cmp-tabs" role="tablist" aria-label="Comparison style"><button type="button" role="tab" aria-selected="true" data-m="reveal">Reveal</button><button type="button" role="tab" aria-selected="false" data-m="sticky">Sticky</button><button type="button" role="tab" aria-selected="false" data-m="slide">Slide over</button></div>
            <div class="e-cmp-stage" id="reveal" style="--pos:50%"><div class="ly b"><img src="img/cmp-before.png" alt="Iteration: the Base cover step with the selected panel in solid teal." loading="lazy" draggable="false"></div><div class="ly a"><img src="img/cmp-after.png" alt="Shipped: the same step in light grey with the price beside the cover." loading="lazy" draggable="false"></div>
              <div class="line" aria-hidden="true"><span class="knob"><svg viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></span></div><input type="range" min="0" max="100" step=".5" value="50" aria-label="Compare iteration and shipped"></div>
            <div class="e-cmp-cap"><p><b>Iteration.</b> Solid teal panel.</p><p><b>Shipped.</b> Light grey, price beside the cover.</p></div></div></div>
        <div class="s-q2 s-q2-split"><div><h4>What does “floater” actually mean?</h4><p>The base cover here is a floater: one sum insured the whole family draws from. The product labels every policy's type; individual policies ask for a sum insured per member instead. The explainer shows the idea of a shared pool.</p>${shot("img/real-floater-choice.png", "A shipped policy showing the choice between floater and individual sum insured types.", `${tag("Shipped")} Floater or individual, stated on the policy.`)}</div>
          <div class="s-q2-v" id="q-floater"><p class="s-d-label">Explainer · illustrative</p>${Q[2].ui}</div></div>`,
      next: "The cover is shared by the family, so the next question is who's in it." },
    { id: 3, goal: "Add the people this policy can cover.",
      ch: "Family members were entered per plan and repeated under each top-up, labelled “Adult-60”. Who was covered had to be pieced together.",
      req: "Eligible relations vary by company and by policy, and each policy has a member limit.",
      think: "Nobody should discover a rule by breaking it.",
      dec: "The relation list only offers people this policy covers, with a live count against the limit. The family is entered once.",
      vis: shot("img/j-family.jpg", "The redesigned Family step: add dependants with a member count against the limit.", `${tag("Shipped")} Add dependants, with the member count against the limit.`),
      more: `<div class="s-q2 s-q2-split"><div><h4>Who can I add?</h4><p>Add someone, then switch where this company covers parents: the list updates to match. The count shows the limit before you hit it.</p></div><div class="s-q2-v" id="q-who"><p class="s-d-label">Shipped behaviour · example family</p>${Q[0].ui}</div></div>`,
      next: "With the family set, the employee can look at what else is available." },
    { id: 4, goal: "Add optional policies and flex benefits, if they want them.",
      ch: "Each optional plan was its own wall of tables, and dependencies between them weren't stated.",
      req: "Each optional policy has its own eligible relations. Integrated flex only unlocks with a top-up.",
      think: "Show who a policy covers before someone opts in, and say why something is locked instead of hiding it.",
      dec: "Every optional policy lists its eligible relations up front. Flex stays visible but locked, with the reason: “Add top up to unlock flex”.",
      vis: shot("img/j-extras.jpg", "The redesigned Extras step: optional policies, each listing the relations it covers.", `${tag("Shipped")} Optional policies, each listing who it covers.`),
      more: `<div class="s-pair">${shot("img/real-optional.png", "Parental, parent-in-law and sibling policies, each with eligible relations listed.", `${tag("Shipped")} Eligibility before opting in.`)}${shot("img/real-flexlock.png", "Integrated flex options locked with the note: add top up to unlock flex.", `${tag("Shipped")} The dependency on the top-up, stated.`)}</div>`,
      next: "Every extra changes the cost, so before submitting, the employee needs to see it all together." },
    { id: 5, goal: "Check every choice, and what it costs, before submitting.",
      ch: "One total premium, near the bottom of the page. Seeing what each choice cost meant adding up red numbers across tables.",
      req: "The premium changes with every top-up, policy and flex option.",
      think: "No one should have to go somewhere else to find out what a choice costs.",
      dec: "A running total stays pinned on every step and opens a full breakdown by member and policy.",
      vis: shot("img/j-review.jpg", "The sum insured details sheet: every member, policy and premium in one breakdown.", `${tag("Shipped")} The breakdown: members, policies and premiums together.`),
      more: `<div class="s-q2 s-q2-split"><div><h4>What will this cost me?</h4><p>Change anything and the total follows, the way the pinned total does in the product.</p>${shot("img/real-premium-bar.png", "The shipped running total: Save and proceed beside Total Premium yearly.", `${tag("Shipped")} The running total, on every step.`)}</div><div class="s-q2-v" id="q-cost"><p class="s-d-label">Example prices</p>${Q[4].ui}</div></div>`,
      next: "With everything checked, the employee can submit." },
    { id: 6, goal: "Submit before the window closes.",
      ch: "The original pop-up warned that enrolment wasn't complete until Submit was clicked and a confirmation email arrived, but submitting was the last button after a long page of notes.",
      req: "Choices are fixed for the policy year once submitted.",
      think: "By the time someone submits, nothing about the decision should be new to them.",
      dec: "Submit comes straight after the review, with the conditions already confirmed in step 01 and the total already visible throughout.",
      vis: shot("img/j-review.jpg", "The review breakdown, the last screen before submitting.", `${tag("Shipped")} The last screen before submitting: the full breakdown.`),
      more: `<p class="s-honest">The screens I have end at review, so I'm not showing a confirmation screen here.</p>`,
      next: "" }];
  const redesign = `<section class="s-steps" id="redesign"><div class="wrap">
      <p class="e-label">The redesign, step by step</p>
      <h2 class="s-h2" data-r>Six steps. One decision at a time.</h2>
      <p class="s-intro" data-r>Each step answers one part of the employee's job, in the order they need it. Every finding above lands in one of them.</p>
      <nav class="s-jbar" aria-label="Jump to a step"><ol>${SN.map((n, i) => `<li><a href="#step-${i + 1}" data-i="${i}"><span>${pad(i + 1)}</span>${n}</a></li>`).join("")}</ol><i class="s-jbar-p" aria-hidden="true"></i></nav>
      ${ST.map((st, i) => `<article class="s-step" id="step-${st.id}" data-i="${i}">
        <header class="s-step-h"><p class="s-step-n">Step ${pad(st.id)}</p><h3 class="s-step-t">${SN[i]}</h3><p class="s-step-goal"><span>The employee's goal</span>${esc(st.goal)}</p></header>
        <div class="s-step-g"><dl class="s-step-dl">
            <div><dt>The challenge</dt><dd>${esc(st.ch)}</dd></div><div><dt>The rule</dt><dd>${esc(st.req)}</dd></div>
            <div><dt>My thinking</dt><dd>${esc(st.think)}</dd></div><div class="dec"><dt>The decision</dt><dd>${esc(st.dec)}</dd></div></dl>
          <div class="s-step-v">${st.vis}</div></div>
        ${st.more ? `<div class="s-step-more">${st.more}</div>` : ""}
        ${st.next ? `<p class="s-step-next"><span>Next</span>${esc(st.next)}</p>` : ""}</article>`).join("")}
      <div class="e-film s-film" data-r><div class="e-film-k"><span class="e-label">All six steps, end to end</span><span class="e-cap">Product film · sign-in to submission · example data</span></div>
        ${frame(`<div class="film-box"><iframe src="img/portal-film.html" title="Pre-Enrolment Portal film: sign-in to submission" loading="lazy"></iframe></div>`, "xl")}</div>
    </div></section>`;

  /* 7 · before and after */
  const BA = [
    ["Hierarchy: one long page → one decision per step", "img/old-portal.png", "Original: every plan on one page, every table the same weight.", "img/real-steps.png", "Redesign: base policy, optional policies and flex benefits as separate steps.", "You always know which decision you're on.", "tall"],
    ["Order: conditions first, not last", "img/old-notes.png", "Original: lock-in rules in a block of notes above Confirm.", "img/real-consent.png", "Redesign: the lock-in confirmed in step 01, before any choice.", "The rule that can't be undone is understood before anything is chosen.", "irrev"],
    ["Family: entered once, checked against eligibility", "img/old-dup.png", "Original: parents listed again under the top-up, tables repeated.", "img/real-members.png", "Redesign: one list, eligible relations only, with a count against the limit.", "Who's covered is one list you build, not something to reconstruct."],
    ["Coverage and price, side by side", "img/old-cost.png", "Original: sum insured, top-up, deductible and premium in separate tables.", "img/real-topup.png", "Redesign: coverage, premium and instalments move with the top-up.", "You see what a top-up adds and costs where you choose it."],
    ["From choosing to reviewing", "img/old-total.png", "Original: one total, near the bottom of the page.", "img/real-premium-bar.png", "Redesign: the total pinned on every step, opening a full breakdown.", "The cost of each choice is visible as you make it, through to submit."]];
  const before = `<section class="s-ba" id="results"><div class="wrap">
      <p class="e-label">Before and after</p>
      <h2 class="s-h2" data-r>Same decisions. A different way to make them.</h2>
      <p class="s-intro" data-r>Back to the page we started with, next to where it ended up.</p>
      <div class="s-ba-k" aria-hidden="true"><span>Original portal</span><span>Redesign, shipped</span></div>
      ${BA.map((b, i) => `<article class="s-ba-row ${b[6] || ""}" data-r><h3 class="s-ba-h"><span>${pad(i + 1)}</span>${esc(b[0])}</h3>
        <figure class="o">${frame(img(b[1], b[2]))}<figcaption>${esc(b[2])}</figcaption></figure>
        <figure class="n">${frame(img(b[3], b[4]))}<figcaption>${esc(b[4])}</figcaption></figure>
        <p class="s-ba-why">${esc(b[5])}</p></article>`).join("")}
    </div></section>`;

  /* 8 · learnings */
  const measure = `<section class="s-measure" id="learned"><div class="wrap">
      <p class="e-label">Learnings</p>
      <h2 class="s-h2" data-r>What I could measure, and what I'd measure next.</h2>
      <div class="s-m-g">
        <div data-r><h3 class="s-m-h">What the data establishes</h3><p>33,609 enrolments were submitted across four companies on the portal. At Zepto, 5,179 of 6,247 employees in the data submitted (82.9%), with 12,751 members in those enrolments.</p></div>
        <div data-r><h3 class="s-m-h">What it can't</h3><p>There's no comparable before-and-after measurement, so these numbers can't show whether the redesign changed completion, or why some people didn't submit.</p></div>
        <div data-r><h3 class="s-m-h">What I'd measure next ${tag("Proposed")}</h3><ul><li>Completion and drop-off at each of the six steps</li><li>Time to complete enrolment</li><li>Eligibility errors, like adding a relation the policy doesn't cover</li><li>Support queries during the window</li><li>The same Zepto figures, next window</li></ul></div>
      </div>
      <div class="s-reflect" data-r><p class="e-label">What I learned</p><p>Complex benefits aren't hard because there's too much information. They're hard when the information arrives at the wrong moment. Most of the work was moving each rule to the step it belongs to, and keeping those six steps steady while every company's rules changed underneath them.</p></div>
    </div></section>
    <section class="s-close" id="end"><div class="wrap"><h2 class="s-close-h" data-r>Make the complex easier to understand, one decision at a time.</h2>
      <footer class="e-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer></div></section>`;

  $("#page").innerHTML = hero + numbers + portal + turn + thinking + redesign + before + measure;
  const NAV = [["Context", ["overview", "numbers"]], ["Problem", ["why", "problem"]], ["Thinking", ["found"]], ["Redesign", ["redesign"]], ["Results", ["results", "learned", "end"]]];
  $("#links").innerHTML = NAV.map(g => `<li><a href="#${g[1][0]}">${g[0]}</a></li>`).join("");
