// Fig 1 · The cover gauge.
// A carriage carries five stepped gauge blocks, one per top-up stop (Nil, 2, 3, 4, 5 Lac). A dial gauge's plunger
// rides on the block under it, so the needle reads total cover: ₹5L base plus the top-up. A latch rod fixed to the
// carriage reaches into the flex button's housing while the carriage sits at Nil, so the button can't be pressed;
// choose any top-up and the rod withdraws. That is the portal's rule: integrated flex unlocks only with a top-up.
// Every number comes from the redesigned screens: base ₹5,00,000 at ₹0, 3 Lac top-up at ₹4,500 (the only rate
// shown), Double the Room Rent Limit flex at ₹2,613.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../kit/iso-kit.mjs";
import { kitScript } from "../scripts/inline-kit.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--dark") ? "dark" : "light";
const OUT = process.argv.find((a) => a.startsWith("--out="))?.slice(6) || join(HERE, theme === "light" ? "cover-gauge.html" : "cover-gauge-dark.html");

/* ---------- truth ---------- */
const MODEL = {
  base: 500000,
  stops: [0, 200000, 300000, 400000, 500000],      // slider stops on the base policy screen
  rate: [0, null, 4500, null, null],               // only the 3 Lac premium is shown on the screens
  flex: { name: "Double the Room Rent Limit", premium: 2613 },
};

/* ---------- world ---------- */
const WIDTH = 600, HEIGHT = 380;
const PLATE = { x: -150, y: -66, w: 314, d: 132, r: 8 };
const PLATE_H = 12, FOOT_H = 5;

const MAG = { x: -136, y: -22, w: 44, d: 40, r: 3 };
const MAG_H = 24;
const POST = [-122, -2];
const POST_TOP = 126;
const CLAMP_Z = 102;

const DIAL = [30, 0];
const DIAL_R = 21;
const DIAL_Z = 84;
const DIAL_H = 10;
const DIAL_TOP = DIAL_Z + DIAL_H;

const RAIL_FROM = -46, RAIL_TO = 104;
const CARRIAGE = { x: -40, y: -24, w: 80, d: 48, r: 3 };
const CARRIAGE_Z = 3, CARRIAGE_TOP = 8;
const BLOCK_W = 12, STEP = 14, FIRST = -36;
const BLOCKS = MODEL.stops.map((v) => 4 + (v / 100000) * 4);    // Nil 4, 2 Lac 12, 3 Lac 16, 4 Lac 20, 5 Lac 24
const centreOf = (i) => FIRST + STEP * i + BLOCK_W / 2;
const STOPS = BLOCKS.map((_, i) => DIAL[0] - centreOf(i));        // carriage x that puts block i under the plunger
const REACH = [STOPS[STOPS.length - 1] - 4, STOPS[0] + 4];
const TIP_R = 2.6;

const ROD_Y = 30, ROD_Z = 8;                                      // latch rod, in front of the rails
const ARM = { x: 30, y: 24, w: 10, d: 10, r: 1.4 };              // carriage bracket that carries the rod
const ROD_FROM = 40, ROD_TO = 76;                                 // rod, carriage-local x
const HOUSING = { x: 130, y: ROD_Y - 12, w: 22, d: 24, r: 3 };    // flex button housing
const HOUSING_H = 22;
const BUTTON = [HOUSING.x + 12, ROD_Y];
const PRESS = 5;                                                  // button travel
const ENGAGE = HOUSING.x + 2;                                     // rod tip past this x = latched

const P = k.fitProjection(
  [...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0), [POST[0], POST[1], POST_TOP + 2], [DIAL[0] + DIAL_R, 0, DIAL_TOP], [BUTTON[0], BUTTON[1], HOUSING_H + 14]],
  WIDTH, HEIGHT, { pad: 26, azimuth: 40 },
);
const at = (p) => k.iso(p, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (pts, style) => k.dotsSvg(pts, style);
const byDepth = (pts) => [...pts].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

/* ---------- base ---------- */
function plate() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 22))) {
    out.push(S(k.cylinder(x, y, 7, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid", inner: L(k.sideSeam(PLATE, -PLATE_H / 2, P, 8), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at([x, y, 0])), { size: 0.5 }));
  // ruler strip under the carriage's travel: one major tick per top-up stop
  const strip = { x: RAIL_FROM - 2, y: PLATE.y + PLATE.d - 16, w: RAIL_TO - RAIL_FROM + 4, d: 7, r: 1 };
  out.push(S(k.slabOf(strip, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const t = k.topTicks(strip.x + 4, strip.x + strip.w - 4, 3.5, 4, strip.y + 0.8, 0.6, [2, 3.6], P);
  out.push(L(t.minor, { tone: "lo" }), L(t.major, { tone: "mid" }));
  out.push(D([at([strip.x + 2, strip.y + 3.5, 0.6]), at([strip.x + strip.w - 2, strip.y + 3.5, 0.6])], { size: 0.45 }));
  // label plate with three rule lines (printed text)
  const label = { x: PLATE.x + 14, y: PLATE.y + PLATE.d - 30, w: 46, d: 18, r: 1.5 };
  out.push(S(k.slabOf(label, 0, 0.8, P, 4), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(label, 1.6), 0.8, P, 4), { tone: "faint" }));
  [[6, 34], [10, 26], [14, 30]].forEach(([dy, w]) => out.push(L(k.lineOnTop([label.x + 5, label.y + dy], [label.x + 5 + w, label.y + dy], 0.8, P), { tone: "lo", free: true })));
  out.push(D([at([label.x + 2.6, label.y + 3, 0.8]), at([label.x + label.w - 2.6, label.y + 3, 0.8])], { size: 0.4 }));
  return out.join("");
}

function rails() {
  const out = [];
  for (const y of [-20, 15]) {
    out.push(S(k.slabOf({ x: RAIL_FROM, y, w: RAIL_TO - RAIL_FROM, d: 5, r: 1 }, 0, 3, P, 3, 0.4), { tone: "mid" }));
    out.push(D([RAIL_FROM + 6, (RAIL_FROM + RAIL_TO) / 2, RAIL_TO - 6].map((x) => at([x, y + 2.5, 3])), { size: 0.4 }));
  }
  for (const x of [RAIL_FROM - 5, RAIL_TO]) {
    out.push(S(k.slabOf({ x, y: -23, w: 5, d: 46, r: 1.2 }, 0, 7, P, 3, 0.5), { tone: "mid" }));
    out.push(D([at([x + 2.5, -18, 7]), at([x + 2.5, 18, 7])], { size: 0.45 }));
  }
  // rod guide: a low saddle on the plate that the latch rod slides through, so the rod is held
  const guide = { x: RAIL_TO + 2, y: ROD_Y - 4, w: 8, d: 8, r: 1.2 };
  out.push(S(k.slabOf(guide, 0, ROD_Z - 2, P, 3, 0.4), { tone: "lo" }));
  return out.join("");
}

/* ---------- the dial fixture ---------- */
function fixture() {
  const out = [];
  out.push(S(k.slabOf(MAG, 0, 11, P, 6, 0.8), { tone: "mid", inner: L(k.sideSeam(MAG, 5.5, P, 6), { tone: "faint" }) }));
  out.push(S(k.slabOf(k.insetPlan(MAG, 0.8), 11, MAG_H - 11, P, 6, 0.8), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(MAG, 3), MAG_H, P), { tone: "faint" }));
  out.push(D([at([MAG.x + 5, MAG.y + 5, MAG_H]), at([MAG.x + 5, MAG.y + MAG.d - 5, MAG_H]), at([MAG.x + MAG.w - 5, MAG.y + 5, MAG_H])], { size: 0.45 }));
  const knob = [MAG.x + 32, MAG.y + 28];
  out.push(S(k.cylinder(knob[0], knob[1], 6, MAG_H, 4, P, 32), { tone: "mid" }));
  out.push(L(k.knurl(knob[0], knob[1], 6, MAG_H, MAG_H + 4, 36, P), { tone: "lo" }));
  out.push(L(k.lineOnTop([knob[0], knob[1]], [knob[0] + 6, knob[1]], MAG_H + 4, P), { tone: "hi" }));
  out.push(D([at([knob[0], knob[1], MAG_H + 4])], { size: 0.5, tone: "hi" }));
  out.push(S(k.cylinder(POST[0], POST[1], 5, MAG_H, 4, P, 28), { tone: "mid" }));
  const clamp = { x: POST[0] - 7, y: POST[1] - 7, w: 14, d: 14, r: 2.5 };
  out.push(S(k.cylinder(POST[0], POST[1], 3.2, MAG_H + 4, CLAMP_Z - MAG_H - 4, P, 28), { tone: "mid", crease: "none" }));
  out.push(L([60, 82].map((z) => k.sideArc(POST[0], POST[1], 3.2, z, P, 16)).join(""), { tone: "faint" }));
  out.push(S(k.slabOf(clamp, CLAMP_Z, 12, P, 4, 0.6), { tone: "mid" }));
  out.push(S(k.cylinder(POST[0], POST[1], 3.2, CLAMP_Z + 12, POST_TOP - CLAMP_Z - 12, P, 28), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(POST[0], POST[1], 3.8, POST_TOP, 2, P, 28), { tone: "mid" }));
  const arm = { x: POST[0] + 7, y: POST[1] - 3, w: DIAL[0] - DIAL_R - POST[0] - 7 + 2, d: 6, r: 2 };
  out.push(S(k.slabOf(arm, CLAMP_Z + 2, 4, P, 4, 0.5), { tone: "mid" }));
  out.push(D([at([arm.x + 4, arm.y + 3, CLAMP_Z + 6]), at([arm.x + arm.w / 2, arm.y + 3, CLAMP_Z + 6]), at([arm.x + arm.w - 5, arm.y + 3, CLAMP_Z + 6])], { size: 0.45 }));
  const thumb = [clamp.x + 7, clamp.y + clamp.d + 3];
  out.push(S(k.slabOf({ x: thumb[0] - 1.4, y: clamp.y + clamp.d, w: 2.8, d: 3, r: 0.8 }, CLAMP_Z + 3, 4, P, 2), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(thumb[0], thumb[1] + 1.4, 2.6, CLAMP_Z + 2, 6, P, 20), { tone: "mid" }));
  out.push(L(k.knurl(thumb[0], thumb[1] + 1.4, 2.6, CLAMP_Z + 2, CLAMP_Z + 8, 18, P), { tone: "lo" }));
  return out.join("");
}

/* ---------- the carriage, built at x = 0 ---------- */
function carriage() {
  const out = [`<path class="iso-halo" d="${k.haloOf(k.insetPlan(CARRIAGE, 3), CARRIAGE_Z, 0.1, P)}" style="filter:blur(4px)"/>`];
  // latch rod: bracket on the carriage's front edge, rod along +x through the guide into the housing
  out.push(S(k.slabOf({ x: ROD_FROM, y: ROD_Y - 1.8, w: ROD_TO - ROD_FROM, d: 3.6, r: 1.6 }, ROD_Z - 1.8, 3.6, P, 4, 0.3), { tone: "hi", crease: "lo" }));
  out.push(S(k.slabOf(ARM, CARRIAGE_Z, ROD_Z + 3 - CARRIAGE_Z, P, 3, 0.4), { tone: "mid" }));
  out.push(D([at([ARM.x + 3, ARM.y + 5, ROD_Z + 3]), at([ARM.x + 7, ARM.y + 5, ROD_Z + 3])], { size: 0.4 }));
  // carriage body with bushings, rivets and side seam
  out.push(S(k.slabOf(CARRIAGE, CARRIAGE_Z, CARRIAGE_TOP - CARRIAGE_Z, P, 5, 0.6), { tone: "mid", inner: L(k.sideSeam(CARRIAGE, CARRIAGE_Z + 2.5, P, 5), { tone: "faint" }) }));
  for (const [x, y] of k.corners(CARRIAGE, 5)) out.push(S(k.cylinder(x, y, 2.4, CARRIAGE_TOP, 1.2, P, 16), { tone: "lo" }));
  out.push(D(k.corners(CARRIAGE, 5).map(([x, y]) => at([x, y, CARRIAGE_TOP + 1.2])), { size: 0.4 }));
  out.push(D([-30, -15, 0, 15, 30].map((x) => at([x, CARRIAGE.y + CARRIAGE.d - 2.4, CARRIAGE_TOP])), { size: 0.4, tone: "lo" }));
  out.push(L(k.lineOnTop([CARRIAGE.x, -15.5], [CARRIAGE.x + CARRIAGE.w, -15.5], CARRIAGE_TOP, P), { tone: "faint" }));
  out.push(L(k.lineOnTop([CARRIAGE.x, 15.5], [CARRIAGE.x + CARRIAGE.w, 15.5], CARRIAGE_TOP, P), { tone: "faint" }));
  // five stepped gauge blocks: as tall as their top-up
  BLOCKS.forEach((h, i) => {
    const plan = { x: FIRST + STEP * i, y: -12, w: BLOCK_W, d: 24, r: 1 };
    out.push(S(k.slabOf(plan, CARRIAGE_TOP, h, P, 3, 0.5), { tone: "hi", crease: "lo" }));
    out.push(L(k.planOutline(k.insetPlan(plan, 2), CARRIAGE_TOP + h, P, 3), { tone: "faint" }));
    out.push(D(Array.from({ length: i }, (_, j) => at([plan.x + plan.w / 2, plan.y + 5 + j * 3.6, CARRIAGE_TOP + h])), { size: 0.42, tone: "mid" }));
  });
  // handle on the front face
  const handle = [CARRIAGE.x + 10, CARRIAGE.y + CARRIAGE.d + 3];
  out.push(S(k.slabOf({ x: handle[0] - 2, y: CARRIAGE.y + CARRIAGE.d - 1, w: 4, d: 4, r: 1 }, CARRIAGE_Z + 1, 3, P, 2), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(handle[0], handle[1] + 1, 3, CARRIAGE_Z, 5, P, 20), { tone: "mid" }));
  out.push(L(k.knurl(handle[0], handle[1] + 1, 3, CARRIAGE_Z, CARRIAGE_Z + 5, 18, P), { tone: "lo" }));
  return out.join("");
}

/* ---------- the flex button housing ---------- */
function housing() {
  const out = [`<path class="iso-halo" d="${k.haloOf(HOUSING, 0, HOUSING_H, P)}"/>`];
  out.push(S(k.slabOf(HOUSING, 0, HOUSING_H, P, 5, 0.8), { tone: "mid", inner: L(k.sideSeam(HOUSING, 5, P, 5), { tone: "faint" }) }));
  out.push(L(k.planOutline(k.insetPlan(HOUSING, 2.5), HOUSING_H, P, 5), { tone: "faint" }));
  out.push(L(k.ring(BUTTON[0], BUTTON[1], 6.6, HOUSING_H, P, 32), { tone: "lo" }));
  out.push(D(k.corners(HOUSING, 4).map(([x, y]) => at([x, y, HOUSING_H])), { size: 0.45 }));
  // a lamp window on the front face: lights when flex is on
  out.push(L(k.sideRing([HOUSING.x + 18, HOUSING.y + HOUSING.d, 8], 2, "y", P, 20), { tone: "lo" }));
  return out.join("");
}
function button() {
  const out = [];
  out.push(S(k.cylinder(BUTTON[0], BUTTON[1], 3.4, HOUSING_H - PRESS, PRESS + 4, P, 20), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(BUTTON[0], BUTTON[1], 6, HOUSING_H + 4, 4.5, P, 32, 0.5), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(BUTTON[0], BUTTON[1], 6, HOUSING_H + 4, HOUSING_H + 8.5, 32, P), { tone: "lo" }));
  out.push(L(k.ring(BUTTON[0], BUTTON[1], 3.6, HOUSING_H + 8.5, P, 24), { tone: "faint" }));
  return out.join("");
}

/* ---------- the dial gauge ---------- */
function plunger() {
  return [S(k.cylinder(DIAL[0], DIAL[1], TIP_R, 0, 2.4, P, 20), { tone: "hi", lit: true }),
    S(k.cylinder(DIAL[0], DIAL[1], 1.4, 2.4, 52, P, 16), { tone: "hi", crease: "none", lit: true })].join("");
}
function dial() {
  const out = [];
  const [x, y] = DIAL;
  out.push(S(k.cylinder(x, y, 2.9, 56, DIAL_Z - 56, P, 20), { tone: "mid" }));
  out.push(L(k.sideArc(x, y, 2.9, 64, P, 12), { tone: "lo" }));
  out.push(S(k.slabOf({ x: x - DIAL_R - 6, y: -4, w: 8, d: 8, r: 1.5 }, DIAL_Z + 2, CLAMP_Z + 2 - DIAL_Z - 2, P, 3, 0.4), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, DIAL_R, DIAL_Z, DIAL_H, P, 64, 0.8), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, DIAL_R, DIAL_TOP - 3.4, DIAL_TOP, 84, P, 0.3), { tone: "lo" }));
  out.push(L(k.sideArc(x, y, DIAL_R, DIAL_TOP - 3.4, P, 40), { tone: "faint" }));
  out.push(L(k.ring(x, y, DIAL_R - 2.2, DIAL_TOP, P, 64), { tone: "lo" }));
  const ticks = k.radialTicks(x, y, DIAL_R - 3, 50, 5, DIAL_TOP, [1.3, 2.8], P);   // 50 ticks = 10 Lac a turn, major every 1 Lac
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(S(k.slabOf({ x: x + DIAL_R - 1, y: -2.4, w: 5, d: 4.8, r: 1.2 }, DIAL_Z + 2, 5, P, 3), { tone: "mid" }));
  out.push(S(k.slabOf({ x: x + DIAL_R + 3.6, y: -3.2, w: 2.6, d: 6.4, r: 1.2 }, DIAL_Z + 1.2, 6.6, P, 3), { tone: "mid" }));
  out.push(L(k.ring(x, y, 1.6, DIAL_TOP, P, 16), { tone: "mid" }));
  out.push(k.faceTextSvg(k.topMatrix([x, y + 9], DIAL_TOP, P, "x"), "LAC", { size: 2.4, tone: "lo", anchor: "middle" }));
  return out.join("");
}
const needleAt = (lac) => {
  const angle = (lac / 10) * Math.PI * 2;
  const [x, y] = DIAL;
  return k.lineOnTop([x - Math.sin(angle) * 3.4, y + Math.cos(angle) * 3.4], [x + Math.sin(angle) * (DIAL_R - 4), y - Math.cos(angle) * (DIAL_R - 4)], DIAL_TOP + 0.2, P);
};

const start = STOPS[2];
const svg = k.figureSvg({
  width: WIDTH, height: HEIGHT,
  label: "A cover gauge on a surface plate. A carriage on two rails carries five stepped gauge blocks, one for each top-up stop: Nil, 2, 3, 4 and 5 Lac. A dial gauge's plunger rests on the block under it, and the needle reads total cover, 5 Lac base plus the top-up. A latch rod fixed to the carriage reaches into the flex button's housing when the carriage is at Nil, so flex can't be pressed until a top-up is chosen.",
  body: [
    plate(), rails(), fixture(),
    `<g data-part="carriage" transform="${k.translateAlong(P, [start, 0, 0])}">${carriage()}</g>`,
    housing(),
    `<g data-part="lamp" class="cg-lamp"><path d="${k.sideRing([HOUSING.x + 18, HOUSING.y + HOUSING.d, 8], 1.4, "y", P, 20)}"/></g>`,
    `<g data-part="button" role="button" tabindex="-1" aria-label="Flex: ${MODEL.flex.name}" transform="${k.translateAlong(P, [0, 0, 0])}" style="cursor:pointer">${button()}</g>`,
    `<g data-part="plunger" transform="${k.translateAlong(P, [0, 0, CARRIAGE_TOP + BLOCKS[2]])}">${plunger()}</g>`,
    dial(),
    `<path data-part="needle" class="iso-line" data-tone="lit" data-free="start" d="${needleAt(5 + MODEL.stops[2] / 100000)}" style="stroke-width:1.1"/>`,
  ],
});

const live = `
if (window.self !== window.top) document.documentElement.classList.add("embed");
const P = ${JSON.stringify(P)};
const M = ${JSON.stringify(MODEL)};
const BLOCKS = ${JSON.stringify(BLOCKS)}, STOPS = ${JSON.stringify(STOPS)}, REACH = ${JSON.stringify(REACH)};
const DIAL = ${JSON.stringify(DIAL)}, DIAL_R = ${DIAL_R}, DIAL_TOP = ${DIAL_TOP}, STEP = ${STEP}, BLOCK_W = ${BLOCK_W}, FIRST = ${FIRST}, TIP_R = ${TIP_R}, BASE = ${CARRIAGE_TOP};
const ROD_TO = ${ROD_TO}, ENGAGE = ${ENGAGE}, PRESS = ${PRESS};
const stage = document.querySelector(".iso-stage"), svg = stage.querySelector("svg");
const carriage = svg.querySelector('[data-part="carriage"]'), plunger = svg.querySelector('[data-part="plunger"]');
const needle = svg.querySelector('[data-part="needle"]'), btn = svg.querySelector('[data-part="button"]'), lamp = svg.querySelector('[data-part="lamp"]');
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const inr = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const heightUnder = (cx) => { let top = BASE; BLOCKS.forEach((h, i) => { const from = cx + FIRST + STEP * i, to = from + BLOCK_W; if (to > DIAL[0] - TIP_R && from < DIAL[0] + TIP_R) top = Math.max(top, BASE + h); }); return top; };
const stopNear = (cx) => STOPS.reduce((b, s, i) => (Math.abs(s - cx) < Math.abs(STOPS[b] - cx) ? i : b), 0);
const latched = (cx) => cx + ROD_TO > ENGAGE;
const needleAt = ${needleAt.toString().replace("k.lineOnTop", "lineOnTop")};
let x = ${start}, target = x, tip = { at: BASE + BLOCKS[2], rate: 0 }, press = { at: 0, rate: 0, want: 0 }, flex = false, deny = 0;
let frame = 0, last = 0, clock = 0, touring = true, visible = false, idle = 0;
/* the tour: Nil (try flex: locked) → 2 Lac → 3 Lac (flex on) → 5 Lac → 4 Lac (flex off) → back to Nil */
const TOUR = [[0, "try"], [1], [2, "on"], [4], [3, "off"], [2]];
let tourStep = -1;
function tourTick() { const i = Math.floor(clock / 2.4) % TOUR.length; if (i === tourStep) return; tourStep = i; const [s, act] = TOUR[i]; target = STOPS[s]; if (act) setTimeout(() => { if (!touring) return; if (act === "try") tryPress(); else if ((act === "on") !== flex) tryPress(); }, 1100); }
function tryPress() { if (latched(x)) { deny = 1; press.want = 0; return false; } flex = !flex; press.want = flex ? PRESS : 0; return true; }
function text() {
  const i = stopNear(x), lac = M.stops[i] / 100000, rate = M.rate[i];
  const cover = M.base + M.stops[i];
  let prem = rate === null ? null : rate + (flex ? M.flex.premium : 0);
  const top = i === 0 ? "Nil" : lac + " Lac";
  const p = prem === null ? "rate not shown" : inr(prem);
  const f = latched(x) ? " · flex locked" : flex ? " · flex on" + (prem === null ? " (+" + inr(M.flex.premium) + ")" : "") : "";
  return top + " · " + inr(cover) + " cover · " + p + f;
}
function draw() {
  carriage.setAttribute("transform", translateAlong(P, [x, 0, 0]));
  plunger.setAttribute("transform", translateAlong(P, [0, 0, tip.at]));
  btn.setAttribute("transform", translateAlong(P, [0, 0, -press.at]));
  needle.setAttribute("d", needleAt(5 + (tip.at - BASE - 4) / 4));
  lamp.style.opacity = (press.at / PRESS).toFixed(3);
  stage.classList.toggle("cg-locked", latched(x));
  const t = text(); if (readout.textContent !== t) readout.textContent = t;
  stage.setAttribute("aria-valuetext", t); stage.setAttribute("aria-valuenow", String(stopNear(x)));
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60; last = now;
  const calm = still.matches;
  if (touring) { clock += dt; tourTick(); }
  x = calm ? target : x + (target - x) * (1 - Math.exp(-dt / 0.3)); if (Math.abs(target - x) < 0.01) x = target;
  if (latched(x) && flex) { flex = false; press.want = 0; }   // returning to Nil releases flex, as the portal clears it
  const want = heightUnder(x);
  const sp = (o, w, k, c) => { for (let n = 0; n < 4; n++) { o.rate += ((w - o.at) * k - o.rate * c) * dt / 4; o.at += o.rate * dt / 4; } if (Math.abs(w - o.at) < 0.005 && Math.abs(o.rate) < 0.005) { o.at = w; o.rate = 0; } };
  sp(tip, want, 420, calm ? 41 : 26);
  if (deny > 0) { deny = Math.max(0, deny - dt * 2.2); press.want = Math.sin((1 - deny) * Math.PI) * 1.4; } else if (!flex) press.want = 0;
  sp(press, press.want, 600, calm ? 49 : 30);
  draw();
  const settled = !touring && x === target && tip.rate === 0 && press.rate === 0 && deny === 0 && press.at === press.want;
  frame = visible && !settled ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
const hold = () => { touring = false; clearTimeout(idle); idle = setTimeout(() => { touring = !still.matches; clock = 0; tourStep = -1; run(); }, 5000); };
const steer = (to) => { hold(); target = clamp(to, REACH[0], REACH[1]); run(); };
new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
if (still.matches) touring = false;
stage.addEventListener("pointermove", (e) => { if (e.target.closest('[data-part="button"]')) return; const box = svg.getBoundingClientRect(); const share = clamp(((e.clientX - box.left) / box.width - 0.2) / 0.5, 0, 1); steer(REACH[0] + share * (REACH[1] - REACH[0])); });
stage.addEventListener("pointerleave", () => { if (!touring) target = STOPS[stopNear(target)]; run(); });
btn.addEventListener("click", (e) => { e.stopPropagation(); hold(); tryPress(); run(); });
stage.addEventListener("keydown", (e) => {
  const here = stopNear(target); let to = null;
  if (e.key === "ArrowUp" || e.key === "ArrowLeft") to = Math.min(STOPS.length - 1, here + 1);
  if (e.key === "ArrowDown" || e.key === "ArrowRight") to = Math.max(0, here - 1);
  if (e.key === "Home") to = 0; if (e.key === "End") to = STOPS.length - 1;
  if (e.key === " " || e.key === "Enter" || e.key === "f") { e.preventDefault(); hold(); tryPress(); run(); return; }
  if (to === null) return; e.preventDefault(); steer(STOPS[to]);
});
draw();
`;

const css = `<style>
.cg-lamp path { fill: var(--anatomy-lit, #000); }
.cg-lamp { opacity: 0; }
.iso-stage { outline: none; }
html.embed, html.embed body { background: #FAF7F2 !important; color-scheme: light; } html.embed .iso-page { padding: 0 !important; margin: 0 auto !important; }
.iso-stage:focus-visible { box-shadow: 0 0 0 1px var(--anatomy-faint); border-radius: 8px; }
</style>`;

const body = css + k.plateHtml({
  fig: "Fig 1",
  title: "The cover gauge",
  hint: "Hover or ↑↓ · space for flex",
  readout: "3 Lac · ₹8,00,000 cover · ₹4,500",
  keys: [
    { mark: "lit", label: "Plunger and needle: total cover, 5 Lac base plus the top-up" },
    { mark: "raised", label: "Five gauge blocks: Nil, 2, 3, 4 and 5 Lac top-up" },
    { mark: "edge", label: "Latch rod: holds the flex button while there's no top-up" },
  ],
  caption: "Each block is as tall as its top-up, so the needle always reads base plus top-up. At Nil the latch rod reaches into the flex housing and the button won't press; choose any top-up and it withdraws. Rates are from the redesigned screens: only the 3 Lac top-up rate (₹4,500) and flex (₹2,613) are shown there.",
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Cover gauge: arrow keys choose a top-up, space presses the flex button" aria-valuemin="0" aria-valuemax="4" aria-valuenow="2">${svg}</div>`,
});

writeFileSync(OUT, k.pageHtml({ title: "The cover gauge", theme, body, script: kitScript() + live }));
console.log("wrote", OUT);
