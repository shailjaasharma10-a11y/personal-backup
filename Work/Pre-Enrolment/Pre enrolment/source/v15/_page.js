  /* ================= PAGE · v15 editorial (Archivo, hairlines, the prototype at the centre) ================= */
  const pad = n => String(n).padStart(2, "0");
  const img = (src, alt) => `<img src="${src}" alt="${esc(alt)}" loading="lazy" draggable="false">`;
  const shot = (src, alt, cap, cls = "") => `<figure class="ed-shot ${cls}"><div class="ed-fr">${img(src, alt)}</div>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  const head = (n, k, h, lede = "") => `<header class="ed-h"><p class="ed-k"><span>${n}</span>${k}</p><div class="ed-h-r"><h2 data-r>${h}</h2>${lede ? `<p class="ed-lede" data-r>${lede}</p>` : ""}</div></header>`;
  const tag = t => `<span class="ed-tag">${t}</span>`;

  /* 01 overview */
  const s1 = `<section class="ed-s ed-over" id="overview"><div class="wrap">
      <p class="ed-k" data-h="meta"><span>01</span>Overview</p>
      <h1 class="ed-h1" data-h="copy">Pre-Enrolment Portal</h1>
      <div class="ed-over-g">
        <p class="ed-one" data-h="copy">Where employees choose health cover for themselves and their family, once a year.</p>
        <p class="ed-intro" data-h="copy">In a short annual window, employees confirm their details, pick a sum insured, add family, choose optional benefits and submit. I redesigned that journey so every rule and cost appears at the choice it affects. <a href="#experience" class="ed-link">Try the prototype</a></p>
      </div>
      <dl class="ed-facts" data-h="copy"><div><dt>Role</dt><dd>Product designer · UX and UI</dd></div><div><dt>Team</dt><dd>2 PMs, engineering</dd></div><div><dt>Client</dt><dd>Bajaj Finserv Health · Vidal Health TPA</dd></div><div><dt>Scale</dt><dd>74+ companies, one portal</dd></div></dl>
      <figure class="ed-hero" data-h="shot"><div class="e-parallax"><div class="ed-fr">${img("img/real-base.png", "The redesigned Base Policy step: eligible relations, sum insured, top-up slider, and base, top-up and total coverage side by side.")}</div></div></figure>
    </div></section>`;

  /* 02 the why */
  const PINS = [[52, 25, "Every plan repeats the same wall of tables."], [58, 31, "Cover, top-up and premium sit in separate columns."], [22, 44, "Family is re-entered under each plan."], [38, 86, "Lock-in rules hide in notes above Confirm."]];
  const s2 = `<section class="ed-s" id="why"><div class="wrap">
      ${head("02", "The why", "Important decisions, hard to read.", "Every year, employees choose insurance for their whole family in a few days. At Zepto, one in six didn't submit.")}
      <div class="ed-bar" data-r role="img" aria-label="Zepto: 6,247 employees; 5,179 submitted (82.9%), 1,068 did not submit.">
        <div class="ed-bar-h"><span>Zepto · 6,247 employees</span><b>82.9% submitted</b></div>
        <div class="ed-bar-t"><span class="a" style="--f:${(5179 / 6247 * 100).toFixed(2)}%">5,179 submitted</span><span class="b">1,068 didn't</span></div>
        <p class="ed-note">The data shows where to look, not why people stopped.</p></div>
      <div class="ed-why-g">
        <figure class="ed-annot" data-r><div class="ed-annot-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables for each plan, a block of notes and a Confirm button.")}${PINS.map((p, i) => `<button type="button" class="pin" data-pin="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-label="Issue ${i + 1}: ${esc(p[2])}">${i + 1}</button>`).join("")}</div><figcaption>The original portal. Company and personal details blurred.</figcaption></figure>
        <div class="ed-why-r"><ol class="ed-pins">${PINS.map((p, i) => `<li data-pin="${i}" tabindex="0"><span class="pin">${i + 1}</span>${p[2]}</li>`).join("")}</ol>
          <div class="ed-ps"><p class="ed-k">Problem</p><p>Employees had to make important insurance decisions, but the policy rules, eligibility and costs behind them were hard to understand and act on.</p></div>
          <div class="ed-ps"><p class="ed-k">How might we</p><p>make pre-enrolment easier to complete, while helping employees make informed coverage decisions?</p></div></div>
      </div>
    </div></section>`;

  /* 03 the how */
  const F = [
    ["Rules arrived before the choices they affected.", "img/compare-before.png", "The login pop-up: six rules in red, the parents' lock-in among them.", "Show each rule at the step it governs."],
    ["Cover and its cost were never in one place.", "img/old-cost.png", "Sum insured, top-up, deductible and premium in separate tables.", "Keep cover, top-up, total and premium together."],
    ["Eligibility changed by company and by policy.", "img/old-dup.png", "The same family re-entered under the top-up.", "Drive eligibility from configuration, not separate flows."]];
  const s3 = `<section class="ed-s" id="how"><div class="wrap">
      ${head("03", "The how", "Three sources, three findings.", "I read the Zepto MIS, walked the old journey screen by screen, and mapped the PRD's policy and eligibility rules to where each one met the employee.")}
      <ol class="ed-finds">${F.map((f, i) => `<li class="ed-find" id="f${i + 1}" data-r><p class="ed-fn">F${i + 1}</p><h3>${f[0]}</h3>${shot(f[1], f[2], f[2])}<p class="ed-impl"><span>So</span>${f[3]}</p></li>`).join("")}</ol>
      <p class="ed-src">Sources: Zepto enrolment report (30 Sep 2026), the old portal and the PRD. No user interviews or usability tests were run.</p>
    </div></section>`;

  /* 04 the design */
  const D = [
    { f: 1, h: "Conditions before choices", p: "The lock-in rule was one bullet in a login pop-up.", r: "It gets its own checkbox on the welcome page, confirmed before any cover is picked.", w: "The one choice that can't be undone is read first.",
      v: `<div class="ed-ba">${shot("img/compare-before.png", "The original pop-up of six rules.", `${tag("Before")}Six rules at login`)}${shot("img/real-consent.png", "The shipped welcome page with the lock-in checkbox.", `${tag("After")}Lock-in confirmed on its own`)}</div>` },
    { f: 2, h: "Cover and cost, together", p: "Sum insured, top-up and premium lived in separate tables.", r: "Base, top-up and total sit side by side and move with the slider, the premium beside them.", w: "You see what a top-up adds, and costs, where you choose it.",
      v: `<div class="ed-sum" aria-label="From the shipped screen: ₹5L base plus ₹3L top-up equals ₹8L total cover, ₹4,500 premium."><span><b>₹5L</b>base</span><i>+</i><span><b>₹3L</b>top-up</span><i>=</i><span class="t"><b>₹8L</b>total cover</span><span class="p"><b>₹4,500</b>premium</span></div>
        <div class="ed-ba">${shot("img/old-cost.png", "Old: cover, top-up, deductible and premium in separate tables.", `${tag("Before")}Four tables`)}${shot("img/real-topup.png", "New: coverage and premium move together with the top-up.", `${tag("After")}One panel, moving together`)}</div>` },
    { f: 3, h: "Eligibility built into the family step", p: "Family was re-entered under each plan, with no limit shown.", r: "Only relations this policy covers are offered, with a live count against the member limit.", w: "Nobody discovers a rule by breaking it.",
      v: `<div class="ed-ba">${shot("img/old-dup.png", "Old: parents listed again under the top-up.", `${tag("Before")}The same family, twice`)}${shot("img/real-members.png", "New: add dependants with Members: 2 of 3 added.", `${tag("After")}One list, counted against the limit`)}</div>` },
    { f: 3, h: "One journey, configured per company", p: "74+ companies, each with its own policies and dependencies.", r: "Every difference is a setting. Flex stays visible but locked until a top-up is chosen, with the reason.", w: "The steps stay predictable while each employer's rules change.",
      v: `<div class="ed-logic" aria-label="If a top-up is selected, integrated flex unlocks; if not, it stays locked with the message Add top up to unlock flex."><span class="q">Top-up selected?</span><span><i class="y">Yes</i>Integrated flex unlocks</span><span><i class="n">No</i>Flex stays visible, locked: “Add top up to unlock flex”</span></div>
        <div class="ed-ba">${shot("img/real-flexlock.png", "Shipped: integrated flex locked until a top-up is added.", `${tag("Shipped")}The dependency, stated`)}${shot("img/real-optional.png", "Shipped: each optional policy lists its eligible relations.", `${tag("Shipped")}Eligibility per policy`)}</div>` }];
  const s4 = `<section class="ed-s ed-design" id="design"><div class="wrap">
      ${head("04", "The design", "Four decisions, each tied to a finding.")}
      <div class="ed-swap" data-r data-mode="old" role="group" aria-label="Compare the original portal with the redesign">
        <div class="ed-swap-tabs" role="tablist" aria-label="Portal version"><button type="button" role="tab" aria-selected="true" data-v="old">Original portal</button><button type="button" role="tab" aria-selected="false" data-v="new">Redesign</button><span class="ind" aria-hidden="true"></span></div>
        <div class="ed-swap-stage"><div class="ed-swap-old">${img("img/old-portal.png", "The original portal: every plan as a long block of tables.")}</div><div class="ed-swap-new">${img("img/real-base.png", "The redesigned base policy step.")}</div></div>
        <p class="ed-swap-cap"><span class="o">One long page of tables, rules at the end.</span><span class="n">One decision per step, its rules and cost beside it.</span></p></div>
      <div class="ed-dec-wrap">
        <aside class="ed-rail" aria-hidden="true"><p class="ed-k">Finding → decision</p>${F.map((f, i) => `<p class="ed-rail-f" data-f="${i + 1}"><b>F${i + 1}</b>${f[0]}</p>`).join("")}<span class="ed-rail-p"><i></i></span></aside>
        <div class="ed-decs">${D.map((d, i) => `<article class="ed-dec" data-f="${d.f}" id="d${i + 1}"><div class="ed-dec-t" data-r><p class="ed-dn">${pad(i + 1)} <a href="#f${d.f}">answers F${d.f}</a></p><h3>${d.h}</h3>
            <dl><div><dt>Problem</dt><dd>${d.p}</dd></div><div><dt>Change</dt><dd>${d.r}</dd></div><div><dt>Why</dt><dd>${d.w}</dd></div></dl></div>
          <div class="ed-dec-v" data-r>${d.v}</div></article>`).join("")}</div>
      </div>
    </div></section>`;

  /* 05 the final experience: the working prototype first */
  const J = [["Sign in", "img/real-login.png", "Username and password, then a one-time code."],
    ["Confirm details", "img/j-details.jpg", "Pre-filled from HR; the lock-in confirmed first."],
    ["Base policy", "img/j-cover.jpg", "A top-up shows its cover and premium as you slide."],
    ["Dependants", "img/j-family.jpg", "Eligible relations only, counted against the limit."],
    ["Optional policies", "img/j-extras.jpg", "Each policy lists who it covers before opting in."],
    ["Flex benefits", "img/real-flex.png", "Members and sum insured per option."],
    ["Review", "img/j-review.jpg", "Every member, policy and premium in one breakdown."]];
  const TRY = [["Confirm the lock-in", "Save and proceed stays disabled until you do.", 0], ["Slide the top-up", "Cover and premium move together.", 1], ["Fill the family", "At 3 of 3, adding stops and says why.", 2], ["Switch the top-up off", "Then open extras: flex locks, with the reason.", 1]];
  const s5 = `<section class="ed-s ed-final" id="experience"><div class="wrap">
      ${head("05", "The final experience", "Use it, don't just look at it.", "The redesigned flow, rebuilt with the shipped screens' rules and only the prices they show.")}
      <div class="ed-proto" data-r>
        <div class="ed-proto-app" id="tportal-wrap"></div>
        <aside class="ed-sel" aria-label="Your selection, live">
          <p class="ed-k">Your selection</p>
          <div class="ed-sel-cov"><span>Total cover</span><b class="selCov">₹8,00,000</b></div>
          <div class="ed-sel-row"><span>Members</span><ul class="selMem chips"></ul></div>
          <div class="ed-sel-row"><span>Extras</span><ul class="selExt chips"></ul></div>
          <div class="ed-sel-prem"><span>Total premium</span><b class="selPrem">₹4,500</b><small class="selPend" hidden>+ top-up rate not in the source screens</small></div>
          <ol class="ed-try">${TRY.map((t, i) => `<li><button type="button" data-go="${t[2]}"><b>${t[0]}</b>${t[1]}</button></li>`).join("")}</ol>
        </aside>
      </div>
      <p class="ed-src">Prototype data: ₹5,00,000 base at ₹0, 3 Lac top-up at ₹4,500, flex at ₹2,613 and ₹6,104 and a three-member limit, all from the shipped screens. The 2, 4 and 5 Lac top-up rates aren't shown in them, so they stay blank. Names are placeholders.</p>
      <div class="ed-strip-h"><p class="ed-k">The shipped screens</p><ol class="ed-flow">${J.map((j, i) => `<li><span>${pad(i + 1)}</span>${j[0]}</li>`).join("")}</ol></div>
      <div class="ed-strip" tabindex="0" role="region" aria-label="Shipped screens, scroll sideways">${J.map((j, i) => `<figure class="ed-scr">${`<div class="ed-fr">${img(j[1], j[0] + ": " + j[2])}</div>`}<figcaption><b>${pad(i + 1)} ${j[0]}</b>${j[2]}</figcaption></figure>`).join("")}</div>
      <div class="ed-film" data-r><div class="ed-film-k"><p class="ed-k">The whole flow, in motion</p><p class="ed-cap">Product film · example data</p></div>
        <div class="ed-fr"><div class="film-box"><iframe src="img/portal-film.html" title="Pre-Enrolment Portal film: sign-in to review" loading="lazy"></iframe></div></div></div>
    </div></section>`;

  /* 06 the numbers: two companies, kept apart */
  const s6 = `<section class="ed-s ed-num" id="numbers"><div class="wrap">
      ${head("06", "The numbers", "Two companies, counted by employee.", "Each dataset is read on its own. Neither has a pre-redesign baseline, so these describe enrolment, not the redesign's impact.")}
      <div class="ed-num-g">
        <article class="ed-co" data-r><p class="ed-k">Zepto · employee-level file</p>
          <p class="ed-big"><b data-count="82.9" data-fmt="pct">82.9%</b><span>of 6,247 employees submitted</span></p>
          <div class="ed-bar-t dk"><span class="a" style="--f:${(5179 / 6247 * 100).toFixed(2)}%">5,179</span><span class="b">1,068</span></div>
          <dl class="ed-kv"><div><dt>Members declared</dt><dd>14,294</dd></div><div><dt>In submitted enrolments</dt><dd>12,751</dd></div><div><dt>Members per submission</dt><dd>2.46</dd></div></dl>
          <p class="ed-cap">One row per employee, no duplicate IDs.</p></article>
        <article class="ed-co" data-r><p class="ed-k">Everest Group · member-level file</p>
          <p class="ed-big"><b data-count="88.9" data-fmt="pct">88.9%</b><span>of 612 employees submitted</span></p>
          <div class="ed-bar-t dk"><span class="a" style="--f:${(544 / 612 * 100).toFixed(2)}%">544</span><span class="b">68</span></div>
          <dl class="ed-kv"><div><dt>Non-submitters who never logged in</dt><dd>65 of 68</dd></div><div><dt>Members in submitted enrolments</dt><dd>1,858</dd></div><div><dt>Members per submission</dt><dd>3.42</dd></div></dl>
          <p class="ed-cap">One row per member: 2,164 rows, 117 exact duplicates removed before counting.</p></article>
      </div>
      <div class="ed-num-f" data-r><p><b>What this suggests, not proves.</b> At Everest, nearly every non-submitter never opened the portal, so reach and reminders matter as much as the screens.</p>
        <p class="ed-next"><span>Measure next</span>Step-level drop-off · time to complete · eligibility errors · support queries · the same figures next window</p></div>
      <p class="ed-src">Enrolment reports of 30 Sep 2026. Company-level only, not platform-wide.</p>
    </div></section>`;

  /* 07 what I learnt */
  const LS = [["Policy rules", "A rule belongs at the decision it governs.", "The lock-in moved from a login pop-up to the step before cover is chosen."],
    ["Benefit selection", "The price is part of the choice.", "Cover, top-up and premium now move together; locked flex says why it's locked."],
    ["Dependants", "Limits should be visible before they're hit.", "Only eligible relations are offered, with a live count against the limit."],
    ["Configurable systems", "Variation is a setting, not a screen.", "One set of steps serves 74+ companies; each difference is configured."]];
  const s7 = `<section class="ed-s ed-learn" id="learned"><div class="wrap">
      ${head("07", "What I learnt", "Four things I'd carry forward.")}
      <ol class="ed-ls">${LS.map((l, i) => `<li data-r><p class="ed-k"><span>${pad(i + 1)}</span>${l[0]}</p><h3>${l[1]}</h3><p>${l[2]}</p></li>`).join("")}</ol>
      <p class="ed-reflect" data-r>Complex benefits aren't hard because there's too much information; they're hard when it arrives at the wrong moment.</p>
      <footer class="ed-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer>
    </div></section>`;

  $("#page").innerHTML = s1 + s2 + s3 + s4 + s5 + s6 + s7;
  const NAV = [["Overview", ["overview"]], ["Why", ["why"]], ["How", ["how"]], ["Design", ["design"]], ["Experience", ["experience"]], ["Numbers", ["numbers"]], ["Learnt", ["learned"]]];
  $("#links").innerHTML = NAV.map(g => `<li><a href="#${g[1][0]}">${g[0]}</a></li>`).join("");

  /* mount the prototype and mirror its state into the selection panel */
  $("#tportal-wrap").innerHTML = portalShell("tportal", ["details", "base", "family", "extra", "review"], "Interactive prototype of the redesigned enrolment flow");
  const selCov = $(".selCov"), selPrem = $(".selPrem"), selPend = $(".selPend"), selMem = $(".selMem"), selExt = $(".selExt");
  function chips(ul, items) {
    const m = MO(), have = $$("li", ul), keep = new Set(items);
    const first = new Map(have.map(li => [li.dataset.k, li.getBoundingClientRect()]));
    have.forEach(li => { if (!keep.has(li.dataset.k)) { if (m) m.animate(li, { opacity: [1, 0], scale: [1, .8] }, { duration: .18 }).then(() => li.remove()); else li.remove(); } });
    items.forEach(k => { let li = have.find(x => x.dataset.k === k); if (li) { ul.appendChild(li); return; } li = document.createElement("li"); li.dataset.k = k; li.textContent = k; ul.appendChild(li); if (m) m.animate(li, { opacity: [0, 1], scale: [.8, 1] }, SNAPPY); });
    have.forEach(li => { if (!keep.has(li.dataset.k)) ul.appendChild(li); });
    if (m) $$("li", ul).forEach(li => { const a = first.get(li.dataset.k); if (!a) return; const b = li.getBoundingClientRect(); if (a.left !== b.left || a.top !== b.top) m.animate(li, { x: [a.left - b.left, 0], y: [a.top - b.top, 0] }, SOFT); });
    ul.classList.toggle("empty", !items.length);
  }
  const portal = mountPortal($("#tportal"), ["details", "base", "family", "extra", "review"], { onChange: s => {
    setNum(selCov, s.cover, inr, true); setNum(selPrem, s.premium, inr, true); selPend.hidden = !s.pending;
    chips(selMem, ["Self", ...s.members]); chips(selExt, [...(s.topOn ? [`Top-up ${lac(s.top)}`] : []), ...(s.parental ? ["Parental policy"] : []), ...s.flex]);
    $$(".ed-try button").forEach(b => b.classList.toggle("on", +b.dataset.go === s.step && !s.submitted)); } });
  $$(".ed-try button").forEach(b => b.addEventListener("click", () => { portal.go(+b.dataset.go); $("#tportal").scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" }); }));
