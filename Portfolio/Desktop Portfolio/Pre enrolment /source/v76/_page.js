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
  const s1 = `<section class="e-hero" id="overview"><div class="wrap e-hero-in">
      <div class="e-hero-t">
        <p class="e-cs" data-h="meta">Case study</p>
        <h1 class="e-h1" aria-label="Pre-Enrolment Portal"><span class="ln"><span data-h="line">Pre-Enrolment</span></span><span class="ln"><span data-h="line">Portal</span></span></h1>
        <p class="e-lead" data-h="copy">A guided, self-service enrolment experience where employees choose their health cover, add family members and see the rules and cost behind each choice.</p>
        <dl class="e-meta" data-h="copy"><div><dt>Role</dt><dd>Product designer</dd></div><div><dt>Team</dt><dd>2 PMs, engineering</dd></div><div><dt>Client</dt><dd>Bajaj Finserv Health · Vidal Health TPA</dd></div><div><dt>Scope</dt><dd>Sign-in to review · 72 client companies</dd></div></dl>
      </div>
      <figure class="e-hero-v" data-h="copy">${win(`<div class="ed-fr">${img("img/fg-hero.jpg", "Redesign, Base Policy step: the policy card with its benefits, eligible relations and sum insured.")}</div>`)}<figcaption>The redesign, Base Policy step.</figcaption></figure>
    </div></section>`;

  /* stats row: 2 of 72 companies */
  /* hero summary: overall reach first, then two client implementations kept apart */
  const hsn = (v, f, txt) => `<span class="x-hs-v" data-hs="${v}"${f ? ` data-fmt="${f}"` : ""}>${txt}</span>`;
  const hsc = (i, name, rate, rateTxt, of, second) => `<article class="x-hs-c x-hs-r" style="--i:${i + 1}" aria-labelledby="hs-c${i}">
          <h3 class="x-hs-co" id="hs-c${i}">${name}</h3>
          <div class="x-hs-m"><p class="x-hs-big">${hsn(rate, "pct", rateTxt)}</p><p class="x-hs-l">Employee submission rate<span>${of}</span></p></div>
          <div class="x-hs-m">${second}</div>
        </article>`;
  const s1b = "";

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
  const s2 = `<section class="e-sec" id="ov">
      <header class="e-sh"><p class="e-k"><span>01</span>Overview</p><h2 class="e-h2">A guided way to choose a year of health cover</h2></header>
      <div class="e-text"><p>The Pre-Enrolment Portal is where employees choose their health cover for the year. They confirm their details, pick a base policy and top-up, add family members, add optional policies and flex benefits, and review everything before submitting.</p>
        <p>The client is Bajaj Finserv Health with Vidal Health TPA, and the portal serves 72 client companies, each configuring its own policy rules. I redesigned the flow from sign-in to review as the product designer, with two PMs and engineering.</p></div>
      <ol class="e-stages" aria-label="The enrolment journey">${["Sign-in", "Confirm details", "Base policy", "Optional policies", "Flex benefits", "Review"].map((t, i) => `<li><span>${pad(i + 1)}</span>${t}</li>`).join("")}</ol>
    </section>
    <section class="e-sec" id="problem">
      <header class="e-sh"><p class="e-k"><span>02</span>The problem</p><h2 class="e-h2">The rules and the cost of each choice sat away from the choice</h2></header>
      <div class="e-two">
        <div><h3 class="e-h4">The user problem</h3><p>Employees choosing a year of cover for their family couldn’t see the rules and the cost of each choice where they made it: the lock-in sat in a login pop-up, each premium in its own table, and parents had to be entered twice.</p></div>
        <div><h3 class="e-h4">The business problem</h3><p>One portal serves 72 client companies, and each sets its own rules: which relations a policy covers and how many, lock-ins, and flex that needs a top-up. The flow had to state each company’s rules on screen rather than assume them, with one set of steps for every client.</p></div>
      </div>
      <h3 class="e-h3">The original portal</h3>
      <div class="x-why e-portal" data-r>
        <figure class="ed-annot">${win(`<div class="ed-port x-fp"><div class="ed-annot-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables for each plan, a block of notes and a Confirm button.")}</div><div class="x-fp-ov"><span class="x-fp-hl" aria-hidden="true"></span>${PINS.map((p, i) => `<button type="button" class="pin" data-pin="${i}" data-at="${p[0]},${p[1]}" data-reg="${p[4]}" data-t="${esc(p[2])} → D${p[3]}" aria-pressed="false" aria-label="Issue ${i + 1}: ${esc(p[2])}">${i + 1}</button>`).join("")}</div><div class="x-fp-cap"><p aria-live="polite"></p><button type="button" class="x-fp-x" aria-label="Show the full portal">Full portal <span aria-hidden="true">✕</span></button></div></div>`)}<figcaption>The original portal. Details blurred. <button type="button" class="x-zbtn" data-zoom="why">Enlarge</button></figcaption></figure>
        <ol class="ed-pins x-issues">${PINS.map((p, i) => `<li data-pin="${i}" tabindex="0" role="button" aria-pressed="false" data-cursor="Focus"><span class="pin">${i + 1}</span>${p[2]}</li>`).join("")}</ol>
      </div>
      <p class="e-cap">One long page of tables per plan, a block of notes and a Confirm button. Select an issue to focus it.</p>
    </section>`;

  /* 03 how: band with a white panel */
  const stat = (v, l) => `<div class="e-stat"><b>${v}</b><span>${l}</span></div>`;
  const s3 = `<section class="e-sec" id="evidence">
      <header class="e-sh"><p class="e-k"><span>03</span>Evidence & insights</p><h2 class="e-h2">What two enrolment reports show</h2></header>
      <div class="e-text"><p>Of the 72 client companies on the portal, two provided enrolment reports dated 30 Sep 2026: Zepto and Everest Group. Each is read on its own. They are not platform-wide figures, and with no pre-redesign baseline they don’t measure the redesign’s impact.</p></div>
      <div class="e-data" data-r><p class="e-ds"><b>Zepto</b>Enrolment report, 30 Sep 2026 · one row per employee</p>
        <div class="e-stats">${stat("6,247", "employees in the report")}${stat("5,179", "submitted their enrolment")}${stat("1,068", "didn’t submit")}${stat("82.9%", "submission rate")}${stat("14,294", "people covered, employees included")}${stat("12,751", "people in submitted enrolments, 2.46 each")}</div></div>
      <div class="e-data" data-r><p class="e-ds"><b>Everest Group</b>Enrolment report, 30 Sep 2026 · one row per member, 117 duplicate rows removed, counted per employee</p>
        <div class="e-stats">${stat("612", "employees in the report")}${stat("544", "submitted their enrolment")}${stat("68", "didn’t submit")}${stat("88.9%", "submission rate")}${stat("65", "of the 68 never logged in")}${stat("3", "logged in but didn’t submit")}</div></div>
      <h3 class="e-h3">Insights</h3>
      <ul class="e-list"><li>At Everest Group, almost every employee who didn’t submit never logged in: 65 of 68.</li><li>Non-submission shows that enrolment wasn’t completed, not why. Measuring the why needs step-level drop-off, time to complete, eligibility errors and support queries.</li></ul>
    </section>`;

  /* 04 design */
  const DX = [
    { t: "Rules first", e: `${RULES[0].r} <small>Original portal notes</small>`, c: RULES[0].s },
    { t: "Cost beside cover", e: `${RULES[1].r} ${REQ[3][1]}`, c: RULES[1].s },
    { t: "Family limits", e: `${REQ[0][1]} ${REQ[1][1]}`, c: RULES[2].s },
    { t: "Configuration", e: `Each company sets its own rules. ${REQ[2][1]}`, c: `${D[3].d} ${RULES[3].s}` }];
  const s4 = `<section class="e-sec" id="challenges">
      <header class="e-sh"><p class="e-k"><span>04</span>Key challenges</p><h2 class="e-h2">Three findings from an audit of the original portal</h2></header>
      <div class="e-text"><p>A screen-by-screen audit of the original portal, read against the PRD.</p></div>
      ${F.map((f, i) => `<article class="e-ch" id="f${i + 1}" data-r><div class="e-ch-t"><span class="e-n">${pad(i + 1)}</span><h3>${f.h}</h3><p>${f.o}</p><p class="e-m">${f.m}</p></div><figure class="e-ch-v">${shot(f.e, f.a, "", "x-zm")}<figcaption>Original portal, details blurred.</figcaption></figure></article>`).join("")}
    </section>
    <section class="e-sec" id="approach">
      <header class="e-sh"><p class="e-k"><span>05</span>Design approach</p><h2 class="e-h2">From an audit to five requirements</h2></header>
      <div class="e-text"><p>There were no interviews or usability tests. The evidence was the original portal, read screen by screen against the PRD, and the policy rules each client company configures.</p></div>
      <ol class="e-steps" data-r>
        <li><span>01</span><b>Understand</b><p>Cover, family, optional policies and flex are chosen in one sitting: several connected choices, each with its own rules.</p></li>
        <li><span>02</span><b>Investigate</b><p>Audited the original portal against the PRD, which produced the three findings above.</p></li>
        <li><span>03</span><b>Define</b><p>Turned each policy rule into something the screen must do: five requirements.</p></li>
        <li><span>04</span><b>Design</b><p>Brought each rule, limit and price to the choice it affects, in one flow every client company configures.</p></li>
      </ol>
      <h3 class="e-h3">Five requirements</h3>
      <ol class="e-req" data-r>${REQ.map((r, i) => `<li><span>${pad(i + 1)}</span><div><b>${r[0]}</b><p>${r[1]}</p></div><em>${r[2] < 0 ? "Every step" : JSTEPS[r[2]]}</em></li>`).join("")}</ol>
    </section>`;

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
  const SOL = [
    { p: F[0].o, d: RULES[0].s, s: "Confirm details" },
    { p: F[1].o, d: `${RULES[1].s} Base, top-up and the total cover are added up beside it.`, s: "Base policy" },
    { p: F[2].o, d: RULES[2].s, s: "Dependants" },
    { p: "Each client company sets its own rules, such as flex that needs a top-up.", d: `${RULES[3].s} One set of steps serves every company; its rules are settings.`, s: "Optional policies & flex" }];
  const s5 = `<section class="e-sec" id="solution">
      <header class="e-sh"><p class="e-k"><span>06</span>The solution</p><h2 class="e-h2">Four decisions, in journey order</h2></header>
      <div class="e-text"><p>Each decision answers a finding, shown as the original and the redesign side by side. Drag to compare.</p></div>
      ${D.map((d, i) => `<article class="e-sol" id="d${i + 1}" data-r><p class="e-step">${SOL[i].s}</p><h3>${d.h}</h3>
        <dl class="e-pdw"><div><dt>Problem</dt><dd>${SOL[i].p}</dd></div><div><dt>Decision</dt><dd>${SOL[i].d}</dd></div><div><dt>Why it helps</dt><dd>${d.w}</dd></div></dl>
        <div class="e-sol-v">${d.v}</div></article>`).join("")}
      <h3 class="e-h3">The full journey</h3>
      <div class="e-text"><p>Every screen of the happy path from the design file, sign-in to review. Pause it, pick a stage or use the arrows. Premiums are placeholders.</p></div>
      ${flow}
    </section>`;

  /* 06 numbers */
  const waffle = (sub, den) => { const n = Math.round(sub / den * 100); return `<div class="x-waf" role="img" aria-label="${n} of every 100 employees submitted">${Array.from({ length: 100 }, (_, i) => `<i class="${i < n ? "on" : ""}" style="--i:${i}"></i>`).join("")}</div>`; };
  const s6 = `<section class="e-sec" id="outcome">
      <header class="e-sh"><p class="e-k"><span>07</span>Outcome & learnings</p><h2 class="e-h2">What shipped, and what I learnt</h2></header>
      <h3 class="e-h3 e-first">Delivered</h3>
      <ul class="e-list"><li>The lock-in is confirmed on its own, on the welcome page, before any cover is chosen.</li><li>Coverage and premium sit beside the top-up slider, with the total alongside.</li><li>Only covered relations are offered, with a live count against the member limit.</li><li>Flex shows as locked until a top-up is chosen, and says how to unlock it.</li><li>One set of steps serves every client company; each company’s rules are configured.</li></ul>
      <p class="e-note">No post-launch comparison with the original portal is available, so these are delivered changes, not measured improvements.</p>
      <h3 class="e-h3">Learnings</h3>
      <ol class="e-learn">${LS.map(l => `<li data-r><b>${l[0]}</b><p>${l[1]}</p></li>`).join("")}</ol>
      <p class="e-quote" data-r>Benefits aren’t hard because of too much information, but because it arrives at the wrong moment.</p>
      <footer class="e-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer>
    </section>`;

  /* 07 learnt */
  const s7 = "";

  $("#page").innerHTML = s1 + `<div class="wrap e-layout"><nav class="e-toc" aria-label="Contents"><p>Contents</p><ol><li><a href="#ov"><span>01</span>Overview</a></li><li><a href="#problem"><span>02</span>The problem</a></li><li><a href="#evidence"><span>03</span>Evidence & insights</a></li><li><a href="#challenges"><span>04</span>Key challenges</a></li><li><a href="#approach"><span>05</span>Design approach</a></li><li><a href="#solution"><span>06</span>The solution</a></li><li><a href="#outcome"><span>07</span>Outcome & learnings</a></li></ol></nav><div class="e-body">` + s2 + s3 + s4 + s5 + s6 + `</div></div>`;
  const NAV = [["Overview", ["overview", "ov"]], ["Problem", ["problem"]], ["Evidence", ["evidence"]], ["Challenges", ["challenges"]], ["Approach", ["approach"]], ["Solution", ["solution"]], ["Outcome", ["outcome"]]];
  $("#links").innerHTML = NAV.map(g => `<li><a href="#${g[1][0]}">${g[0]}</a></li>`).join("");


