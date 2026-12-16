
/* One 3D visual system for the case study: same material, light, palette and camera
   language everywhere. Each concept has one object:
   policy → folded document · family → figures · coverage → ring · top-up → stacked blocks
   premium → ₹ coins · done → check. Scenes render only while on screen. */
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = matchMedia("(max-width: 700px)").matches;
const PAL = { green: 0x153D3D, green2: 0x2E6B5E, cream: 0xF4ECDD, paper: 0xFBF7F0, sage: 0x9FC2A4, terra: 0xD98C66, butter: 0xF0C66B, sky: 0x9DBAD8, rose: 0xE3A3A0, ink: 0x2A3A3A };

const matCache = new Map();
function clay(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshPhysicalMaterial({ color, roughness: .5, metalness: 0, clearcoat: .45, clearcoatRoughness: .35, sheen: .4, sheenRoughness: .8, sheenColor: 0xffffff, ...opts }));
  return matCache.get(key);
}
const shadowy = m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return m; };

/* ---------- objects ---------- */
function rounded(w, h, d, r, color, opts) { return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 5, r), clay(color, opts)); }
export function policyDoc() {
  const g = new THREE.Group();
  const sheet = rounded(1.5, 1.95, .1, .05, PAL.paper); g.add(sheet);
  const lines = [[.9, .62], [1.05, .42], [.7, .22], [1.05, -.02], [.8, -.22]];
  lines.forEach(([w, y]) => { const l = rounded(w, .07, .04, .02, 0xD9D2C4); l.position.set(-.55 + w / 2, y, .07); g.add(l); });
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(.24, .24, .08, 40), clay(PAL.green)); seal.rotation.x = Math.PI / 2; seal.position.set(.42, -.6, .08); g.add(seal);
  const tick = check(.16, PAL.paper, .035); tick.position.set(.42, -.6, .14); g.add(tick);
  const fold = new THREE.Mesh(new THREE.ConeGeometry(.22, .02, 3), clay(0xE9E1D2)); fold.rotation.set(Math.PI / 2, 0, Math.PI / 4); fold.position.set(.62, .84, .06); g.add(fold);
  return shadowy(g);
}
export function figure(color, s = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(.3 * s, .42 * s, 8, 24), clay(color)); body.position.y = .51 * s; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.24 * s, 32, 24), clay(PAL.cream)); head.position.y = 1.18 * s; g.add(head);
  return shadowy(g);
}
export function ring(color = PAL.sage, R = 1.5, t = .07) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(R, t, 24, 120), clay(color, { transparent: true, opacity: .85 }));
  m.rotation.x = Math.PI / 2; return shadowy(m);
}
let rupeeTex = null;
function rupeeTexture() {
  if (rupeeTex) return rupeeTex;
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  x.fillStyle = "#F0C66B"; x.fillRect(0, 0, 256, 256); x.fillStyle = "#B9862F"; x.font = "700 150px Inter, system-ui, sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText("₹", 128, 140);
  rupeeTex = new THREE.CanvasTexture(c); rupeeTex.colorSpace = THREE.SRGBColorSpace; return rupeeTex;
}
export function coin() {
  const side = clay(PAL.butter), face = new THREE.MeshPhysicalMaterial({ map: rupeeTexture(), roughness: .4, clearcoat: .5, clearcoatRoughness: .3 });
  const m = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, .13, 48), [side, face, side]); return shadowy(m);
}
export function check(s = .4, color = PAL.green, r = .07) {
  const path = new THREE.CatmullRomCurve3([new THREE.Vector3(-1 * s, 0, 0), new THREE.Vector3(-.35 * s, -.6 * s, 0), new THREE.Vector3(1 * s, .75 * s, 0)], false, "catmullrom", .05);
  return shadowy(new THREE.Mesh(new THREE.TubeGeometry(path, 40, r, 12, false), clay(color)));
}
export function block(color, w = .9, h = .32, d = .9) { return shadowy(rounded(w, h, d, .08, color)); }
export function plus(color = PAL.terra) {
  const g = new THREE.Group(); g.add(rounded(.5, .16, .16, .06, color)); const v = rounded(.16, .5, .16, .06, color); g.add(v); return shadowy(g);
}

/* ---------- a scene with shared light, camera language and a soft shadow floor ---------- */
function makeScene(canvas, { fov = 32, cam = [0, 1.4, 8], look = [0, .6, 0], floorY = -1.2 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;
  const camera = new THREE.PerspectiveCamera(fov, 1, .1, 100); camera.position.set(...cam); camera.lookAt(...look);
  scene.add(new THREE.HemisphereLight(0xFFF8EE, 0x1E4A44, .55));
  const sun = new THREE.DirectionalLight(0xFFF1DE, 1.5); sun.position.set(4, 8, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(small ? 512 : 1024, small ? 512 : 1024); sun.shadow.radius = 6; sun.shadow.bias = -.0005;
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: .5, far: 30 }); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .06 })); floor.rotation.x = -Math.PI / 2; floor.position.y = floorY; floor.receiveShadow = true; scene.add(floor);
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); };
  size(); new ResizeObserver(size).observe(canvas);
  let visible = false, raf = 0, ticks = [];
  const loop = t => { ticks.forEach(f => f(t / 1000)); renderer.render(scene, camera); if (visible && !reduce) raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(loop); }, { rootMargin: "100px" }).observe(canvas);
  const kick = () => { if (reduce) { ticks.forEach(f => f(0)); renderer.render(scene, camera); } };
  return { THREE, scene, camera, renderer, onTick: f => ticks.push(f), kick, render: () => renderer.render(scene, camera) };
}
/* a tiny spring for scene objects: value chases a target with weight */
function springVal(v = 0) { return { v, t: v, vel: 0, step(k = .09, d = .72) { this.vel = (this.vel + (this.t - this.v) * k) * d; this.v += this.vel; return this.v; } }; }
const float = (o, t, amp, speed, phase) => { o.position.y = o.userData.y0 + Math.sin(t * speed + phase) * amp; };

/* ---------- scenes ---------- */
export function heroScene(canvas) {
  const S = makeScene(canvas, { fov: 30, cam: [0, 1.2, 13.5], look: [0, .1, 0], floorY: -2.05 });
  const g = new S.THREE.Group(); S.scene.add(g);
  const place = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.userData.y0 = y; o.userData.r0 = [rx, ry, rz]; g.add(o); return o; };
  const doc = place(policyDoc(), .2, .9, 0, -.12, -.35, .08);
  const rng = place(ring(PAL.sage, 1.55, .08), .1, -1.15, .6, Math.PI / 2 + .1, 0, 0);
  const fam = [[PAL.green, 1, -.5], [PAL.terra, .92, .35], [PAL.sky, .66, -.05]].map(([c, s, x], i) => place(figure(c, s), x, -1.95, .6 + (i === 2 ? .45 : 0), 0, .2 - i * .2, 0));
  const c1 = place(coin(), 1.95, 1.75, -.6, 1.2, .2, .3), c2 = place(coin(), 2.25, 1.2, -.4, 1.35, -.3, -.2);
  const stack = new S.THREE.Group(); [PAL.green2, PAL.sage, PAL.cream].forEach((c, i) => { const b = block(c, .8, .3, .8); b.position.y = i * .34; b.rotation.y = i * .25; stack.add(b); }); place(stack, -2.1, -1.55, -.6, 0, .4, 0);
  const tick = place(check(.28, PAL.green, .08), 1.35, 2.2, -.8, 0, .3, -.1);
  const pls = place(plus(PAL.terra), 2.2, -.9, .9, .3, .5, .2);
  const all = [doc, rng, ...fam, c1, c2, stack, tick, pls];
  let scrollP = 0, px = 0, py = 0;
  addEventListener("scroll", () => { scrollP = Math.min(1, scrollY / innerHeight); }, { passive: true });
  if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; }, { passive: true });
  const cx = springVal(), cy = springVal(), sp = springVal();
  S.onTick(t => {
    all.forEach((o, i) => { if (o !== rng && !fam.includes(o)) float(o, t, .08, .7 + i * .07, i * 1.3); });
    doc.rotation.y = doc.userData.r0[1] + Math.sin(t * .35) * .06;
    c1.rotation.z = .3 + Math.sin(t * .6) * .08; c2.rotation.z = -.2 + Math.sin(t * .5 + 1) * .08;
    rng.scale.setScalar(1 + Math.sin(t * .8) * .015);
    cx.t = px * .6; cy.t = -py * .35; sp.t = scrollP; cx.step(.05, .8); cy.step(.05, .8); sp.step(.06, .78);
    g.rotation.y = cx.v * .35 + sp.v * .35; g.position.y = sp.v * 1.2; g.rotation.x = cy.v * .15;
  });
  S.kick(); return S;
}
/* #01: family figures enter and leave as dependants are added */
export function familyScene(canvas) {
  const S = makeScene(canvas, { fov: 30, cam: [0, 1.6, 9], look: [0, .5, 0], floorY: 0 });
  const colors = { Self: PAL.green, Spouse: PAL.terra, "Child 1": PAL.sky, "Child 2": PAL.butter, Father: PAL.sage, Mother: PAL.rose };
  const sizes = { Self: 1, Spouse: .95, "Child 1": .66, "Child 2": .6, Father: 1.02, Mother: .96 };
  const fig = new Map(); const base = new S.THREE.Group(); S.scene.add(base);
  const plate = block(PAL.cream, 6.2, .14, 2.2); plate.position.y = -.07; base.add(plate);
  function layout(list) {
    const xs = list.map((_, i) => (i - (list.length - 1) / 2) * 1.25);
    list.forEach((k, i) => { let f = fig.get(k); if (!f) { f = { o: figure(colors[k] || PAL.sage, sizes[k] || .9), s: springVal(0), x: springVal(xs[i]) }; f.o.position.set(xs[i], 0, 0); base.add(f.o); fig.set(k, f); } f.s.t = 1; f.x.t = xs[i]; f.out = false; });
    fig.forEach((f, k) => { if (!list.includes(k)) { f.s.t = 0; f.out = true; } });
    S.kick();
  }
  S.onTick(t => { fig.forEach((f, k) => { const s = Math.max(0, f.s.step(.12, .68)); f.o.scale.setScalar(s); f.o.position.x = f.x.step(.1, .72); f.o.position.y = Math.sin(t * 1.4 + f.o.position.x) * .03;
    if (f.out && s < .02) { base.remove(f.o); fig.delete(k); } }); base.rotation.y = Math.sin(t * .3) * .08; });
  if (reduce) S.onTick(() => fig.forEach(f => { f.o.scale.setScalar(f.s.t); f.o.position.x = f.x.t; }));
  return { ...S, layout };
}
/* #02: the coverage ring grows as top-up blocks stack on the base block */
export function coverScene(canvas) {
  const S = makeScene(canvas, { fov: 30, cam: [0, 3.2, 9], look: [0, .7, 0], floorY: 0 });
  const base = block(PAL.green, 1.5, .5, 1.5); base.position.y = .25; S.scene.add(base);
  const ringO = ring(PAL.sage, 2, .08); ringO.position.y = .25; S.scene.add(ringO);
  const tops = [0, 1, 2, 3, 4].map(i => { const b = block([PAL.sage, PAL.cream, PAL.butter, PAL.terra, PAL.sky][i], 1.2 - i * .06, .34, 1.2 - i * .06); b.position.y = .5 + .17 + i * .36; b.rotation.y = i * .22; b.scale.setScalar(.001); S.scene.add(b); return { o: b, s: springVal(0) }; });
  const R = springVal(1);
  let n = 0; function set(count, frac) { n = count; tops.forEach((b, i) => { b.s.t = i < count ? 1 : 0; }); R.t = 1 + frac * .55; S.kick(); }
  S.onTick(t => { tops.forEach((b, i) => { const s = Math.max(.001, b.s.step(.14, .66)); b.o.scale.setScalar(s); }); const r = R.step(.08, .74); ringO.scale.set(r, r, 1);
    ringO.position.y = .25 + Math.sin(t * .9) * .04; S.scene.rotation.y = Math.sin(t * .25) * .15; });
  if (reduce) S.onTick(() => { tops.forEach(b => b.o.scale.setScalar(Math.max(.001, b.s.t))); ringO.scale.set(R.t, R.t, 1); });
  return { ...S, set };
}
/* #03: one shared pool, four people drawing from it */
export function floaterScene(canvas) {
  const S = makeScene(canvas, { fov: 30, cam: [0, 3.6, 9.5], look: [0, .6, 0], floorY: 0 });
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 1.6, 64, 1, true), clay(PAL.cream, { transparent: true, opacity: .35, side: THREE.DoubleSide })); tank.position.y = .8; S.scene.add(tank);
  const water = new THREE.Mesh(new THREE.CylinderGeometry(1.08, 1.08, 1.5, 64), clay(PAL.green2, { transparent: true, opacity: .88 })); water.castShadow = true; S.scene.add(water);
  const rim = ring(PAL.sage, 1.15, .06); rim.position.y = 1.6; S.scene.add(rim);
  const fam = [[PAL.green, 1], [PAL.terra, .95], [PAL.sky, .66], [PAL.butter, .6]].map(([c, s], i) => { const a = Math.PI * (.95 + i * .37); const o = figure(c, s); o.position.set(Math.cos(a) * 2.3, 0, Math.sin(a) * 2.3 * .6 + .4); o.lookAt(0, 0, 0); S.scene.add(o); return { o, hop: springVal(0) }; });
  const level = springVal(1);
  function set(frac, who) { level.t = frac; if (who != null && fam[who]) { fam[who].hop.v = .35; } S.kick(); }
  S.onTick(t => { const l = Math.max(.02, level.step(.06, .8)); water.scale.y = l; water.position.y = .05 + .75 * l; fam.forEach((f, i) => { f.o.position.y = Math.max(0, f.hop.step(.12, .7)) + Math.sin(t * 1.3 + i) * .02; }); S.scene.rotation.y = Math.sin(t * .2) * .12; });
  if (reduce) S.onTick(() => { water.scale.y = Math.max(.02, level.t); water.position.y = .05 + .75 * level.t; });
  return { ...S, set };
}
/* #05: ₹ coins stack with the premium */
export function coinScene(canvas) {
  const S = makeScene(canvas, { fov: 30, cam: [0, 2.6, 8], look: [0, 1.1, 0], floorY: 0 });
  const coins = []; for (let i = 0; i < 12; i++) { const c = coin(); c.position.set((i % 2 ? .06 : -.04), 6, 0); c.rotation.y = i * .7; c.visible = false; S.scene.add(c); coins.push({ o: c, y: springVal(6), on: false, i }); }
  const doc = policyDoc(); doc.scale.setScalar(.75); doc.position.set(-1.9, .75, -.4); doc.rotation.set(-.1, .5, .05); S.scene.add(doc);
  function set(n) { coins.forEach((c, i) => { const on = i < n; if (on && !c.on) { c.o.visible = true; c.y.v = 3.5 + i * .14; } c.on = on; c.y.t = on ? .07 + i * .14 : 6; }); S.kick(); }
  S.onTick(t => { coins.forEach(c => { c.o.position.y = c.y.step(.11, .7); if (!c.on && c.o.position.y > 5.5) c.o.visible = false; }); doc.position.y = .75 + Math.sin(t * .7) * .05; S.scene.rotation.y = Math.sin(t * .25) * .12; });
  if (reduce) S.onTick(() => coins.forEach(c => { c.o.position.y = c.y.t; c.o.visible = c.on; }));
  return { ...S, set };
}
window.Scenes = { heroScene, familyScene, coverScene, floaterScene, coinScene };
dispatchEvent(new Event("scenes-ready"));

