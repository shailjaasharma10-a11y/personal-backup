/* Shared by every portfolio page: your details, theme toggle, mobile menu, nav state, reveal on scroll,
   process steps, tool ticker. Page-specific behaviour (the pinscreen, clarity board, work cards) stays in that page. */

/* ---- Your details: change these lines ---- */
const ME = { name: "Shailja Sharma", email: "you@example.com", linkedin: "#", resume: "#" };

(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const root = document.documentElement;

  /* details and year */
  $$("[data-name]").forEach(n => n.textContent = ME.name);
  $$("[data-email]").forEach(a => a.href = "mailto:" + ME.email);
  $$("[data-linkedin]").forEach(a => a.href = ME.linkedin);
  $$("[data-resume]").forEach(a => a.href = ME.resume);
  $$(".yr-now").forEach(n => n.textContent = new Date().getFullYear());

  /* theme: toggle, persist, follow the system until the visitor chooses */
  const btn = $("#themeBtn"), meta = $("#themeColor");
  if (btn) {
    const sys = matchMedia("(prefers-color-scheme: dark)"), reduceM = matchMedia("(prefers-reduced-motion: reduce)");
    const saved = () => { try { return localStorage.getItem("theme"); } catch (e) { return null; } };
    const label = t => btn.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme");
    const apply = t => {
      root.setAttribute("data-theme", t); root.style.colorScheme = t;
      if (meta) meta.content = t === "dark" ? "#111310" : "#FAF7F2";
      label(t); document.dispatchEvent(new CustomEvent("themechange", { detail: t }));
    };
    label(root.getAttribute("data-theme"));
    btn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      try { localStorage.setItem("theme", next); } catch (e) {}
      if (reduceM.matches) return apply(next);
      if (document.startViewTransition) {
        const r = btn.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
        const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        document.startViewTransition(() => apply(next)).ready.then(() => {
          root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
            { duration: 650, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" });
        }).catch(() => {});
      } else {
        root.classList.add("theming"); apply(next); setTimeout(() => root.classList.remove("theming"), 500);
      }
    });
    sys.addEventListener("change", e => { if (!saved()) apply(e.matches ? "dark" : "light"); });
  }

  /* mobile menu */
  const menuBtn = $("#menuBtn"), menu = $("#menu");
  if (menuBtn && menu) {
    const setMenu = open => { menu.hidden = !open; menuBtn.setAttribute("aria-expanded", open); menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu"); if (open) menu.querySelector("a").focus(); };
    menuBtn.addEventListener("click", () => setMenu(menu.hidden));
    menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
    addEventListener("keydown", e => { if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
    matchMedia("(min-width: 821px)").addEventListener("change", e => { if (e.matches) setMenu(false); });
  }

  /* nav: solid once scrolled; on-page section links are marked as you pass them */
  const nav = $("#nav");
  if (nav) { const solid = () => nav.classList.toggle("solid", scrollY > 40); addEventListener("scroll", solid, { passive: true }); solid(); }
  const spyLinks = $$(".nav-links a").filter(a => { const h = a.getAttribute("href") || ""; return h.startsWith("#") && document.getElementById(h.slice(1)); });
  if (spyLinks.length) {
    const spy = () => { const mid = innerHeight * .5; let cur = null;
      spyLinks.forEach(a => { const r = document.getElementById(a.getAttribute("href").slice(1)).getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = a; });
      spyLinks.forEach(a => a.classList.toggle("on", a === cur)); };
    addEventListener("scroll", spy, { passive: true }); spy();
  }

  const anim = root.classList.contains("anim");

  /* reveal on scroll: IntersectionObserver + CSS, so content never depends on an animation library */
  const ups = $$("[data-up]");
  if (anim && "IntersectionObserver" in window) {
    const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    ups.forEach(el => { const sib = [...el.parentElement.children].filter(c => c.hasAttribute("data-up")); el.style.transitionDelay = Math.min(sib.indexOf(el), 4) * 0.08 + "s"; rio.observe(el); });
    ups.forEach(el => el.addEventListener("transitionend", ev => { if (ev.propertyName === "opacity") el.style.transitionDelay = ""; }));
  } else ups.forEach(el => el.classList.add("in"));

  /* process steps underline as they arrive */
  const steps = $$("#steps li");
  if (steps.length && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add("on")), { threshold: .6 });
    steps.forEach((li, i) => { li.style.transitionDelay = i * 0.12 + "s"; io.observe(li); });
  } else steps.forEach(li => li.classList.add("on"));

  /* tool ticker: a steady drift that slows on hover (still and wrapped when motion is reduced, see CSS) */
  const tt = $("#tickerTrack");
  if (tt && anim) {
    let tx = 0, slow = 1, last = performance.now();
    tt.addEventListener("mouseenter", () => slow = .25); tt.addEventListener("mouseleave", () => slow = 1);
    (function tick(now) { const dt = Math.min(48, now - last); last = now;
      const v = window.__lenis ? Math.min(Math.abs(window.__lenis.velocity), 40) * .3 : 0;
      tx -= 0.045 * dt * slow + v; const half = tt.scrollWidth / 2; if (-tx >= half) tx += half;
      tt.style.transform = `translate3d(${tx}px,0,0)`; requestAnimationFrame(tick); })(last);
  }
})();
