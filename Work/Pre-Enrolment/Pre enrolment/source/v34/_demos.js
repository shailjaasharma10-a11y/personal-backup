  /* #01 who can I add */
  (function () {
    const w = $("#who"); if (!w) return; let members = ["Spouse"], parentsIn = "base";
    const list = $(".wList", w), add = $(".wAdd", w), menu = $(".wMenu", w), rl = $(".rel-list", menu), seg = $(".seg", w), ind = $(".seg-ind", seg);
    const row = rel => { const t = document.createElement("ul"); t.innerHTML = `<li class="p-m" data-rel="${esc(rel)}"><div><span><span class="rel">${esc(rel)}</span><span class="nm">${esc(NAMES[rel])}</span></span><button type="button" class="p-del" aria-label="Delete ${esc(rel)}">Delete</button></div></li>`; return t.firstElementChild; };
    const elig = r => !(parentsIn === "parental" && (r === "Father" || r === "Mother"));
    const fam = () => scene("family", s => s.layout(["Self", ...members]));
    const paintMenu = () => { rl.innerHTML = ELIG.filter(r => !members.includes(r)).map(r => elig(r) ? `<li><span>${r}</span><button type="button" class="p-btn" style="padding:7px 10px" data-rel="${r}">Add</button></li>` : `<li class="no"><span>${r}</span><span class="st">Under parental policy</span></li>`).join(""); };
    const refresh = () => { setNum($(".wCount", w), members.length, n => `${Math.round(n)} of ${LIMIT}`, true); const full = members.length >= LIMIT; add.disabled = full; $(".wNote", w).textContent = full ? "Limit reached for this policy. Delete someone to add a different relation." : ""; paintMenu(); if (full && !menu.hidden) { grow(menu, false, () => { menu.hidden = true; menu.style.display = ""; }); add.setAttribute("aria-expanded", "false"); } fam(); };
    members.forEach(m => list.appendChild(row(m)));
    add.addEventListener("click", () => { const open = menu.hidden; add.setAttribute("aria-expanded", String(open)); if (open) { menu.hidden = false; grow(menu, true); const m = MO(); if (m) m.animate($$("li", rl), { opacity: [0, 1], x: [-8, 0] }, { delay: m.stagger(.04), duration: .25 }); } else grow(menu, false, () => { menu.hidden = true; menu.style.display = ""; }); });
    rl.addEventListener("click", e => { const b = e.target.closest("button[data-rel]"); if (!b) return; members.push(b.dataset.rel); const li = row(b.dataset.rel); li.style.display = "none"; list.appendChild(li); grow(li, true); refresh(); });
    list.addEventListener("click", e => { const b = e.target.closest(".p-del"); if (!b) return; const li = b.closest(".p-m"); members = members.filter(r => r !== li.dataset.rel); grow(li, false, () => li.remove()); refresh(); });
    const place = (btn, anim) => { const m = anim ? MO() : null, to = { x: btn.offsetLeft - 4, width: btn.offsetWidth + "px" }; if (m) m.animate(ind, to, SNAPPY); else { ind.style.transform = `translateX(${to.x}px)`; ind.style.width = to.width; } };
    $$("button", seg).forEach(b => b.addEventListener("click", () => { parentsIn = b.dataset.v; $$("button", seg).forEach(x => x.setAttribute("aria-pressed", String(x === b))); place(b, true);
      if (parentsIn === "parental") { const gone = members.filter(r => !elig(r)); gone.forEach(r => { const li = $(`.p-m[data-rel="${r}"]`, list); if (li) grow(li, false, () => li.remove()); }); members = members.filter(elig); } refresh();
      const m = MO(); if (m && !menu.hidden) m.animate($$("li", rl), { opacity: [0, 1], y: [4, 0] }, { delay: m.stagger(.03), duration: .2 }); }));
    requestAnimationFrame(() => place($('[aria-pressed="true"]', seg), false)); addEventListener("resize", () => place($('[aria-pressed="true"]', seg), false)); refresh();
  })();
  /* #02 cover */
  (function () {
    const r = $("#cvTop"); if (!r) return;
    const draw = () => { const i = +r.value, t0 = TOP[i], p0 = TOP_P[i]; fill(r); $(".cvOut").textContent = lac(t0); setNum($(".cvTot"), 500000 + t0, inr, true); setNum($(".cvP"), p0, inr); setNum($(".cvM"), p0 / 12, inr);
      scene("cover", s => s.set(i, t0 / 500000)); };
    r.addEventListener("input", draw); draw();
  })();
  /* #03 floater */
  (function () {
    const c = $("#claims"); if (!c) return; let used = 0; const POOL = 500000;
    const paint = who => { setNum($(".flLeft"), POOL - used, inr, true); scene("floater", s => s.set((POOL - used) / POOL, who)); $$("button[data-i]", c).forEach(b => b.disabled = used >= POOL); };
    c.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return;
      if (b.classList.contains("flReset")) { used = 0; $(".flSay").textContent = "Everyone draws from the same ₹5L."; paint(); return; }
      if (used >= POOL) return; used += 100000; const n = b.textContent.split(" ")[0]; $(".flSay").textContent = used >= POOL ? `${n}'s claim uses the last of it. The pool is empty for everyone.` : `${n} used ₹1L. The whole family now has ${L(POOL - used)} left.`; paint(+b.dataset.i); });
    paint();
  })();
  /* #04 undo, proposed */
  (function () {
    const u = $("#undo"); if (!u) return; const btn = $(".undoBtn", u), box = $(".confirm", u), st = $(".undoState", u);
    btn.addEventListener("click", () => { if (!box.hidden) return; box.hidden = false; grow(box, true); btn.disabled = true; const m = MO(); if (m) m.animate($$("p, .acts", box), { opacity: [0, 1], y: [6, 0] }, { delay: m.stagger(.15, { startDelay: .12 }), duration: .3 }); });
    $(".keepBtn", u).addEventListener("click", () => grow(box, false, () => { box.hidden = true; box.style.display = ""; btn.disabled = false; }));
    $(".rmBtn", u).addEventListener("click", () => { st.textContent = "Removed · can't be added back"; btn.textContent = "Removed"; const m = MO(); if (m) m.animate(st, { opacity: [0, 1], y: [-4, 0] }, { duration: .3 });
      grow(box, false, () => { box.hidden = true; box.style.display = ""; }); });
  })();
  /* #05 cost */
  (function () {
    const c = $("#cost"); if (!c) return; const si = $("#cmSi"), tp = $("#cmTop"), par = $("#cmPar"), fx = $("#cmFx");
    const draw = () => { const i = +tp.value, lock = i === 0; if (lock) fx.checked = false; fx.disabled = lock; $(".cmLock").textContent = lock ? "· 📌 add top up to unlock" : "";
      const pay = TOP_P[i] + (par.checked ? PAR_P : 0) + (fx.checked ? 2613 : 0);
      setNum($(".cmPay"), pay, inr, true); setNum($(".cmTot"), pay, inr, true); setNum($(".cmMon"), pay / 12, v => `≈ ${inr(v)} a month`); scene("coins", s => s.set(Math.min(12, Math.ceil(pay / 1600)))); };
    [si, tp, par, fx].forEach(el => el.addEventListener("change", draw)); draw();
  })();
  /* #06 configuration: the same UI adapts; sections enter and leave in place */
  (function () {
    const c = $("#cfg"); if (!c) return; const box = $(".mini", c), secs = $(".cfg-sections", c), rules = $(".cfg-rules", c), tabs = $$("[role=tab]", c), ind = $(".cfg-ind", c);
    rules.style.cssText = "display:flex;gap:8px;flex-wrap:wrap;margin:-2px 0 2px";
    const SEC = { Base: () => `<div class="cfg-k">STEP 1 · BASE POLICY</div><div class="cfg-chips"><span>Spouse</span><span>Children</span></div>`,
      "Top-up": () => `<div class="cfg-pols"><div><span>Top-up · up to 5 Lac</span><i></i></div></div>`, Parents: () => `<div class="cfg-pols"><div><span>Parental policy · Father, Mother</span><i></i></div></div>`,
      Flex: () => `<div class="cfg-pols"><div><span>Flex benefits</span><i></i></div></div>` };
    const place = (i, anim) => { const b = tabs[i], m = anim ? MO() : null; if (m) m.animate(ind, { x: b.offsetLeft, width: b.offsetWidth + "px" }, SNAPPY); else { ind.style.transform = `translateX(${b.offsetLeft}px)`; ind.style.width = b.offsetWidth + "px"; } };
    function set(i, anim) {
      const d = CO()[i], m = anim ? MO() : null; box.style.setProperty("--brand", d.c); $(".cfg-name", c).textContent = d.n; $(".cfg-logo", c).textContent = d.n.slice(-1); $(".cfg-login", c).textContent = d.login;
      rules.innerHTML = Object.entries(d.rules).map(([k, v]) => `<span style="font:500 13px/1 var(--sans);padding:8px 12px;border-radius:999px;background:${v ? "#E6F0E6" : "var(--soft)"};color:${v ? "var(--green)" : "var(--muted)"}">${k} ${v ? "✓" : "✕"}</span>`).join("");
      const want = ["Base", ...["Top-up", "Parents", "Flex"].filter(k => d.rules[k])];
      const first = new Map($$(":scope > [data-k]", secs).map(el => [el.dataset.k, el.getBoundingClientRect().top]));
      const ORDER = ["Base", "Top-up", "Parents", "Flex"];
      $$(":scope > [data-k]", secs).forEach(el => { if (!want.includes(el.dataset.k) && !el._out) { el._out = true; if (m) grow(el, false, () => el.remove()); else el.remove(); } });
      want.forEach(k => { let el = $(`:scope > [data-k="${k}"]:not(.gone)`, secs); if (el && el._out) { el.remove(); el = null; }
        if (!el) { el = document.createElement("div"); el.dataset.k = k; el.innerHTML = SEC[k](); el._n = true;
          const after = $$(":scope > [data-k]", secs).find(x => ORDER.indexOf(x.dataset.k) > ORDER.indexOf(k)); secs.insertBefore(el, after || null); } });
      want.forEach(k => { const el = $(`:scope > [data-k="${k}"]`, secs); if (el._n) { el._n = false; if (m) { el.style.display = "none"; grow(el, true); } } else if (m && first.has(k)) { const dy = first.get(k) - el.getBoundingClientRect().top; if (dy) m.animate(el, { y: [dy, 0] }, SOFT); } });
      if (m) m.animate($$(".cfg-name,.cfg-login,.cfg-logo", c), { opacity: [0, 1], y: [4, 0] }, { duration: .25 });
      tabs.forEach((b, j) => b.setAttribute("aria-selected", String(j === i))); place(i, anim);
    }
    tabs.forEach(b => b.addEventListener("click", () => set(+b.dataset.i, true))); set(0, false); addEventListener("resize", () => place(tabs.findIndex(b => b.getAttribute("aria-selected") === "true"), false));
  })();
  /* 05 the hands-on prototype */
  if ($("#tportal")) mountPortal($("#tportal"), ["base", "family", "extra", "review"]);
  /* drag tracks + before/after */
  $$(".track-wrap").forEach(bindTrack); $$(".compare").forEach(bindCompare);
  function bindTrack(wrap) {
    const tr = $(".track", wrap), items = $$(":scope > figure", tr), dots = $$(".track-dots i", wrap), [prev, nxt] = $$(".track-btns button", wrap); let x = 0, idx = 0;
    const max = () => Math.max(0, tr.scrollWidth - (wrap.clientWidth - parseFloat(getComputedStyle(wrap).paddingLeft) * 2)), offs = () => items.map(it => Math.min(it.offsetLeft - items[0].offsetLeft, max()));
    const sd = () => { dots.forEach((d, i) => d.classList.toggle("on", i === idx)); if (prev) { prev.disabled = idx === 0; nxt.disabled = idx >= items.length - 1 || x >= max() - 2; } };
    const goTo = (i, v = 0) => { idx = Math.max(0, Math.min(items.length - 1, i)); const to = -offs()[idx], m = MO(); if (m) m.animate(tr, { x: to }, { type: "spring", stiffness: 260, damping: 32, velocity: v }); else tr.style.transform = `translateX(${to}px)`; x = -to; sd(); };
    prev && prev.addEventListener("click", () => goTo(idx - 1)); nxt && nxt.addEventListener("click", () => goTo(idx + 1));
    if (matchMedia("(max-width: 700px)").matches) { wrap.addEventListener("scroll", () => { idx = Math.round(wrap.scrollLeft / (items[0].offsetWidth + 20)); sd(); }, { passive: true }); sd(); return; }
    let down = false, sx = 0, sx0 = 0, lx = 0, lt = 0, vel = 0, moved = false;
    tr.addEventListener("pointerdown", e => { down = true; moved = false; sx = e.clientX; sx0 = x; lx = e.clientX; lt = performance.now(); vel = 0; tr.classList.add("dragging"); tr.setPointerCapture(e.pointerId); });
    tr.addEventListener("pointermove", e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 3) moved = true; let nx = sx0 - dx; const mx = max(); if (nx < 0) nx /= 3; if (nx > mx) nx = mx + (nx - mx) / 3; x = nx; tr.style.transform = `translateX(${-x}px)`; const now = performance.now(); vel = (e.clientX - lx) / Math.max(1, now - lt) * 1000; lx = e.clientX; lt = now; });
    const up = () => { if (!down) return; down = false; tr.classList.remove("dragging"); const proj = x - vel * .18, o = offs(); let b = 0; o.forEach((v, i) => { if (Math.abs(v - proj) < Math.abs(o[b] - proj)) b = i; }); goTo(b, vel); };
    tr.addEventListener("pointerup", up); tr.addEventListener("pointercancel", up); tr.addEventListener("click", e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
    wrap.addEventListener("keydown", e => { if (e.key === "ArrowRight") goTo(idx + 1); if (e.key === "ArrowLeft") goTo(idx - 1); }); addEventListener("resize", () => goTo(idx)); sd();
  }
  function bindCompare(cmp) {
    const input = $("input", cmp), knob = $(".knob", cmp); let pos = 50, drag = false, jump = null;
    const apply = p => { pos = Math.max(0, Math.min(100, p)); cmp.style.setProperty("--pos", pos + "%"); input.value = pos; input.setAttribute("aria-valuetext", `${Math.round(100 - pos)}% shipped, ${Math.round(pos)}% before`); };
    const fromE = e => { const r = cmp.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
    cmp.addEventListener("pointerdown", e => { drag = true; cmp.setPointerCapture(e.pointerId); const m = MO(); if (m) { jump = m.animate(pos, fromE(e), { type: "spring", stiffness: 500, damping: 40, onUpdate: apply }); m.animate(knob, { scale: 1.12 }, SNAPPY); } else apply(fromE(e)); });
    cmp.addEventListener("pointermove", e => { if (!drag) return; if (jump) { jump.stop(); jump = null; } apply(fromE(e)); });
    const end = () => { if (!drag) return; drag = false; const m = MO(); if (m) m.animate(knob, { scale: 1 }, SNAPPY); };
    cmp.addEventListener("pointerup", end); cmp.addEventListener("pointercancel", end); input.addEventListener("input", () => apply(+input.value)); apply(50);
  }

