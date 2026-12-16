  /* ================= PAGE · v19: sticky section rail, labelled blocks, evidence → decision → product ================= */
  const pad = n => String(n).padStart(2, "0");
  const img = (src, alt) => `<img src="${src}" alt="${esc(alt)}" loading="lazy" draggable="false">`;
  const win = inner => `<div class="mk-plate"><div class="mk-win"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div>${inner}</div></div>`;
  const shot = (src, alt, cap, cls = "") => `<figure class="ed-shot ${cls}">${win(`<div class="ed-fr">${img(src, alt)}</div>`)}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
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

  /* 01 overview: the product is the hero */
  const s1 = `<section class="ed-s ed-over ed-hero2" id="overview"><div class="wrap">
      <p class="ed-k ed-hk" data-h="meta"><span>01</span>Overview<em class="ed-rt">4 min read</em></p>
      <h1 class="ed-hx" aria-label="Pre-Enrolment Portal: where employees choose health cover for their whole family, once a year.">
        <span class="ln"><span data-h="line">Pre-Enrolment Portal,</span></span>
        <span class="ln"><span data-h="line">where employees choose <mark class="pill p1">health cover</mark></span></span>
        <span class="ln"><span data-h="line">for <mark class="pill p2">their whole family</mark>, once a year.</span></span>
        <svg class="ed-scribble" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"><path d="M8 26 C 90 18, 150 30, 230 22 S 330 12, 390 24 C 430 31, 470 18, 520 20 S 580 22, 594 16"/><path d="M180 33 C 260 27, 330 34, 420 29"/></svg>
      </h1>
      <div class="ed-fan" aria-label="The redesigned step cards, from the Figma file">
        ${[["fg-card-base.jpg", "Base Policy step card", 1], ["fg-card-optional.jpg", "Optional Policies step card", 3], ["fg-card-flex.jpg", "Flex Benefits step card", 3]].map((c, i) => `<button type="button" class="ed-card c${i}" data-go="${c[2]}" aria-label="${c[1]}: open this step in the prototype">${img("img/" + c[0], c[1])}</button>`).join("")}
      </div>
      <p class="ed-hint" data-h="copy">The redesigned step cards. Click one to open that step in the prototype.</p>
      <p class="ed-intro2" data-h="copy">In a short enrolment window, employees confirm their details, pick a sum insured and top-up, add dependants, choose optional policies and submit. The redesign brings each rule, limit and cost to the choice it affects.</p>
      <dl class="ed-cells" data-h="copy"><div><dt>Role</dt><dd>Product designer</dd></div><div><dt>Team</dt><dd>2 PMs, engineering</dd></div><div><dt>Client</dt><dd>Bajaj Finserv Health · Vidal Health TPA</dd></div><div><dt>Scope</dt><dd>Sign-in to review, 74+ companies</dd></div></dl>
      <div class="ed-stats" aria-label="The numbers, in short">
        <div class="ed-stats-h"><p class="ed-k">The numbers, in short</p><a class="ed-stats-l" href="#numbers">Full figures and method</a></div>
        <dl class="ed-stats-g">
          <div><dt>82.9%</dt><dd>of 6,247 employees submitted their choices<span class="ed-mini" style="--f:82.9%"></span><small>Zepto</small></dd></div>
          <div><dt>88.9%</dt><dd>of 612 employees submitted their choices<span class="ed-mini" style="--f:88.9%"></span><small>Everest Group</small></dd></div>
          <div><dt>14,294</dt><dd>family members declared across 6,247 enrolments<small>Zepto</small></dd></div>
          <div><dt>65 of 68</dt><dd>employees who didn't submit had never logged in<small>Everest Group</small></dd></div>
        </dl>
        <p class="ed-note">Client enrolment reports, 30 Sep 2026. Observed figures, not a measure of the redesign's impact.</p></div>
    </div></section>`;

  /* 02 the why: measured → observed → problem */
  const PINS = [[52, 25, "The same wall of tables, per plan"], [58, 31, "Cover and price in separate columns"], [22, 44, "Family re-entered under each plan"], [38, 86, "Lock-in rules buried above Confirm"]];
  const s2 = sec("why", "", rail("why", "02", "The why", ["The original portal", "Problem statement"]),
    intro("A year of family cover, decided on one long page of tables.", "Employees make several connected insurance choices in a short window. The original portal showed every plan, rule and price at once, and none of them where the choice was made.")
    + block("why", 0, "The original portal", `<div class="ed-why-g">
        <figure class="ed-annot"><div class="mk-plate"><div class="mk-win"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="ed-port" tabindex="0" aria-label="Original portal, scrollable"><div class="ed-annot-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables for each plan, a block of notes and a Confirm button.")}${PINS.map((p, i) => `<button type="button" class="pin" data-pin="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-label="Issue ${i + 1}: ${esc(p[2])}">${i + 1}</button>`).join("")}</div></div></div></div><figcaption>Screen-by-screen review of the original portal. Details blurred.</figcaption></figure>
        <ol class="ed-pins">${PINS.map((p, i) => `<li data-pin="${i}" tabindex="0"><span class="pin">${i + 1}</span>${p[2]}</li>`).join("")}</ol></div>`, "Observed")
    + block("why", 1, "Problem statement", `<p class="ed-bridge">Every rule, eligibility condition and cost was on the page, but far from the decision it affected. That defines the problem.</p>
        <div class="ed-problem"><p class="ed-problem-t">Employees needed to make important insurance decisions, but <a class="mk" href="#f1" data-f="1">policy rules</a>, <a class="mk" href="#f3" data-f="3">eligibility requirements</a> and <a class="mk" href="#f2" data-f="2">financial implications</a> needed to be easier to understand and act on.</p>
        <div class="ed-hmw"><p class="ed-k">How might we</p><p>make employee pre-enrolment easier to understand and complete, while helping employees make informed coverage decisions?</p></div></div>`)
    + nx("how", "03 The how", "What exactly went wrong in the old portal"));

  /* 03 the how: evidence → observation → implication */
  const F = [
    { h: "Rules sat far from the choices", e: "img/old-notes.png", a: "Old portal notes: lock-in, exit and premium rules listed in a block above the Confirm button.", o: "Lock-in and exit rules lived in a login pop-up and a block of notes above Confirm, away from the choices they govern.", i: "Put each rule at the step it governs." },
    { h: "Cost appeared only at the end", e: "img/old-total.png", a: "Old portal: one Total Premium line at the bottom of the page.", o: "Each plan's premium sat in its own table; the total appeared once, at the bottom, after every choice.", i: "Show cover and price beside each choice." },
    { h: "Eligibility varied, and wasn't shown", e: "img/old-family.png", a: "Old portal: a family member re-entered as a row under a plan.", o: "Family was re-entered under each plan, and who could be covered changed by company and policy.", i: "Drive eligibility from configuration, in one family step." }];
  const s3 = sec("how", "", rail("how", "03", "The how", ["Method", ...F.map((f, i) => ({ t: `F${i + 1} · ${["Rules", "Cost", "Eligibility"][i]}`, p: `finds-p${i}` }))]),
    intro("What went wrong in the old portal: three findings.", "Each finding links one piece of evidence to what it means for the design.")
    + block("how", 0, "Method", `<ol class="ed-method"><li><b>Enrolment data</b>MIS reports from client companies</li><li><b>Portal review</b>The original journey, screen by screen</li><li><b>PRD</b>Policy, eligibility and premium rules</li></ol>
        <p class="ed-note">Not done: user interviews or usability tests.</p>`)
    + block("how", 1, "Findings", tabs("finds", "6000", F.map((f, i) => ({ k: `F${i + 1}`, l: f.h, c: `<div class="ed-find" id="f${i + 1}">${shot(f.e, f.a)}<div class="ed-efi-r"><p class="ed-obs">${f.o}</p><p class="ed-impl">${f.i}</p></div></div>` }))), "Observed")
    + nx("design", "04 The design", "How each finding became a design decision"));

  /* 04 the design: original → problem → decision → redesign → why · status */
  const D = [
    { f: "F1", h: "Show the lock-in rule before anyone chooses cover", p: "The lock-in was one of six red bullets in a login pop-up.", d: "Give it its own confirmation on the welcome page, before any cover is chosen.", w: "It's the one choice that can't be undone, so it's read deliberately, first.",
      v: `<div class="ed-ba">${shot("img/compare-before.png", "The original login pop-up of six rules.", `${tag("Original")}Six rules at login`)}${shot("img/fg-welcome.jpg", "Redesigned welcome page: personal details, a short disclaimer and the lock-in confirmation before Save and proceed.", `${tag("Redesign")}Lock-in confirmed on its own`)}</div>` },
    { f: "F2", h: "Show cover and premium side by side", p: "Sum insured, top-up, deductible and premium sat in separate table columns.", d: "One panel: base + top-up = total cover, with the premium beside the slider.", w: "Employees see what a top-up adds and costs at the moment they choose it.",
      v: `<div class="ed-sum ed-asm" aria-label="From the shipped screen: ₹5L base plus ₹3L top-up equals ₹8L total cover, ₹4,500 premium."><span><b>₹5L</b>base</span><i>+</i><span><b>₹3L</b>top-up</span><i>=</i><span class="t"><b>₹8L</b>cover</span><span class="p"><b>₹4,500</b>premium</span></div>
        <div class="ed-ba">${shot("img/old-cost.png", "Original: cover, top-up, deductible and premium in separate tables.", `${tag("Original")}Four columns, four tables`)}${shot("img/fg-topup.jpg", "Redesign: the top-up slider with coverage and premium beside it, and base + top-up = total coverage.", `${tag("Redesign")}One panel`)}</div>` },
    { f: "F3", h: "Only offer family members the policy covers", p: "Family was re-entered under each plan, with no limit shown.", d: "One dependants list offering only covered relations, counted against the limit.", w: "The limit is visible before it's hit, not discovered at submission.",
      v: `<div class="ed-ba">${shot("img/old-dup.png", "Original: parents listed again under the top-up.", `${tag("Original")}The same family, twice`)}${shot("img/fg-members.jpg", "Redesign: add dependants, with eligible relations offered and Members: 2 of 3 added.", `${tag("Redesign")}One list, 2 of 3`)}</div>` },
    { f: "F1–F3", x: 1, h: "One flow that adapts to each company's rules", p: "74+ companies, each with its own policies, relations and dependencies.", d: "One set of steps; each difference is a setting, and dependencies are stated, like flex staying locked until a top-up is chosen.", w: "Employees get predictable steps; the team maintains one product.",
      v: `<div class="ed-logic ed-asm" aria-label="If a top-up is selected, integrated flex unlocks; if not, it stays locked with the message Add top up to unlock flex."><span class="q">Top-up?</span><span><i class="y">Yes</i>Flex unlocks</span><span><i class="n">No</i>“Add top up to unlock flex”</span></div>
        <div class="ed-ba">${shot("img/fg-flexlock.jpg", "Redesign: integrated flex options, locked with Add top up to unlock flex.", `${tag("Shipped")}Dependency stated`)}${shot("img/fg-optional.jpg", "Redesign: parental, parent-in-law and sibling policies, each listing its eligible relations.", `${tag("Shipped")}Eligibility per policy`)}</div>` }];
  const s4 = sec("design", "ed-design", rail("design", "04", "The design", D.map((d, i) => ({ t: `D${i + 1} · ${["Rules", "Cost", "Family", "Configuration"][i]}`, p: `decs-p${i}` }))),
    intro("Four design decisions, each tied to a finding.", "Three answer one finding each; the fourth, configuration, runs across all three.")
    + block("design", 0, "Decisions", tabs("decs", "seq", D.map((d, i) => ({ k: `D${i + 1}`, l: ["Rules first", "Cost beside cover", "Family limits", "Configuration"][i], c: `<article class="ed-dec2" id="d${i + 1}"><p class="ed-dec2-k">${d.x ? "Cross-cutting · supports F1–F3" : "Answers " + d.f}${st("Shipped")}</p><h3>${d.h}</h3>
        <div class="ed-dec2-g"><dl><div><dt>Decision</dt><dd>${d.d}</dd></div><div><dt>Why it fits</dt><dd>${d.w}</dd></div></dl><div class="ed-dec2-v">${d.v}</div></div></article>` }))))
    + nx("experience", "05 The final experience", "See all four decisions working together"));

  /* 05 the final experience: rail becomes the journey + live summary */
  const STG = ["Confirm details", "Base policy", "Dependants", "Optional & flex", "Review"];
  const MAP = [["Sign in", "–"], ["Confirm details", "1"], ["Base policy", "2"], ["Dependants", "3"], ["Optional policies", "4"], ["Flex benefits", "4"], ["Review", "5"]];
  const J = [["Sign in", "img/real-login.png", "Screen only"], ["Confirm details", "img/j-details.jpg", "Stage 1"], ["Base policy", "img/j-cover.jpg", "Stage 2"], ["Dependants", "img/j-family.jpg", "Stage 3"], ["Optional policies", "img/j-extras.jpg", "Stage 4"], ["Flex benefits", "img/real-flex.png", "Stage 4"], ["Review", "img/j-review.jpg", "Stage 5"]];
  const journey = `<ol class="ed-jr" aria-label="Prototype stages">${STG.map((t, i) => `<li><button type="button" data-go="${i}"><span>${i + 1}</span>${t}</button></li>`).join("")}</ol>
      <div class="ed-sel" aria-label="Your selection, live"><div class="ed-sel-cov"><span>Total cover</span><b class="selCov">₹8,00,000</b></div>
        <div class="ed-sel-row"><span>Members</span><ul class="selMem chips"></ul></div><div class="ed-sel-row"><span>Extras</span><ul class="selExt chips"></ul></div>
        <div class="ed-sel-prem"><span>Total premium</span><b class="selPrem">₹4,500</b><small class="selPend" hidden>+ top-up rate not in the source screens</small></div></div>`;
  const s5 = sec("experience", "ed-final", rail("experience", "05", "The final experience", [], journey),
    intro("The redesigned enrolment flow, working.", "All four decisions in one flow: five stages from confirming details to review. Sign-in isn't rebuilt.")
    + block("experience", 0, "Try it", tabs("xp", "", [{ k: "01", l: "Interactive prototype", c: `<div class="ed-entry"><button type="button" class="ed-go-tour">Watch the guided tour</button><button type="button" class="ed-go-self">Explore it yourself</button></div>
        <div class="ed-tour"><p class="ed-tour-cap" aria-live="polite">The redesigned flow, playing itself.</p><button type="button" class="ed-tour-btn" aria-pressed="false">Pause</button></div>
        <div class="ed-proto"><div class="mk-plate mk-plate-lg"><div class="mk-win"><div class="mk-bar" aria-hidden="true"><i></i><i></i><i></i></div><div class="ed-proto-app" id="tportal-wrap"><span class="ed-cursor" aria-hidden="true"></span></div></div></div></div>
        <p class="ed-note">Illustrative: names and personal details. From the shipped screens: prices, limits and rules. The 2, 4 and 5 Lac top-up rates aren't shown there, so they stay blank.</p>` }, { k: "02", l: "Product film", c: `<div class="ed-film">${win(`<div class="ed-fr"><div class="film-box"><iframe src="img/portal-film.html" title="Pre-Enrolment Portal film: sign-in to review" loading="lazy"></iframe></div></div>`)}<p class="ed-note">Product film with example data.</p></div>` }]), "Interactive")
    + nx("numbers", "06 The numbers", "What the enrolment data shows"));

  /* 06 the numbers: one chart per company, method stated */
  const co = (name, den, sub, non, pct, method, extra) => `<div class="ed-co2"><div class="ed-co2-h"><b>${pct}</b><span>${sub.toLocaleString("en-IN")} of ${den.toLocaleString("en-IN")} employees submitted</span></div>
      <div class="ed-bar-t dk" role="img" aria-label="${name}: ${sub} submitted, ${non} did not submit, of ${den} employees."><span class="a" style="--f:${(sub / den * 100).toFixed(2)}%">${sub.toLocaleString("en-IN")} submitted</span><span class="b">${non.toLocaleString("en-IN")}<span class="w"> didn't</span></span></div>
      <dl class="ed-kv">${extra.map(e => `<div><dt>${e[0]}</dt><dd>${e[1]}</dd></div>`).join("")}<div><dt>Counting</dt><dd>${method}</dd></div></dl></div>`;
  const s6 = sec("numbers", "ed-num", rail("numbers", "06", "The numbers", ["By company", "How to read them"]),
    intro("How many employees completed enrolment.", "Enrolment reports from two client companies, each read on its own. Dated 30 Sep 2026.")
    + block("numbers", 0, "By company", `<div class="ed-co-g"><div><p class="ed-co-n">Zepto</p>${co("Zepto", 6247, 5179, 1068, "82.9%", "One row per employee; no duplicate IDs", [["Members declared", "14,294"], ["Members in submitted enrolments", "12,751 · 2.46 each"]])}</div><div><p class="ed-co-n">Everest Group</p>${co("Everest Group", 612, 544, 68, "88.9%", "One row per member; 117 duplicate rows removed, then counted per employee", [["Non-submitters who never logged in", "65 of 68"], ["Members in submitted enrolments", "1,858 · 3.42 each"]])}</div></div>`, "Measured")
    + block("numbers", 1, "How to read them", `<ul class="ed-read"><li>Observed enrolment, with no pre-redesign baseline: not a measure of the redesign's impact.</li><li>The two companies differ in size, policies and setup, so their rates aren't compared.</li><li>Non-submission shows enrolment wasn't completed; it doesn't show the interface caused it.</li></ul>
        <p class="ed-next"><span>Measure next</span>Step-level drop-off · time to complete · eligibility errors · support queries · the same figures next window</p>`)
    + nx("learned", "07 What I learnt", "What I'd carry into the next project"));

  /* 07 what I learnt: lesson → the design consequence */
  const LS = [["A rule belongs at the decision it governs.", "Next time, I'd map every policy rule to its step before drawing a screen."],
    ["Price is part of the choice.", "Any option that changes cost should show that cost where it's chosen."],
    ["Show limits before they're hit.", "A limit discovered as an error is a design gap, not a user mistake."],
    ["Variation is a setting, not a screen.", "When every client differs, design the rules engine as carefully as the UI."]];
  const s7 = sec("learned", "ed-learn", rail("learned", "07", "What I learnt", ["Lessons", "Reflection"]),
    intro("Four lessons about designing insurance choices.")
    + block("learned", 0, "Lessons", `<ol class="ed-ls2">${LS.map((l, i) => `<li data-r><span>${pad(i + 1)}</span><h3>${l[0]}</h3><p>${l[1]}</p></li>`).join("")}</ol>`)
    + block("learned", 1, "Reflection", `<p class="ed-reflect">These decisions rest on enrolment data, an interface review and the PRD, not on watching employees enrol. Next window, I'd pair step-level drop-off with sessions observing real enrolments, to test whether rules at the point of choice actually change what people decide.</p>`)
    + `<footer class="ed-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer>`);

  $("#page").innerHTML = s1 + s2 + s3 + s4 + s5 + s6 + s7;
  const NAV = [["Overview", ["overview"]], ["Why", ["why"]], ["How", ["how"]], ["Design", ["design"]], ["Experience", ["experience"]], ["Numbers", ["numbers"]], ["Learnt", ["learned"]]];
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
    jr.forEach((li, i) => { li.classList.toggle("on", i === s.step && !s.submitted); li.classList.toggle("done", i < s.step || s.submitted); const b = $("button", li); if (i === s.step && !s.submitted) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); }); } });
