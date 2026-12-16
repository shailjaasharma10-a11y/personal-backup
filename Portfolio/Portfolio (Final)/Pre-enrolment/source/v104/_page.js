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
