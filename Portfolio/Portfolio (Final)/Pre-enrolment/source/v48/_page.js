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

  const PINS = [[52, 25, "The same wall of tables, per plan", 4], [58, 31, "Cover and price in separate columns", 2], [22, 44, "Family re-entered under each plan", 3], [38, 86, "Lock-in rules buried above Confirm", 1]];
  const F = [
    { h: "Rules sat far from the choices", e: "img/op16-notes.jpg", a: "Old portal notes: lock-in, exit and premium rules listed in a block above the Confirm button.", o: "The parents’ lock-in (leave parental cover, a top-up or flex and you can never re-join) sat in a login pop-up and a block of notes above Confirm, not beside the choices it governs.",
      ev: "Original portal: the login pop-up, where it’s bullet 3 of 6, and the notes block. PRD §2.7: notes and declarations are set per section, per company.", m: "The one choice employees can’t undo was explained before or after they made it, never at it.", d: 1, i: "Put each rule at the step it governs." },
    { h: "Cost appeared apart from cover", e: "img/op16-total.jpg", a: "Old portal: one Total Premium line at the bottom of the page.", o: "Each plan’s premium sat in its own table; one Total Premium line appeared at the bottom, after every choice.",
      ev: "Original portal: a premium column per plan and a single total. PRD §2.5: choosing a top-up changes the premium, and the total stays on screen.", m: "In the PRD’s example the employer pays for base cover and the employee pays for the top-up. Judging a top-up means seeing the extra cover and its price together.", d: 2, i: "Show cover and price beside each choice." },
    { h: "The same family, entered twice", e: "img/op16-elig.jpg", a: "Old portal: plan type, member coverage and a family member entered under the parental plan.", o: "Parents entered under the parental plan were entered again under its super top-up. Who a plan covers was picked from a Member Coverage dropdown (e.g. Single Parent); no member limit appears on this screen.",
      ev: "Original portal: the parental plan and its super top-up, each with its own member rows. PRD §2.5: top-up members come from the base policy and can’t be added or removed there; covered relations and the member limit are shown up front.", m: "A top-up covers the same people as its plan, so asking for them again was work with no decision in it, and a chance for the two lists to differ.", d: 3, i: "Enter family once; offer only covered relations, counted." }];
  const D = [
    { f: "F1", h: "Show the lock-in rule before anyone chooses cover", d: "Give the lock-in its own confirmation on the welcome page, before any cover is chosen.", s: "A checkbox, with the full wording behind View condition. Save and proceed stays off until it’s ticked.", w: "The one rule that can’t be undone is read on purpose, before the choices it affects.",
      v: `<div class="ed-ba x-sbs">${shot("img/op16-popup.jpg", "Original: the login pop-up, where the parents' lock-in is one of six bullets.", `${tag("Original")}The lock-in, bullet 3 of 6 in a login pop-up`, "", [[9, 44.5, 50, 5], [6.5, 63, 50, 5.5]])}${shot("img/fg16-welcome2.jpg", "Redesign: the welcome page, with the lock-in as its own confirmation before Save and proceed.", `${tag("Redesign")}The lock-in, confirmed on its own`, "", [[6.5, 62.6, 46, 5.5]])}</div>` },
    { f: "F2", h: "Show cover and premium side by side", d: "Put cover and price in one panel.", s: "A top-up slider, Nil to 5 Lac, with coverage and premium beside it, then Base + Top Up = Total Coverage. The yearly total stays in the footer.", w: "They see what a top-up adds and what it costs at the moment they choose it, not at the end.",
      v: `<div class="ed-sum ed-asm" aria-label="From the redesign: ₹5L base plus ₹3L top-up equals ₹8L total cover, ₹4,500 premium."><span><b>₹5L</b>base</span><i>+</i><span><b>₹3L</b>top-up</span><i>=</i><span class="t"><b>₹8L</b>cover</span><span class="p"><b>₹4,500</b>top-up premium</span></div>
        <div class="ed-ba x-sbs">${shot("img/op16-cost3.jpg", "Original: a sum-insured row with its premium, then a separate super top-up table with its own premiums.", `${tag("Original")}Sum insured and top-up in separate tables, each with its own premium`, "", [[4, 16, 92, 10], [4, 30, 92, 19.5]])}${shot("img/fg16-topup2.jpg", "Redesign: sum insured, then the top-up slider with coverage and premium beside it, then base + top-up = total coverage.", `${tag("Redesign")}Sum insured and top-up in one panel, with the total`, "", [[6, 17.5, 91, 7], [7, 36.5, 89, 26], [6, 67, 91, 16]])}</div>` },
    { f: "F3", h: "Only offer family members the policy covers", d: "One dependants list that offers only covered relations, counted against the limit.", s: "The Relation dropdown lists eligible relations only and drops each one once used; “Members: 2 of 3 added” sits above. At the limit, Add turns off and says why, and the top-up panel says it covers the same members.", w: "Family is entered once, nobody types in a relation the policy won’t take, and the limit is visible before it’s reached.",
      v: `<div class="ed-ba x-sbs">${shot("img/op16-family2.jpg", "Original: the same parents entered under the parental plan and again under its super top-up.", `${tag("Original")}The same parents, entered twice`, "", [[1, 14, 97, 12.5], [1, 65, 97, 16]])}${shot("img/fg16-members.jpg", "Redesign: one Add Dependants list, with eligible relations offered and Members: 2 of 3 added.", `${tag("Redesign")}One dependants list, counted 2 of 3`, "", [[7, 3, 89.5, 71]])}</div>` },
    { f: "F1–F3", x: 1, h: "One flow that adapts to each company's rules", d: "One set of steps; each difference is a setting, stated on screen.", s: "Each optional policy lists who it covers and how many, e.g. Self + 2 Dependants. Integrated flex reads “Add top up to unlock flex” until a top-up is chosen.", w: "The steps are the same whatever the company; what differs is written on the card, not found out later.",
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
        <p class="x-eye x-eye-l" data-h="meta"><span>01</span>Case study · 12 min read</p>
        <h1 class="x-h1" aria-label="Pre-Enrolment Portal"><span class="ln"><span data-h="line">Pre-</span></span><span class="ln"><span data-h="line">Enrolment</span></span><span class="ln x-ind"><span data-h="line">Portal</span></span></h1>
        <p class="x-lead" data-h="copy">Where employees choose health cover for themselves and their family, once a year. I redesigned the journey so every rule, limit and cost appears at the choice it affects.</p>
      </div>
      <div class="x-hero-v">
        <div class="ed-fan">${[["fg-card-base.jpg", "Base Policy step card", 1], ["fg-card-optional.jpg", "Optional Policies step card", 3], ["fg-card-flex.jpg", "Flex Benefits step card", 3]].map((c, i) => `<button type="button" class="ed-card c${i}" data-go="${c[2]}" data-cursor="Open" aria-label="${c[1]}: open this step in the prototype">${img("img/" + c[0], c[1])}</button>`).join("")}
          <span class="x-chip k0">Lock-in, first</span><span class="x-chip k1">Price beside cover</span><span class="x-chip k2">Members: 2 of 3</span></div>
      </div>
      <dl class="x-meta" data-h="copy"><div><dt>Role</dt><dd>Product designer</dd></div><div><dt>Team</dt><dd>2 PMs, engineering</dd></div><div><dt>Built at</dt><dd>Bajaj Finserv Health · Vidal Health TPA</dd></div><div><dt>Clients</dt><dd>72 companies, incl. Zepto and Everest Group</dd></div></dl>
    </div></section>`;

  /* stats row: 2 of 72 companies */
  const s1b = `<section class="x-stats" aria-label="The numbers, in short"><div class="wrap x-stats-g">
      <div class="x-stats-l" data-r><p>The portal in use: enrolment at</p><h2><b>2</b> of <b>72</b> client companies</h2><a href="#numbers" data-cursor="Read">Method and caveats →</a></div>
      <dl class="x-stats-n">
        <div data-r><dt>82.9%</dt><dd>of 6,247 employees submitted<small>Zepto</small></dd></div>
        <div data-r><dt>88.9%</dt><dd>of 612 employees submitted<small>Everest Group</small></dd></div>
        <div data-r><dt>1,121</dt><dd>of 5,179 who submitted chose a paid add-on<small>Zepto</small></dd></div>
        <div data-r><dt>485</dt><dd>of 544 who submitted added parents or in-laws<small>Everest Group</small></dd></div>
      </dl></div></section>`;

  /* problem | approach */
  const s1c = "";

  /* 02 why */
  const s2 = `<section class="x-s" id="why"><div class="wrap">
      ${H("02", "The why", "A year of family cover, decided on one long page of tables", "What the original portal asked of employees, and the problem that follows.")}
      ${bl("why", 0, "The original portal", "Observed")}
      <div class="x-panel x-why" data-r>
        <figure class="ed-annot">${win(`<div class="ed-port" tabindex="0" aria-label="Original portal, scrollable"><div class="ed-annot-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables for each plan, a block of notes and a Confirm button.")}${PINS.map((p, i) => `<button type="button" class="pin" data-pin="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-label="Issue ${i + 1}: ${esc(p[2])}">${i + 1}</button>`).join("")}</div></div>`)}<figcaption>The original portal. Details blurred. <button type="button" class="x-zbtn" data-zoom="why">Enlarge</button></figcaption></figure>
        <ol class="ed-pins x-issues">${PINS.map((p, i) => `<li data-pin="${i}" tabindex="0" data-cursor="Show"><span class="pin">${i + 1}</span>${p[2]}<a class="x-pin-d" href="#d${p[3]}">→ D${p[3]}</a></li>`).join("")}</ol>
      </div>
      ${bl("why", 1, "The problem")}
      <div class="x-prob-p" data-r>
        <h2 class="x-pbig">Employees had to choose health benefits without an easy way to understand <mark class="x-mk">all the rules behind their choices</mark>.</h2>
        <p class="x-psub">They needed to choose their health cover, add eligible family members and select optional benefits. But each choice could come with different <b>eligibility rules</b>, <b>member limits</b> or <b>dependencies on other selections</b>.</p>
        <p class="x-eye x-p3h">What the original portal showed · seen in the audit</p>
        <ol class="x-p3">
          <li><a href="#f1" data-cursor="See F1"><span>01 · Rule shown at login</span><b>Leave parental cover, a top-up or flex, and you can never re-join. This was bullet 3 of 6 in a login pop-up.</b><em>Finding F1 →</em></a></li>
          <li><a href="#f2" data-cursor="See F2"><span>02 · Price apart from cover</span><b>Each plan’s premium sat in its own column; the only total was at the bottom.</b><em>Finding F2 →</em></a></li>
          <li><a href="#f3" data-cursor="See F3"><span>03 · Family entered twice</span><b>Parents entered under the parental plan were entered again under its top-up.</b><em>Finding F3 →</em></a></li>
        </ol>
        <p class="x-p3n"><b>Also designed for, from the PRD rather than the audit:</b> member limits, flex that needs a top-up, and rules that differ by company.</p>
      </div>
      <div class="x-gl" data-r><p class="x-eye">The terms, in plain words</p><dl>${[["Sum insured", "The most a policy pays out in a year, e.g. ₹5,00,000."], ["Floater", "One sum insured shared by everyone on the policy, not a separate amount each."], ["Dependant", "A family member covered under the employee’s policy."], ["Top-up", "Extra cover on top of the base sum insured, at an extra premium."], ["Premium", "The yearly price of a policy or add-on."], ["Flex benefit", "An optional add-on to the base policy, like doubling the room-rent limit, priced on its own."], ["Lock-in", "A rule that once you leave a cover, you can’t re-join it."]].map(t => `<div><dt>${t[0]}</dt><dd>${t[1]}</dd></div>`).join("")}</dl></div>
      <div class="x-hmw2" data-r><p class="x-eye">The design challenge</p><p>Make these rules clear at the moment of choice, so employees could complete enrolment with a clear understanding of what they were selecting.</p></div>
      <div class="x-appr" data-r><p class="x-eye">The approach</p><p>Bring each <b class="x-hl">rule</b>, <b class="x-hl">limit</b> and <b class="x-hl">price</b> to the choice it affects, in one flow that every client company configures.</p></div>
    </div></section>`;

  /* 03 how: band with a white panel */
  const s3 = `<section class="x-s x-band" id="how"><div class="wrap">
      ${H("03", "The how", "What the audit found, and what each finding led to", "A screen-by-screen review of the original portal, checked against the PRD’s rules. These findings are qualitative: no interviews, usability tests or support-ticket analysis were run. The enrolment reports are quantitative, and sit in The numbers.")}
      ${bl("how", 0, "Findings: evidence, observation, why it mattered, decision", "Observed")}
      <div class="x-panel x-white" data-r>${tabs("finds", "6000", F.map((f, i) => ({ k: `F${i + 1}`, l: f.h, c: `<div class="ed-find" id="f${i + 1}"><div><p class="x-k">Evidence · original portal</p>${shot(f.e, f.a, "", "x-zm")}</div><dl class="ed-efi-r x-fd"><div><dt>Evidence</dt><dd>${f.ev}</dd></div><div><dt>Observation</dt><dd>${f.o}</dd></div><div><dt>Why it mattered</dt><dd>${f.m}</dd></div><div><dt>Led to</dt><dd><a href="#d${f.d}">D${f.d} · ${f.i}</a></dd></div></dl></div>` })))}</div>
    </div></section>`;


  /* 04 the process */
  const JSTEPS = ["Confirm details", "Base policy", "Dependants", "Optional & flex", "Review"];
  const RULES = [
    { r: "Leave parental cover, a top-up or flex, and you can never re-join", q: "Whether to keep cover for parents", w: 0, s: "Its own confirmation on the welcome page, before any cover is chosen, with the full wording behind View condition. Save and proceed stays off until it’s ticked.", e: "Original portal pop-up, the client’s policy wording · PRD §2.7, declarations per section", st: ["Design file", "Prototype"], im: "fg16-welcome2.jpg", b: [[6.5, 62.6, 46, 5.5]] },
    { r: "Only relations the policy covers can be added, and each relation only once", q: "Who to add to the policy", w: 2, s: "Each policy lists its eligible relations. The Relation dropdown offers only those, and drops one once it’s used.", e: "PRD §2.5 · base policy and parental policy dependants", st: ["PRD", "Design file", "Prototype"], im: "fg16-members.jpg", b: [[11, 40.5, 18.5, 14.5]] },
    { r: "Each policy has a member limit: self plus 3, 5 or 7", q: "How many family members to cover", w: 2, s: "A live count, “Members: 2 of 3 added”. At the limit, Add Another Member turns off and says why.", e: "PRD §2.5 · max dependants, an added-vs-max counter, Add disabled at the limit", st: ["PRD", "Design file", "Prototype"], im: "fg16-members.jpg", b: [[79.5, 8, 11.5, 3.2], [9.4, 66, 14.8, 5]] },
    { r: "Top-up members come from the base policy and can’t be added or removed there", q: "Whether to add a top-up, knowing who it covers", w: 1, s: "Beside the top-up choice: the top-up covers the same members as base, and they can’t be added or removed there. Review lists them on both rows.", e: "PRD §2.5 · top-up: “You can’t add or remove base policy dependents in top-up policy”", st: ["PRD", "Prototype"], im: "", b: [] },
    { r: "A top-up changes total cover and the premium", q: "How much extra cover to buy", w: 1, s: "A slider, Nil to 5 Lac, with coverage and premium beside it, then Base + Top Up = Total Coverage.", e: "PRD §2.5 · sum insured shown as Base (x) + Top-up (y); the premium changes with it", st: ["PRD", "Design file", "Prototype"], im: "fg16-topup2.jpg", b: [[7.5, 37.5, 82, 24.5], [5.5, 67.5, 89, 15.5]] },
    { r: "Integrated flex depends on a top-up", q: "Whether to add flex benefits", w: 3, s: "Without a top-up the section reads “Add top up to unlock flex” and its toggles are off. With one, each option can be chosen at its price.", e: "", st: ["PRD", "Design file", "Prototype"], im: "fg16-flexlock.jpg", b: [[10.5, 13, 16.5, 3.8], [85.5, 23, 5.5, 52]] },
    { r: "The total premium updates with every choice", q: "What it all costs", w: -1, s: "A sticky Total Premium, yearly, in the footer of every step; selecting it opens Sum insured details.", e: "PRD §2.5 · premium summary, a sticky component across the portal", st: ["PRD", "Design file", "Prototype"], im: "fg16-flexlock.jpg", b: [[70, 92.5, 23.5, 5.5]] },
    { r: "Choices are reviewed before final submission", q: "Whether everything is right before submitting", w: 4, s: "A summary of every policy, who it covers, cover and premium. Each row has Edit, and Submit ends on a summary.", e: "PRD §2.6 · review & submit", st: ["PRD", "Design file", "Prototype"], im: "j-review.jpg", b: [[68.5, 1, 31, 98]] },
    { r: "Relations, limits, plans and dependencies differ by company", q: "None directly: each employee sees only their company’s set-up", w: -1, s: "One set of steps. Each policy card states who it covers and how many, from configuration.", e: "PRD abstract and §2.4–2.5 · personalisation module, configured per company", st: ["PRD", "Design file"], im: "fg16-optional.jpg", b: [[8.5, 21, 86, 8], [8.5, 54, 86, 8]] }];
  const stp = t => `<em class="ed-st ed-st-${t.toLowerCase().replace(/\s+/g, "")}">${t}</em>`;
  const SIGN = [["Sign in", "pr-signin", "Username and password, with Forgot Password on the same screen."], ["One-time code", "pr-otp", "A code sent to the masked phone and email, with Resend."], ["Wrong code", "pr-otp-error", "The error sits under the boxes it’s about, and Resend stays one tap away."], ["Set new password", "pr-newpass", "First login, or after a reset."]];
  const AUD = [
    { t: "Rules sat far from the choices", ev: "The login pop-up and the notes block above Confirm", x: "Lock-in and exit rules in a block of notes above Confirm.", b: [[1, 76, 98, 22]], o: "Lock-in and exit rules lived in a login pop-up and a block of notes above Confirm.", p: "Put each rule at the step it governs", u: "The lock-in gets its own confirmation, before any cover is chosen.", before: "img/op16-popup.jpg", bc: "The lock-in, bullet 3 of 6 at login", after: "img/fg16-welcome2.jpg", ac: "Confirmed on its own" },
    { t: "Cost appeared apart from cover", ev: "The premium column of each plan, and the single total", x: "Each plan’s premium in its own column; one total near the end.", b: [[50, 29.6, 31, 4], [64.5, 36.5, 17.5, 5.5], [48, 73.9, 50, 2.6]], o: "Each premium sat in its own table; the total appeared once, after every choice.", p: "Show cover and price together", u: "Base + top-up = total cover, with the premium beside the slider.", before: "img/op16-cost3.jpg", bc: "Separate tables, separate premiums", after: "img/fg16-topup2.jpg", ac: "One panel, with the total" },
    { t: "The same family, entered twice", ev: "The parental plan’s member rows, and its super top-up’s", x: "Parents typed under the parental plan, then again under its top-up.", b: [[1, 25.8, 98, 3.6], [1, 41.6, 98, 4.8]], o: "The same parents were entered under the plan and again under its top-up.", p: "Enter family once, and offer only who the policy covers", u: "One dependants list of covered relations, counted against the limit; the top-up covers the same members.", before: "img/op16-family2.jpg", bc: "The same parents, twice", after: "img/fg16-members.jpg", ac: "One list, counted 2 of 3" }];
  const PATH = [["Confirm details", "D1 · lock-in confirmed first"], ["Base policy", "D2 · cover and price together"], ["Dependants", "D3 · covered relations, 2 of 3"], ["Optional & flex", "D4 · flex locked without a top-up"], ["Review", "Every premium in one breakdown"]];
  const sP = `<section class="x-s" id="process"><div class="wrap">
      ${H("04", "The process", "How the rules became screens", "First, every policy rule was mapped to the step where it applies. Then each step got one decision, the screens were refined, and the steps were joined into one journey.")}
      ${bl("process", 0, "Map every rule to the step it governs")}
      <p class="x-rx-key">Each rule, the decision it affects, the step where it applies, and how the screen handles it. Select a rule to see it on screen.</p>
      <div class="x-rx">
        <ol class="x-rx-l">${RULES.map((r, i) => `<li class="x-rx-r" data-k="${i}"><p class="x-rx-k"><span>R${i + 1}</span><em>${r.w < 0 ? "Every step" : `${r.w + 1} · ${JSTEPS[r.w]}`}</em></p>
          <button type="button" class="x-rx-t" aria-controls="rx-v" data-cursor="Show">${r.r}</button>
          <dl><div><dt>Employee decision</dt><dd>${r.q}</dd></div><div><dt>Design response</dt><dd>${r.s}</dd></div></dl></li>`).join("")}</ol>
        <aside class="x-rx-v" id="rx-v" aria-label="The rule on screen"><div class="x-rx-sticky">
          <ol class="x-rx-j" aria-hidden="true">${JSTEPS.map((t, i) => `<li data-s="${i}"><span>${i + 1}</span>${t}</li>`).join("")}</ol>
          <div class="mk-win"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="x-rx-stage">${RULES.map((r, i) => r.im ? `<div class="x-rx-sh" data-k="${i}">${img("img/" + r.im, "Redesign screen for rule R" + (i + 1) + ": " + r.r)}${r.b.map((b, j) => `<span class="x-hlb" style="left:${b[0]}%;top:${b[1]}%;width:${b[2]}%;height:${b[3]}%;--i:${j}" aria-hidden="true"></span>`).join("")}</div>` : `<div class="x-rx-sh x-rx-none" data-k="${i}"><p><b>Shown beside the top-up choice.</b>Try it in the prototype below: the base policy step, under “Do you want to opt top up?”</p></div>`).join("")}</div></div>
          <p class="x-rx-cap"><b>R1</b>${RULES[0].r}</p></div></aside>
      </div>
      ${bl("process", 1, "One decision per step")}
      <div class="x-cards3" data-r>${[["fg-card-base.jpg", "Base policy", "Sum insured and top-up"], ["fg-card-optional.jpg", "Optional policies", "Parental, in-law, sibling"], ["fg-card-flex.jpg", "Flex benefits", "Standalone flex options"]].map((c, i) => `<figure><div class="x-c3i">${img("img/" + c[0], c[1] + " step card, from the design file")}</div><figcaption><b>${c[1]}</b>${c[2]}</figcaption></figure>`).join(`<span class="x-c3a" aria-hidden="true">→</span>`)}</div>
      <p class="x-note">Each step opens with a card naming the one decision it holds; the cards stack so the reader sees where they are in the journey.</p>
      ${bl("process", 2, "Iterate", "Design file")}
      <div class="x-iter" data-r>${shot("img/pr-early.jpg", "Earlier version of the base policy step: the sum insured and top-up controls in a dark teal panel.", `${tag("Earlier")}Top-up controls in a dark teal panel`)}${shot("img/pr-final.jpg", "Final version: the same controls on a light grey panel, so the slider, coverage and premium read first.", `${tag("Final")}Light panel: slider, coverage and premium lead`)}</div>
      <p class="x-note">Same content, same order. The final drops the heavy panel so the numbers being chosen carry the weight, and adds helper text under “Increase your cover”.</p>
      ${bl("process", 3, "From evidence to journey")}
      <div class="x-ev" id="ev">
        <article class="x-ch" data-ch="1"><p class="x-chn"><span>01</span>Understand the problem</p>
          <h3 class="x-chh">Several connected insurance decisions, made once a year, in a short window.</h3>
          <ol class="x-tasks">${["Confirm details", "Choose cover and a top-up", "Add family", "Add optional policies and flex", "Review and submit"].map((t, i) => `<li style="--i:${i}"><span>${i + 1}</span>${t}</li>`).join("")}</ol>
          <p class="x-chp">Each choice depends on rules, eligibility and cost. In the existing portal, those three were rarely where the choice was made.</p></article>

        <article class="x-ch" data-ch="2"><p class="x-chn"><span>02</span>Investigate the existing portal <em class="ed-st ed-st-observed">Original</em></p>
          <h3 class="x-chh">A screen-by-screen review, checked against the PRD’s rules.</h3>
          <div class="x-aud">
            <ol class="x-aud-l" role="tablist" aria-label="Findings on the original portal">${AUD.map((f, i) => `<li><button type="button" role="tab" aria-selected="${!i}" data-f="${i}" aria-controls="aud-port"><span>F${i + 1}</span><b>${f.t}</b><em>${f.x}</em></button></li>`).join("")}</ol>
            <figure class="x-aud-f">${win(`<div class="x-aud-port" id="aud-port" tabindex="0" aria-label="Original portal, scrollable"><div class="x-aud-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables per plan, a block of notes and a Confirm button.")}${AUD.map((f, i) => f.b.map(bx => `<span class="x-aud-b" data-f="${i}" style="left:${bx[0]}%;top:${bx[1]}%;width:${bx[2]}%;height:${bx[3]}%"><i>F${i + 1}</i></span>`).join("")).join("")}</div></div>`)}<figcaption>Original portal. Select a finding to highlight it. Details blurred. <button type="button" class="x-zbtn" data-zoom="aud">Enlarge</button></figcaption></figure>
          </div></article>

        <article class="x-ch" data-ch="3"><p class="x-chn"><span>03</span>Translate findings into decisions</p>
          <h3 class="x-chh">Evidence, then observation, then the decision and how the interface responds.</h3>
          ${tabs("trans", "9000", AUD.map((f, i) => ({ k: `F${i + 1} → D${i + 1}`, l: f.p, c: `<div class="x-tr"><ol class="x-tr-s x-tr-4"><li><span>Evidence</span>${f.ev}</li><li><span>Observation</span>${f.o}</li><li><span>Decision</span>${f.p}</li><li><span>Interface response</span>${f.u}</li></ol><a class="x-tr-go" href="#d${i + 1}" data-cursor="See D${i + 1}">See the original and the redesign side by side · The design, D${i + 1} <span aria-hidden="true">→</span></a></div>` })))}
          <p class="x-note">D4, one flow configured per company, runs across all three; see The design.</p></article>

        <article class="x-ch" data-ch="4"><p class="x-chn"><span>04</span>Bring the experience together</p>
          <h3 class="x-chh">Each decision lands on one step of a single journey.</h3>
          <div class="x-path" id="xpath"><svg class="x-path-svg" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path class="x-path-bg" d="M20 20 H980"/><path class="x-path-fg" d="M20 20 H980" pathLength="1"/></svg>
            <ol class="x-path-n">
              <li class="pre"><span>–</span><b>Sign-in</b><small>Before enrolment; not rebuilt in the prototype</small></li>
              ${PATH.map((n, i) => `<li><button type="button" data-go="${i}" data-cursor="Try"><span>${i + 1}</span><b>${n[0]}</b><small>${n[1]}</small></button></li>`).join("")}
            </ol></div>
          <p class="x-note">Select a step to open it in the working prototype below. Prices and limits there come from the redesigned screens; names are illustrative.</p></article>
      </div>
    </div></section>`;

  /* 04 design */
  const s4 = `<section class="x-s" id="design"><div class="wrap">
      ${H("05", "The design", "Three findings. Four design decisions.", "D1–D3 each answer one finding; D4, configuration, runs across all three. Drag the handle to compare the original with the redesign.")}
      ${bl("design", 0, "Decisions: original and redesign", "Shipped")}
      <div class="x-panel" data-r>${tabs("decs", "8000", D.map((d, i) => ({ k: `${d.x ? "F1–F3" : d.f} → D${i + 1}`, l: ["Rules first", "Cost beside cover", "Family limits", "Configuration"][i], c: `<article class="ed-dec2" id="d${i + 1}"><p class="ed-dec2-k">${d.x ? "Cross-cutting · supports F1–F3" : "Answers " + d.f}${st("Shipped")}</p><h3>${d.h}</h3>
        <div class="ed-dec2-g"><dl class="x-d3"><div><dt>What needed solving${d.x ? " · PRD" : " · " + d.f}</dt><dd>${d.x ? "Each company sets its own policies, relations, limits and dependencies; the PRD makes them configurable per company." : F[+d.f[1] - 1].o}</dd></div><div><dt>Why this decision</dt><dd><b>${d.d}</b> ${d.w}</dd></div><div><dt>How the interface responds</dt><dd>${d.s}</dd></div></dl><div class="ed-dec2-v">${d.v}</div></div></article>` })))}</div>
    </div></section>`;

  /* 05 experience: the step heading follows the prototype */
  const STEPS = [["Confirm details", "Details arrive pre-filled from HR. The parents’ lock-in can’t be undone, so it’s confirmed here, before any cover is chosen."], ["Base policy", "A top-up adds cover and a premium, so both sit beside the slider, and Base + Top Up = Total updates as it moves. The panel says the top-up covers your base members."], ["Dependants", "Only relations the policy covers are offered, each once, with a live count against the limit. At the limit, Add turns off and says why."], ["Optional & flex", "Each optional policy lists who it covers. Integrated flex needs a top-up, so without one it stays locked and says why."], ["Review", "Every policy, member and premium in one table, each with Edit, so mistakes are fixed before submitting. Submit ends on a summary."]];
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
  const fmt = n => n.toLocaleString("en-IN");
  const dep = (n, d, lab, note = "") => `<div class="x-dep-r"><p><b>${fmt(n)}</b> of ${fmt(d)} ${lab}</p><span class="x-dep-b" role="img" aria-label="${Math.round(n / d * 100)}%" style="--f:${(n / d * 100).toFixed(1)}%"><i></i></span>${note ? `<small>${note}</small>` : ""}</div>`;
  const s6 = `<section class="x-s x-band" id="numbers"><div class="wrap">
      ${H("07", "The numbers", "Who enrolled, and what they chose", "Client context, not the project’s origin: enrolment reports from 2 of the 72 client companies using the portal, each read on its own. Report files dated 30 Sep 2026.")}
      ${ix("numbers", ["By company", "How to read them"])}
      ${bl("numbers", 0, "By company", "Measured")}
      <div class="x-num-g">
        <article class="x-card x-co3" data-r><header><p class="x-co-n">Zepto</p><p class="x-cap">6,247 employees</p></header>
          <div class="x-co3-m">${waffle(5179, 6247)}<div><p class="x-big">82.9%</p><p class="x-cap">submitted their choices</p><p class="x-split"><b>5,179</b> submitted <span>·</span> <b>1,068</b> didn't</p></div></div>
          <div class="x-fact x-dep" data-r><p>What the 5,179 who submitted chose</p>
            ${dep(3102, 5179, "covered at least one family member", "2,077 covered only themselves. The report’s member count is never below 1, so it’s read as including the employee.")}
            ${dep(1121, 5179, "chose at least one paid add-on", "1,631 add-ons in all. Most chosen: personal accident cover for a spouse (583), non-payables fully covered (355), an OPD add-on (290).")}
            <p class="x-cap">Enrolment dates aren’t in this report.</p></div></article>
        <article class="x-card x-co3" data-r><header><p class="x-co-n">Everest Group</p><p class="x-cap">612 employees</p></header>
          <div class="x-co3-m">${waffle(544, 612)}<div><p class="x-big">88.9%</p><p class="x-cap">submitted their choices</p><p class="x-split"><b>544</b> submitted <span>·</span> <b>68</b> didn't</p></div></div>
          <div class="x-fact"><p>Of the 68 who didn't submit</p><div class="x-dots" role="img" aria-label="65 of 68 never logged in">${Array.from({ length: 68 }, (_, i) => `<i class="${i < 65 ? "on" : ""}" style="--i:${i}"></i>`).join("")}</div><p class="x-cap"><b>65</b> never logged in · <b>3</b> logged in but didn't submit</p></div>
          <div class="x-fact x-dep" data-r><p>What the 544 who submitted chose</p>
            ${dep(504, 544, "added at least one dependant", "1,314 dependants in all, across every plan.")}
            ${dep(485, 544, "added parents or parents-in-law", "To a ₹2,00,000 plan that, in this report, covers only parents and in-laws. 131 of them also added its top-up.")}
            ${dep(70, 544, "added a top-up to their own cover", "3 Lac: 22 · 5 Lac: 23 · 7 Lac: 25.")}
            <p class="x-cap">Enrolments timestamped 15–30 Sep 2026.</p></div></article>
      </div>
      ${bl("numbers", 1, "How to read them")}
      <div class="x-card x-read" data-r><ul><li>Shares are of employees who submitted. The reports don’t say who was eligible for each plan, so these aren’t uptake rates.</li><li>Two of 72 companies, read separately. Zepto’s report counts premium per plan, Everest Group’s counts sum insured per person, so the two aren’t compared.</li><li>Observed, with no pre-redesign baseline: not the redesign’s impact. A count, high or low, doesn’t show whether a choice was easy.</li><li>Non-submission shows enrolment wasn’t completed, not why.</li><li>The reports name plans by their own titles and codes, not as “optional policy” or “flex”, so plans are listed as the reports name them. Which ones were flex benefits isn’t recorded.</li></ul>
        <p class="x-foot">Counting. Zepto: one row per employee, 6,247 IDs, no duplicates; an add-on counts when it carries a premium, so a free one wouldn’t appear. Everest Group: one row per covered person; 117 repeated rows (same employee, person, birth date and relation) removed, then counted per employee. <b>Measure next:</b> step-level drop-off, time to complete, eligibility errors, support queries.</p></div>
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
