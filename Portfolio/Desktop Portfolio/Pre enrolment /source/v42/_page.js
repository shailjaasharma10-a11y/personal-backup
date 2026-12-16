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

  const PINS = [[52, 25, "The same wall of tables, per plan"], [58, 31, "Cover and price in separate columns"], [22, 44, "Family re-entered under each plan"], [38, 86, "Lock-in rules buried above Confirm"]];
  const F = [
    { h: "Rules sat far from the choices", e: "img/op16-notes.jpg", a: "Old portal notes: lock-in, exit and premium rules listed in a block above the Confirm button.", o: "Lock-in and exit rules lived in a login pop-up and a block of notes above Confirm, away from the choices they govern.", i: "Put each rule at the step it governs." },
    { h: "Cost appeared only at the end", e: "img/op16-total.jpg", a: "Old portal: one Total Premium line at the bottom of the page.", o: "Each plan's premium sat in its own table; the total appeared once, at the bottom, after every choice.", i: "Show cover and price beside each choice." },
    { h: "Eligibility varied, and wasn't shown", e: "img/op16-elig.jpg", a: "Old portal: plan type, member coverage and a family member entered under the parental plan.", o: "Family was re-entered under each plan, and who could be covered changed by company and policy.", i: "Drive eligibility from configuration, in one family step." }];
  const D = [
    { f: "F1", h: "Show the lock-in rule before anyone chooses cover", d: "Give it its own confirmation on the welcome page, before any cover is chosen.", w: "It's the one choice that can't be undone, so it's read deliberately, first.",
      v: `<div class="ed-ba x-sbs">${shot("img/op16-popup.jpg", "Original: the login pop-up, where the parents' lock-in is one of six bullets.", `${tag("Original")}The lock-in, bullet 3 of 6 in a login pop-up`, "", [[9, 44.5, 50, 5], [6.5, 63, 50, 5.5]])}${shot("img/fg16-welcome2.jpg", "Redesign: the welcome page, with the lock-in as its own confirmation before Save and proceed.", `${tag("Redesign")}The lock-in, confirmed on its own`, "", [[6.5, 62.6, 46, 5.5]])}</div>` },
    { f: "F2", h: "Show cover and premium side by side", d: "One panel: base + top-up = total cover, with the premium beside the slider.", w: "Employees see what a top-up adds and costs at the moment they choose it.",
      v: `<div class="ed-sum ed-asm" aria-label="From the redesign: ₹5L base plus ₹3L top-up equals ₹8L total cover, ₹4,500 premium."><span><b>₹5L</b>base</span><i>+</i><span><b>₹3L</b>top-up</span><i>=</i><span class="t"><b>₹8L</b>cover</span><span class="p"><b>₹4,500</b>top-up premium</span></div>
        <div class="ed-ba x-sbs">${shot("img/op16-cost3.jpg", "Original: a sum-insured row with its premium, then a separate super top-up table with its own premiums.", `${tag("Original")}Sum insured and top-up in separate tables, each with its own premium`, "", [[4, 16, 92, 10], [4, 30, 92, 19.5]])}${shot("img/fg16-topup2.jpg", "Redesign: sum insured, then the top-up slider with coverage and premium beside it, then base + top-up = total coverage.", `${tag("Redesign")}Sum insured and top-up in one panel, with the total`, "", [[6, 17.5, 91, 7], [7, 36.5, 89, 26], [6, 67, 91, 16]])}</div>` },
    { f: "F3", h: "Only offer family members the policy covers", d: "One dependants list offering only covered relations, counted against the limit.", w: "The limit is visible before it's hit, not discovered at submission.",
      v: `<div class="ed-ba x-sbs">${shot("img/op16-family2.jpg", "Original: the same parents entered under the parental plan and again under its super top-up.", `${tag("Original")}The same parents, entered twice`, "", [[1, 14, 97, 12.5], [1, 65, 97, 16]])}${shot("img/fg16-members.jpg", "Redesign: one Add Dependants list, with eligible relations offered and Members: 2 of 3 added.", `${tag("Redesign")}One dependants list, counted 2 of 3`, "", [[7, 3, 89.5, 71]])}</div>` },
    { f: "F1–F3", x: 1, h: "One flow that adapts to each company's rules", d: "One set of steps; each difference is a setting. Each optional policy states who it covers, and dependencies are stated, like flex staying locked until a top-up is chosen.", w: "Employees get predictable steps; the team maintains one product for 72 companies.",
      v: `<div class="ed-logic ed-asm" aria-label="If a top-up is selected, integrated flex unlocks; if not, it stays locked with the message Add top up to unlock flex."><span class="q">Top-up?</span><span><i class="y">Yes</i>Flex unlocks</span><span><i class="n">No</i>“Add top up to unlock flex”</span></div>
        <div class="ed-ba x-sbs">${shot("img/op16-elig.jpg", "Original: a plan-option picker, then each plan as its own block of tables.", `${tag("Original")}Pick a plan option, then a separate block per plan`, "", [[1, 0, 98, 9.5], [1, 13, 98, 4.5]])}${shot("img/fg16-optional.jpg", "Redesign: parental, parent-in-law and sibling policies, each listing its eligible relations.", `${tag("Redesign")}Each policy lists who it covers`, "", [[9, 19.5, 87, 10.5], [9, 52.5, 87, 10.5], [9, 85.5, 87, 10]])}</div>` }];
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
        <p class="x-lead" data-h="copy">Where employees choose health cover for themselves and their family, once a year. I redesigned the journey so every rule, limit and cost appears at the choice it affects.</p>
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
        <div data-r><dt>14,294</dt><dd>family members declared<small>Zepto</small></dd></div>
        <div data-r><dt>65 / 68</dt><dd>non-submitters never logged in<small>Everest Group</small></dd></div>
      </dl></div></section>`;

  /* problem | approach */
  const s1c = "";

  /* 02 why */
  const s2 = `<section class="x-s" id="why"><div class="wrap">
      ${H("02", "The why", "A year of family cover, decided on one long page of tables", "The reasoning in three steps: what the enrolment data signals, what the portal shows, and the problem that follows.")}
      ${bl("why", 0, "The signal", "Measured")}
      <div class="x-signal" data-r><p class="x-sig-n"><b>82.9%</b><span>and</span><b>88.9%</b></p><p>completion at two of the 72 client companies: 1,068 and 68 employees didn’t submit. That shows enrolment wasn’t finished; it doesn’t show why. So the next step was the portal itself.</p><a href="#numbers" data-cursor="Read">The numbers →</a></div>
      ${bl("why", 1, "The original portal", "Observed")}
      <div class="x-panel x-why" data-r>
        <figure class="ed-annot">${win(`<div class="ed-port" tabindex="0" aria-label="Original portal, scrollable"><div class="ed-annot-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables for each plan, a block of notes and a Confirm button.")}${PINS.map((p, i) => `<button type="button" class="pin" data-pin="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-label="Issue ${i + 1}: ${esc(p[2])}">${i + 1}</button>`).join("")}</div></div>`)}<figcaption>The original portal. Details blurred.</figcaption></figure>
        <ol class="ed-pins x-issues">${PINS.map((p, i) => `<li data-pin="${i}" tabindex="0" data-cursor="Show"><span class="pin">${i + 1}</span>${p[2]}</li>`).join("")}</ol>
      </div>
      ${bl("why", 2, "The problem")}
      <div class="x-prob-p" data-r>
        <h2 class="x-pbig">Employees needed to make important insurance decisions, but <mark class="x-mk">policy rules</mark>, <mark class="x-mk">eligibility requirements</mark> and <mark class="x-mk">financial implications</mark> needed to be easier to understand and act on.</h2>
        <ol class="x-p3">
          <li><a href="#f1" data-cursor="See F1"><span>01 · Policy rules</span><b>Lock-ins and exit rules sat in a login pop-up and a block of notes, not at the choice they governed.</b><em>Finding F1 →</em></a></li>
          <li><a href="#f3" data-cursor="See F3"><span>02 · Eligibility</span><b>Who could be covered changed by company and by policy, and the portal didn't say so.</b><em>Finding F3 →</em></a></li>
          <li><a href="#f2" data-cursor="See F2"><span>03 · Financial implications</span><b>Each premium sat in its own table; the total appeared once, at the end.</b><em>Finding F2 →</em></a></li>
        </ol>
      </div>
      <div class="x-hmw2" data-r><p class="x-eye">How might we</p><p>make employee pre-enrolment easier to understand and complete, while helping employees make informed coverage decisions?</p></div>
      <div class="x-appr" data-r><p class="x-eye">The approach</p><p>Bring each <b class="x-hl">rule</b>, <b class="x-hl">limit</b> and <b class="x-hl">price</b> to the choice it affects, in one flow that every client company configures.</p></div>
    </div></section>`;

  /* 03 how: band with a white panel */
  const s3 = `<section class="x-s x-band" id="how"><div class="wrap">
      ${H("03", "The how", "What went wrong in the old portal", "Three sources: client enrolment data, a screen-by-screen review of the old portal, and the PRD's rules. No user interviews were run.")}
      ${bl("how", 0, "Findings: evidence, observation, implication", "Observed")}
      <div class="x-panel x-white" data-r>${tabs("finds", "6000", F.map((f, i) => ({ k: `F${i + 1}`, l: f.h, c: `<div class="ed-find" id="f${i + 1}"><div><p class="x-k">Evidence · old portal</p>${shot(f.e, f.a)}</div><div class="ed-efi-r"><p class="ed-obs">${f.o}</p><p class="ed-impl">${f.i}</p></div></div>` })))}</div>
    </div></section>`;


  /* 04 the process */
  const RULES = [["Parents’ lock-in: exit, and re-entry is never allowed", "PRD · policy rules", "1 · Confirm details", "Its own confirmation, before any cover"],
    ["Top-up changes cover and premium", "PRD · top-up policy", "2 · Base policy", "Base + top-up = total, premium beside the slider"],
    ["Eligible relations and member limit, per policy", "PRD · dependants", "3 · Dependants", "Only covered relations, counted 2 of 3"],
    ["Integrated flex needs a top-up", "PRD · flex", "4 · Optional & flex", "Shown, locked, with the reason"],
    ["Premium updates with every choice", "PRD · premium summary", "Every step", "A sticky total in the footer"]];
  const SIGN = [["Sign in", "pr-signin", "Username and password, with Forgot Password on the same screen."], ["One-time code", "pr-otp", "A code sent to the masked phone and email, with Resend."], ["Wrong code", "pr-otp-error", "The error sits under the boxes it’s about, and Resend stays one tap away."], ["Set new password", "pr-newpass", "First login, or after a reset."]];
  const sP = `<section class="x-s" id="process"><div class="wrap">
      ${H("04", "The process", "From rules to screens", "Four steps, each traceable to the PRD or the design file. No user testing was run.")}
      ${bl("process", 0, "Map every rule to the step it governs")}
      <div class="x-map" data-r role="table" aria-label="Rule to step map">
        <div class="x-map-r x-map-h" role="row"><span role="columnheader">Rule</span><span role="columnheader">Source</span><span role="columnheader">Where it now lives</span><span role="columnheader">How it shows</span></div>
        ${RULES.map((r, i) => `<div class="x-map-r" role="row" style="--i:${i}"><span role="cell"><b>${r[0]}</b></span><span role="cell">${r[1]}</span><span role="cell" class="x-map-st">${r[2]}</span><span role="cell">${r[3]}</span></div>`).join("")}
      </div>
      ${bl("process", 1, "One decision per step")}
      <div class="x-cards3" data-r>${[["fg-card-base.jpg", "Base policy", "Sum insured and top-up"], ["fg-card-optional.jpg", "Optional policies", "Parental, in-law, sibling"], ["fg-card-flex.jpg", "Flex benefits", "Standalone flex options"]].map((c, i) => `<figure><div class="x-c3i">${img("img/" + c[0], c[1] + " step card, from the design file")}</div><figcaption><b>${c[1]}</b>${c[2]}</figcaption></figure>`).join(`<span class="x-c3a" aria-hidden="true">→</span>`)}</div>
      <p class="x-note">Each step opens with a card naming the one decision it holds; the cards stack so the reader sees where they are in the journey.</p>
      ${bl("process", 2, "Iterate", "Design file")}
      <div class="x-iter" data-r>${shot("img/pr-early.jpg", "Earlier version of the base policy step: the sum insured and top-up controls in a dark teal panel.", `${tag("Earlier")}Top-up controls in a dark teal panel`)}${shot("img/pr-final.jpg", "Final version: the same controls on a light grey panel, so the slider, coverage and premium read first.", `${tag("Final")}Light panel: slider, coverage and premium lead`)}</div>
      <p class="x-note">Same content, same order. The final drops the heavy panel so the numbers being chosen carry the weight, and adds helper text under “Increase your cover”.</p>
      ${bl("process", 3, "Design every state", "Design file")}
      <div class="x-panel x-white" data-r>${tabs("states", "4200", SIGN.map((g, i) => ({ k: pad(i + 1), l: g[0], c: `<div class="x-state">${shot("img/" + g[1] + ".jpg", g[0] + ": " + g[2])}<p>${g[2]}</p></div>` })))}</div>
      <p class="x-note">Sign-in sits before the enrolment steps and isn’t rebuilt in the prototype; these are its states in the design file. Client logo and contact details blurred.</p>
    </div></section>`;

  /* 04 design */
  const s4 = `<section class="x-s" id="design"><div class="wrap">
      ${H("05", "The design", "Three findings. Four design decisions.", "D1–D3 each answer one finding; D4, configuration, runs across all three. Drag the handle to compare the original with the redesign.")}
      ${bl("design", 0, "Decisions: original and redesign", "Shipped")}
      <div class="x-panel" data-r>${tabs("decs", "8000", D.map((d, i) => ({ k: `${d.x ? "F1–F3" : d.f} → D${i + 1}`, l: ["Rules first", "Cost beside cover", "Family limits", "Configuration"][i], c: `<article class="ed-dec2" id="d${i + 1}"><p class="ed-dec2-k">${d.x ? "Cross-cutting · supports F1–F3" : "Answers " + d.f}${st("Shipped")}</p><h3>${d.h}</h3>
        <div class="ed-dec2-g"><dl><div><dt>Problem${d.x ? "" : " · " + d.f}</dt><dd>${d.x ? "72 client companies, each with its own policies, relations and dependencies." : F[+d.f[1] - 1].o}</dd></div><div><dt>Decision</dt><dd>${d.d}</dd></div><div><dt>Why it fits</dt><dd>${d.w}</dd></div></dl><div class="ed-dec2-v">${d.v}</div></div></article>` })))}</div>
    </div></section>`;

  /* 05 experience: the step heading follows the prototype */
  const STEPS = [["Confirm details", "Details arrive pre-filled from HR. The parents' lock-in is confirmed before any cover is chosen."], ["Base policy", "Pick a sum insured and a top-up; base + top-up = total cover, with the premium beside it."], ["Dependants", "Only relations the policy covers are offered, counted against the member limit."], ["Optional & flex", "Parental policy and integrated flex. Flex unlocks only with a top-up, and says so."], ["Review", "Every member, policy and premium in one breakdown, with an Edit link on each row."]];
  const s5 = `<section class="x-s" id="experience"><div class="wrap">
      ${H("06", "The final experience", "Experience", "The redesigned enrolment flow, working. Sign-in isn't rebuilt.")}
      ${ix("experience", ["Try the prototype", "The whole flow, in motion"])}
      ${bl("experience", 0, "Try the prototype", "Interactive")}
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
      ${H("07", "The numbers", "How many employees completed enrolment", "Enrolment reports from 2 of the 72 client companies on the portal, each read on its own. Dated 30 Sep 2026.")}
      ${ix("numbers", ["By company", "How to read them"])}
      ${bl("numbers", 0, "By company", "Measured")}
      <div class="x-num-g">
        <article class="x-card x-co3" data-r><header><p class="x-co-n">Zepto</p><p class="x-cap">6,247 employees</p></header>
          <div class="x-co3-m">${waffle(5179, 6247)}<div><p class="x-big">82.9%</p><p class="x-cap">submitted their choices</p><p class="x-split"><b>5,179</b> submitted <span>·</span> <b>1,068</b> didn't</p></div></div>
          <div class="x-fact"><p>Family members</p><div class="x-mbar" role="img" aria-label="14,294 members declared; 12,751 in submitted enrolments"><span style="--f:100%"><b>14,294</b> declared</span><span style="--f:${(12751 / 14294 * 100).toFixed(1)}%"><b>12,751</b> in submitted enrolments · 2.46 each</span></div></div></article>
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
      ${H("08", "What I learnt", "Four lessons about designing insurance choices")}
      ${ix("learned", ["Lessons", "Reflection"])}
      ${bl("learned", 0, "Lessons")}
      <ol class="x-ls">${LS.map((l, i) => `<li class="x-card" data-r><span>${pad(i + 1)}</span><h3>${l[0]}</h3><p>${l[1]}</p></li>`).join("")}</ol>
      ${bl("learned", 1, "Reflection")}
      <p class="x-reflect" data-r>Benefits aren’t hard because of too much information, but because it arrives at the wrong moment.</p>
      <footer class="ed-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer>
    </div></section>`;

  $("#page").innerHTML = s1 + s1b + s1c + s2 + s3 + sP + s4 + s5 + s6 + s7;
  const NAV = [["Overview", ["overview"]], ["Why", ["why"]], ["How", ["how"]], ["Process", ["process"]], ["Design", ["design"]], ["Experience", ["experience"]], ["Numbers", ["numbers"]], ["Learnt", ["learned"]]];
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
  const RN = { why: ["02", "The why"], how: ["03", "The how"], process: ["04", "The process"], design: ["05", "The design"], experience: ["06", "The final experience"], numbers: ["07", "The numbers"], learned: ["08", "What I learnt"] };
  Object.entries(RN).forEach(([id, [n, name]]) => {
    const sec = document.getElementById(id); if (!sec) return; const wrap = $(".wrap", sec), main = document.createElement("div"); main.className = "x-main";
    while (wrap.firstChild) main.appendChild(wrap.firstChild);
    $$(".x-ix", main).forEach(x => x.remove()); $$(".x-head .x-eye", main).forEach(x => x.remove());
    const parts = $$(".x-bl", main).map(b => { const c = b.cloneNode(true); $$("span, em", c).forEach(x => x.remove()); return [b.id, $("span", b).textContent, c.textContent.trim()]; });
    const rail = document.createElement("aside"); rail.className = "x-rail"; rail.setAttribute("aria-label", name + ": contents");
    rail.innerHTML = `<p class="x-rn">${n}</p><p class="x-rname">${name}</p>${parts.length ? `<ol class="x-rix">${parts.map(p => `<li><a href="#${p[0]}" data-b="${p[0]}"><span>${p[1]}</span>${p[2]}</a></li>`).join("")}</ol>` : ""}`;
    wrap.classList.add("x-railgrid"); wrap.append(rail, main);
  });
