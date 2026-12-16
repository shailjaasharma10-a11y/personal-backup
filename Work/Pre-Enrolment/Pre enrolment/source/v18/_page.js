  /* ================= PAGE · v15 editorial (Archivo, hairlines, the prototype at the centre) ================= */
  const pad = n => String(n).padStart(2, "0");
  const img = (src, alt) => `<img src="${src}" alt="${esc(alt)}" loading="lazy" draggable="false">`;
  const shot = (src, alt, cap, cls = "") => `<figure class="ed-shot ${cls}"><div class="ed-fr">${img(src, alt)}</div>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
  const head = (n, k, h, lede = "") => `<header class="ed-h"><p class="ed-k"><span>${n}</span>${k}</p><div class="ed-h-r"><h2 data-r>${h}</h2>${lede ? `<p class="ed-lede" data-r>${lede}</p>` : ""}</div></header>`;
  const tag = t => `<span class="ed-tag">${t}</span>`;

  /* 01 overview */
  const s1 = `<section class="ed-s ed-over" id="overview"><div class="wrap">
      <p class="ed-k" data-h="meta"><span>01</span>Overview</p>
      <h1 class="ed-h1" aria-label="Pre-Enrolment Portal">${["Pre-Enrolment", "Portal"].map(w => `<span class="ln"><span data-h="line">${w}</span></span>`).join(" ")}</h1>
      <div class="ed-over-g"><p class="ed-one" data-h="copy">Where employees choose health cover for their family, once a year.</p>
        <dl class="ed-facts" data-h="copy"><div><dt>Role</dt><dd>Product designer</dd></div><div><dt>Client</dt><dd>Bajaj Finserv Health</dd></div><div><dt>Scale</dt><dd>74+ companies</dd></div></dl></div>
      <figure class="ed-hero"><div class="e-parallax"><div class="ed-fr" data-h="shot">${img("img/real-base.png", "The redesigned Base Policy step: eligible relations, sum insured, top-up slider, and base, top-up and total coverage side by side.")}</div></div></figure>
      <a class="ed-nextsec" href="#why"><span class="ed-k">Next · 02 The why</span><b>Why the old enrolment needed a redesign</b><i aria-hidden="true">↓</i></a>
    </div></section>`;

  /* 02 the why */
  const PINS = [[52, 25, "The same wall of tables, per plan"], [58, 31, "Cover and price in separate columns"], [22, 44, "Family re-entered under each plan"], [38, 86, "Lock-in rules buried above Confirm"]];
  const s2 = `<section class="ed-s" id="why"><div class="wrap">
      ${head("02", "The why", "At Zepto, 1 in 6 employees never submitted their insurance choices.", "The old portal put a year's family cover behind one long page of tables. Here is what employees faced.")}
      <div class="ed-bar" data-r role="img" aria-label="Zepto: 6,247 employees; 5,179 submitted (82.9%), 1,068 did not submit.">
        <div class="ed-bar-h"><span>Zepto · 6,247 employees</span><b>82.9% submitted</b></div>
        <div class="ed-bar-t"><span class="a" style="--f:${(5179 / 6247 * 100).toFixed(2)}%">5,179 submitted</span><span class="b">1,068 didn't</span></div></div>
      <div class="ed-why-g">
        <figure class="ed-annot" data-r><div class="ed-annot-img">${img("img/old-portal.png", "The original enrolment portal: one long page of tables for each plan, a block of notes and a Confirm button.")}${PINS.map((p, i) => `<button type="button" class="pin" data-pin="${i}" style="left:${p[0]}%;top:${p[1]}%" aria-label="Issue ${i + 1}: ${esc(p[2])}">${i + 1}</button>`).join("")}</div><figcaption>The original portal, details blurred.</figcaption></figure>
        <div class="ed-why-r"><ol class="ed-pins">${PINS.map((p, i) => `<li data-pin="${i}" tabindex="0"><span class="pin">${i + 1}</span>${p[2]}</li>`).join("")}</ol></div>
      </div>
      <div class="ed-problem" data-r>
        <p class="ed-k">Problem statement</p>
        <p class="ed-problem-t">Employees needed to make important insurance decisions, but <a class="mk" href="#f1" data-f="1">policy rules</a>, <a class="mk" href="#f3" data-f="3">eligibility requirements</a> and <a class="mk" href="#f2" data-f="2">financial implications</a> needed to be easier to understand and act on.</p>
        <ol class="ed-problem-k"><li><b>Policy rules</b>Lock-ins and conditions, read too late <span>→ F1</span></li><li><b>Eligibility</b>Who can be covered, by company and policy <span>→ F3</span></li><li><b>Cost</b>What each choice adds to the premium <span>→ F2</span></li></ol>
        <div class="ed-hmw"><p class="ed-k">How might we</p><p>make employee pre-enrolment easier to understand and complete, while helping employees make informed coverage decisions?</p></div>
      </div>
      <a class="ed-nextsec" href="#how"><span class="ed-k">Next · 03 The how</span><b>What exactly went wrong in the old portal</b><i aria-hidden="true">↓</i></a>
    </div></section>`;

  /* 03 the how */
  const F = [
    ["Key rules appeared at login, long before the choice they affected", "img/compare-before.png", "The login pop-up of six rules.", "Show each rule at the step it governs"],
    ["Cover amounts and their premiums sat in separate tables", "img/old-cost.png", "Sum insured, top-up and premium in separate tables.", "Keep cover and price in one place"],
    ["Who could be covered changed by company, and the portal didn't say so", "img/old-dup.png", "The same family re-entered under the top-up.", "Set eligibility per company, in one flow"]];
  const s3 = `<section class="ed-s" id="how"><div class="wrap">
      ${head("03", "The how", "What went wrong in the old portal: three findings.", "From the Zepto MIS, a screen-by-screen review of the old portal and the PRD's rules. No user interviews were run.")}
      <ol class="ed-finds">${F.map((f, i) => `<li class="ed-find" id="f${i + 1}" data-r><p class="ed-fn">F${i + 1}</p><h3>${f[0]}</h3>${shot(f[1], f[2])}<p class="ed-impl">→ ${f[3]}</p></li>`).join("")}</ol>
      <a class="ed-nextsec" href="#design"><span class="ed-k">Next · 04 The design</span><b>How each finding became a design decision</b><i aria-hidden="true">↓</i></a>
    </div></section>`;

  /* 04 the design */
  const D = [
    { f: 1, h: "Show the lock-in rule before anyone chooses cover", r: "The lock-in gets its own checkbox, before any cover is picked.",
      v: `<div class="ed-ba">${shot("img/compare-before.png", "The original pop-up of six rules.", `${tag("Before")}Six rules at login`)}${shot("img/real-consent.png", "The shipped welcome page with the lock-in checkbox.", `${tag("After")}Lock-in, confirmed on its own`)}</div>` },
    { f: 2, h: "Show cover and premium side by side", r: "Base, top-up, total and premium move as one.",
      v: `<div class="ed-sum ed-asm" aria-label="From the shipped screen: ₹5L base plus ₹3L top-up equals ₹8L total cover, ₹4,500 premium."><span><b>₹5L</b>base</span><i>+</i><span><b>₹3L</b>top-up</span><i>=</i><span class="t"><b>₹8L</b>cover</span><span class="p"><b>₹4,500</b>premium</span></div>
        <div class="ed-ba">${shot("img/old-cost.png", "Old: cover, top-up, deductible and premium in separate tables.", `${tag("Before")}Four tables`)}${shot("img/real-topup.png", "New: coverage and premium move together with the top-up.", `${tag("After")}One panel`)}</div>` },
    { f: 3, h: "Only offer family members the policy actually covers", r: "Only eligible relations, counted against the limit.",
      v: `<div class="ed-ba">${shot("img/old-dup.png", "Old: parents listed again under the top-up.", `${tag("Before")}The same family, twice`)}${shot("img/real-members.png", "New: add dependants with Members: 2 of 3 added.", `${tag("After")}One list, 2 of 3`)}</div>` },
    { f: 3, h: "One flow that adapts to each company's rules", r: "Differences are settings. Flex locks until a top-up, and says why.",
      v: `<div class="ed-logic ed-asm" aria-label="If a top-up is selected, integrated flex unlocks; if not, it stays locked with the message Add top up to unlock flex."><span class="q">Top-up?</span><span><i class="y">Yes</i>Flex unlocks</span><span><i class="n">No</i>“Add top up to unlock flex”</span></div>
        <div class="ed-ba">${shot("img/real-flexlock.png", "Shipped: integrated flex locked until a top-up is added.", `${tag("Shipped")}Locked flex`)}${shot("img/real-optional.png", "Shipped: each optional policy lists its eligible relations.", `${tag("Shipped")}Eligibility per policy`)}</div>` }];
  const s4 = `<section class="ed-s ed-design" id="design"><div class="wrap">
      ${head("04", "The design", "Four design decisions, each fixing a finding.", "First the whole page, old against new. Then each decision, with the screen it changed.")}
      <div class="ed-swap" data-r data-mode="old" role="group" aria-label="Compare the original portal with the redesign">
        <div class="ed-swap-tabs" role="tablist" aria-label="Portal version"><button type="button" role="tab" aria-selected="true" data-v="old">Original portal</button><button type="button" role="tab" aria-selected="false" data-v="new">Redesign</button><span class="ind" aria-hidden="true"></span></div>
        <div class="ed-swap-stage"><div class="ed-swap-old">${img("img/old-portal.png", "The original portal: every plan as a long block of tables.")}</div><div class="ed-swap-new">${img("img/real-base.png", "The redesigned base policy step.")}</div></div></div>
      <div class="ed-dec-wrap">

        <div class="ed-decs"><span class="ed-thread" aria-hidden="true"><i></i></span>${D.map((d, i) => `<article class="ed-dec" data-f="${d.f}" id="d${i + 1}"><div class="ed-dec-t" data-r><p class="ed-dn">${pad(i + 1)} <a href="#f${d.f}">answers F${d.f}</a></p><h3>${d.h}</h3><p class="ed-dec-one">${d.r}</p></div>
          <div class="ed-dec-v" data-i="${i}">${d.v}</div></article>`).join("")}</div>
        <div class="ed-stage" aria-live="off"><div class="ed-stage-in"></div></div>
      </div>
      <a class="ed-nextsec" href="#experience"><span class="ed-k">Next · 05 The final experience</span><b>See all four decisions working together</b><i aria-hidden="true">↓</i></a>
    </div></section>`;

  /* 05 the final experience: the prototype plays itself until you take over */
  const J = [["Sign in", "img/real-login.png"], ["Confirm details", "img/j-details.jpg"], ["Base policy", "img/j-cover.jpg"], ["Dependants", "img/j-family.jpg"], ["Optional policies", "img/j-extras.jpg"], ["Flex benefits", "img/real-flex.png"], ["Review", "img/j-review.jpg"]];
  const s5 = `<section class="ed-s ed-final" id="experience"><div class="wrap">
      ${head("05", "The final experience", "The redesigned enrolment flow, working.", "It plays through on its own. Click anywhere inside to try it yourself.")}
      <div class="ed-tour" data-r><div class="ed-tour-segs" aria-hidden="true">${[0, 1, 2, 3, 4].map(() => "<i><b></b></i>").join("")}</div>
        <p class="ed-tour-cap" aria-live="polite">The redesigned flow, playing itself.</p><button type="button" class="ed-tour-btn" aria-pressed="false">Pause</button></div>
      <div class="ed-proto" data-r>
        <div class="ed-proto-app" id="tportal-wrap"><span class="ed-cursor" aria-hidden="true"></span></div>
        <aside class="ed-sel" aria-label="Your selection, live">
          <p class="ed-k">Your selection</p>
          <div class="ed-sel-cov"><span>Total cover</span><b class="selCov">₹8,00,000</b></div>
          <div class="ed-sel-row"><span>Members</span><ul class="selMem chips"></ul></div>
          <div class="ed-sel-row"><span>Extras</span><ul class="selExt chips"></ul></div>
          <div class="ed-sel-prem"><span>Total premium</span><b class="selPrem">₹4,500</b><small class="selPend" hidden>+ top-up rate not in the source screens</small></div>
        </aside>
      </div>
      <p class="ed-src">Prices and limits from the shipped screens only; names are placeholders.</p>
      <div class="ed-strip-h"><p class="ed-k">The shipped screens</p></div>
      <div class="ed-strip" tabindex="0" role="region" aria-label="Shipped screens, scroll sideways">${J.map((j, i) => `<figure class="ed-scr"><div class="ed-fr">${img(j[1], j[0])}</div><figcaption><b>${pad(i + 1)} ${j[0]}</b></figcaption></figure>`).join("")}</div>
      <div class="ed-film" data-r><div class="ed-film-k"><p class="ed-k">The whole flow, in motion</p><p class="ed-cap">Product film · example data</p></div>
        <div class="ed-fr"><div class="film-box"><iframe src="img/portal-film.html" title="Pre-Enrolment Portal film: sign-in to review" loading="lazy"></iframe></div></div></div>
      <a class="ed-nextsec" href="#numbers"><span class="ed-k">Next · 06 The numbers</span><b>What the enrolment data shows</b><i aria-hidden="true">↓</i></a>
    </div></section>`;

  /* 06 the numbers: two companies, kept apart */
  const s6 = `<section class="ed-s ed-num" id="numbers"><div class="wrap">
      ${head("06", "The numbers", "How many employees completed enrolment.", "Zepto and Everest Group, read separately. Observed data with no baseline, so not a measure of the redesign's impact.")}
      <div class="ed-num-g">
        <article class="ed-co" data-r><p class="ed-k">Zepto</p>
          <p class="ed-big"><b data-count="82.9" data-fmt="pct" aria-label="82.9%">82.9%</b><span>of 6,247 employees submitted</span></p>
          <div class="ed-bar-t dk"><span class="a" style="--f:${(5179 / 6247 * 100).toFixed(2)}%">5,179</span><span class="b">1,068</span></div>
          <dl class="ed-kv"><div><dt>Members per submission</dt><dd>2.46</dd></div></dl></article>
        <article class="ed-co" data-r><p class="ed-k">Everest Group</p>
          <p class="ed-big"><b data-count="88.9" data-fmt="pct" aria-label="88.9%">88.9%</b><span>of 612 employees submitted</span></p>
          <div class="ed-bar-t dk"><span class="a" style="--f:${(544 / 612 * 100).toFixed(2)}%">544</span><span class="b">68</span></div>
          <dl class="ed-kv"><div><dt>Non-submitters who never logged in</dt><dd>65 of 68</dd></div></dl></article>
      </div>
      <p class="ed-src">Enrolment reports, 30 Sep 2026. Everest is one row per member: 117 duplicate rows removed, counted per employee.</p>
      <a class="ed-nextsec" href="#learned"><span class="ed-k">Next · 07 What I learnt</span><b>What I'd carry into the next project</b><i aria-hidden="true">↓</i></a>
    </div></section>`;

  /* 07 what I learnt */
  const LS = [["Policy rules", "A rule belongs at the decision it governs."], ["Benefit selection", "The price is part of the choice."], ["Dependants", "Show limits before they're hit."], ["Configurable systems", "Variation is a setting, not a screen."]];
  const s7 = `<section class="ed-s ed-learn" id="learned"><div class="wrap">
      ${head("07", "What I learnt", "Four lessons about designing insurance choices.")}
      <ol class="ed-ls">${LS.map((l, i) => `<li data-r><p class="ed-k"><span>${pad(i + 1)}</span>${l[0]}</p><h3>${l[1]}</h3></li>`).join("")}</ol>
      <p class="ed-reflect" data-r>Benefits aren't hard because of too much information, but because it arrives at the wrong moment.</p>
      <footer class="ed-foot"><span>Pre-Enrolment Portal · case study</span><a href="#overview">Back to top</a></footer>
    </div></section>`;

  $("#page").innerHTML = s1 + s2 + s3 + s4 + s5 + s6 + s7;
  const NAV = [["Overview", ["overview"]], ["Why", ["why"]], ["How", ["how"]], ["Design", ["design"]], ["Experience", ["experience"]], ["Numbers", ["numbers"]], ["Learnt", ["learned"]]];
  $("#links").innerHTML = NAV.map(g => `<li><a href="#${g[1][0]}">${g[0]}</a></li>`).join("");

  /* mount the prototype and mirror its state into the selection panel */
  $("#tportal-wrap").insertAdjacentHTML("afterbegin", portalShell("tportal", ["details", "base", "family", "extra", "review"], "Interactive prototype of the redesigned enrolment flow"));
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
} });
