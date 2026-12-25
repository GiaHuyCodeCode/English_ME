// One visual identity per hero: an icon (the thing you would draw to say who it is), a strike (the stroke every ordinary
// blow of theirs leaves) and an ultimate per star, all drawn with the hero's own icon and strike.
//
// A move is drawn synchronously, so the painter and the clock of the move being drawn are module state: every helper
// reads them, and a hero's drawing stays as short as a sketch.
import { hex } from "../../../core/index.js";
import * as K from "../heroines/_kit.js";
const { clamp, seg, ease, easeIn, sig, TAU, WHITE } = K;
export { clamp, TAU, WHITE };
export const { sin, cos, PI, abs, min, max, sqrt } = Math;

/** The painter, the move's clock (0..1), its ramp (dark, shadow, main, glow, white), a seeded hash and the running alpha. */
export let p, u = 0, C = [], h = () => 0, a = 1;
/** For a strike: how far it has been drawn (e) and rubbed out (q). */
export let e = 0, q = 0;
let art = null;

/** Colours that belong to the thing itself, whoever holds it: straw, bone, blood. Everything else wears the hero's ramp. */
export const X = Object.fromEntries(Object.entries({
  red: "#e5252a", wine: "#7a1026", gold: "#ffc83d", straw: "#f2c14e", orange: "#ff8a1f", blue: "#2f7bff", ice: "#a9e8ff", leaf: "#4fb84a",
  green: "#1f8f4d", pink: "#ff8fc0", purple: "#8b46e0", brown: "#7a4a24", steel: "#aeb8c6", iron: "#5b6474", black: "#211b2e", bone: "#f3ead6", skin: "#f2c29b",
}).map(([k, v]) => [k, hex(v)]));

/** Progress inside [x, y]: linear, eased out, eased in; `up` rises, holds and falls. */
export const s = (x, y) => seg(u, x, y);
export const so = (x, y) => ease(seg(u, x, y));
export const si = (x, y) => easeIn(seg(u, x, y));
export const up = (x, y, z, w) => seg(u, x, y) * (1 - seg(u, z, w));
export const at = K.at;

// ---- marks on the paper, all faded by the running alpha
export const B = (x0, y0, x1, y1, w, c, k = 1) => p.beam(x0, y0, x1, y1, w, c, a * k);
export const L = (x0, y0, x1, y1, c, k = 1) => p.line(x0, y0, x1, y1, c, a * k);
export const D = (x, y, r, c, k = 1) => { if (r > 0.3) p.disc(x, y, r, c, a * k); };
export const E = (x, y, rx, ry, c, k = 1) => { if (rx > 0.4 && ry > 0.4) p.ellipse(x, y, rx, ry, c, a * k); };
export const O = (x, y, r, w, c, k = 1) => { if (r > 0.5) p.ring(x, y, r, w, c, a * k); };
export const R = (x, y, w, ht, c, k = 1) => p.rect(x, y, w, ht, c, a * k);
export const P = (pts, c, k = 1) => p.poly(pts, c, a * k);
export const G = (x, y, r, c, k = 0.6) => { if (r > 1) p.glow(x, y, r, c, a * k); };
export const oval = (x, y, rx, ry, c, k = 1) => K.oval(p, x, y, rx, ry, c, a * k);
export const petal = (x, y, an, len, w, c, vein) => K.petal(p, x, y, an, len, w, c, a, vein);
export const flower = (x, y, r, n, rot, c, vein, core) => K.flower(p, x, y, r, n, rot, c, vein, core, a);
export const shard = (x, y, an, len, w) => K.shard(p, x, y, an, len, w, C, a);
export const star = (x, y, r, rot, c, n, inner) => K.star(p, x, y, r, rot, c, a, n, inner);
export const glint = (x, y, r, c = WHITE) => K.glint(p, x, y, r, c, a);
export const heart = (x, y, r, c) => K.heart(p, x, y, r, c, a);
export const wing = (x, y, dir, r, open, n, droop) => K.wing(p, x, y, dir, r, open, C, a, n, droop);
export const sword = (x, y, an, len, w) => K.sword(p, x, y, an, len, C, a, w);
export const palm = (x, y, r, an, curl) => K.palm(p, x, y, r, an, C, a, curl);
export const fist = (x, y, r, dir = 1) => K.fist(p, x, y, r, dir, C, a);
export const crescent = (x, y, r, rot, w, c = C[2], core = WHITE) => K.crescent(p, x, y, r, rot, w, c, core, a);
export const flame = (x, y, r, sway = 0) => K.flame(p, x, y, r, sway, C, a);
export const beast = (x, y, r, dir, jaw, ears) => K.beast(p, x, y, r, dir, jaw, C, a, ears);
export const butterfly = (x, y, r, flap, tilt) => K.butterfly(p, x, y, r, flap, C, a, tilt);
export const seal = (x, y, r, flat, rot, n) => K.seal(p, x, y, r, flat, rot, n, C, a);
export const hexa = (x, y, r, c, fill, fa) => K.hexa(p, x, y, r, c, a, fill, fa);
export const puff = (x, y, r, c, hi) => K.puff(p, x, y, r, c, a, hi);
export const Z = (x0, y0, x1, y1, amp = 14, seed = 1, k = 1, c = C[2]) => K.bolt(p, x0, y0, x1, y1, k, amp, h, seed, c, WHITE, a);
/** A blade-shaped stroke through three points, drawn to `head`, rubbed out from `tail`. */
export const cut = (A, M, Q, w = 6, head = e, tail = q, body = C[2], rim = C[1], core = WHITE) => K.bladeStroke(p, A, M, Q, head, tail, w, rim, body, core, a);
/** A tapering body along path(s) -> [x, y] (0 tail .. 1 head); returns its head. */
export const body = (path, w, from = 0, to = 1, n = 18) => (to - from > 0.02 ? K.body(p, path, w, C, a, n, from, to) : path(from));
/** Points of a path joined by straight beams, up to share k. */
export function trail(pts, w, c, k = 1, core = 0) {
  const n = (pts.length - 1) * clamp(k);
  for (let i = 0; i < n; i++) { const t = min(1, n - i), [x0, y0] = pts[i], [x1, y1] = pts[i + 1], x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; B(x0, y0, x, y, w, c); if (core) L(x0, y0, x, y, core); }
}

/** Draw fn in a frame of its own: moved to (x, y), scaled by k, turned by rot. */
export function W(x, y, k, rot = 0, fn, al = 1, flip = false) {
  if (al <= 0.02 || abs(k) <= 0.03 || a * al <= 0.02) return;
  const keep = [p.tx, p.ty, p.fx, p.cs, p.sn, p.k, p.cut, a], nx = p.toX(x, y), ny = p.toY(x, y), th = Math.atan2(p.sn, p.cs) + (p.fx < 0 ? -rot : rot);
  p.tx = nx; p.ty = ny; p.fx *= flip ? -1 : 1; p.cs = cos(th); p.sn = sin(th); p.k *= k; p.cut = 0; a *= al;
  fn();
  [p.tx, p.ty, p.fx, p.cs, p.sn, p.k, p.cut, a] = keep;
}
/** The hero's icon, about 40 px across at k = 1. */
export const I = (x, y, k = 1, rot = 0, al = 1, flip = false) => W(x, y, k, rot, art.icon, al, flip);
/** Draw fn with alpha al. */
export const F = (al, fn) => { const keep = a; a *= clamp(al); if (a > 0.02) fn(); a = keep; };
/** Draw fn on a clock of its own: 0..1 over [x, y] of the move. */
export function when(x, y, fn) {
  const keep = u;
  if (u < x || u > y) return;
  u = (u - x) / (y - x); fn(u); u = keep;
}
/** The hero's strike on a clock of its own over [x, y]. */
export function hit(x, y, dx = 0, dy = 0, k = 1, rot = 0, flip = false) {
  const ke = e, kq = q;
  when(x, y, () => { e = so(0, 0.36); q = s(0.55, 1); W(dx, dy, k, rot, art.hit, 1 - s(0.8, 1), flip); });
  e = ke; q = kq;
}

// ---- what a blow does to the ground and the air
export function boom(t0, k = 1, x = 0, y = 0) {
  const g = s(t0, min(1, t0 + 0.42)); if (g <= 0 || g >= 1) return;
const al = a * (1 - g * g);
  p.glow(x, y, (16 + 34 * g) * k, C[3], 0.7 * al); p.disc(x, y, 11 * k * (1 - ease(min(1, g * 1.9))), WHITE, al);
  for (let i = 0; i < 12; i++) { const an = h(i) * TAU, d = (8 + 46 * ease(g) * (0.45 + h(i + 3))) * k; p.disc(x + cos(an) * d, y + sin(an) * d * 0.75, (1 - g) * 2.6 + 0.4, i % 3 ? C[3] : C[2], al); }
  K.oval(p, x, 25, 52 * k * ease(g), 9 * k * ease(g), C[3], a * (1 - g));
}
export function rubble(t0, n = 10, spread = 44, high = 46, x = 0) { const g = s(t0, 1); if (g > 0) K.rubble(p, h, x, 24, n, g, C, a, spread, high); }
export function cracks(t0, n = 7, len = 46, x = 0) { const g = so(t0, t0 + 0.12); if (g > 0) K.cracks(p, h, x, 25, n, len * g, C[3], a * (1 - s(0.8, 1))); }
export function pillar(t0, w = 16, x = 0, c = C[3]) {
  const g = up(t0, t0 + 0.05, t0 + 0.22, t0 + 0.4); if (g <= 0) return;
  B(x, -90, x, 25, w * g + 4, C[2], 0.8); B(x, -90, x, 25, w * g, c); B(x, -90, x, 25, w * 0.45 * g, WHITE); oval(x, 25, w * 2.4 * so(t0, t0 + 0.3), 6, C[3], g);
}
/** Several strokes one after another: each [x0, y0, mx, my, x1, y1]. */
export function cuts(list, t0 = 0.15, dt = 0.07, w = 6, hold = 0.34) {
  list.forEach(([x0, y0, mx, my, x1, y1], i) => { const b = t0 + i * dt; cut([x0, y0], [mx, my], [x1, y1], w, so(b, b + 0.12), s(b + hold * 0.6, b + hold)); });
}

// ---- ways for a thing to arrive
/** Falls out of the sky on the target. */
export function slam(k = 2, t = 0.42, thing = I, rot = 0) {
  const f = si(0.06, t), g = s(t, t + 0.1), y = -96 + 92 * f;
  if (f < 1) for (let i = 0; i < 5; i++) L(-24 + i * 12, y - 34 - 14 * (i % 2), -24 + i * 12, y - 12, C[3], 0.8);
  F(1 - s(0.78, 1), () => W(0, y + 4 * sin(g * PI), 1, rot * (1 - f), () => thing(0, 0, k)));
  boom(t, 1.2, 0, 16); rubble(t, 12, 54, 50); cracks(t, 8, 54);
}
/** Rises huge behind the target, then does what act(progress) says. */
export function loom(k = 3, al = 0.9, y = -16) { const g = so(0, 0.26); F((1 - s(0.74, 0.96)) * al, () => I(0, y + 40 * (1 - g), k * (0.7 + 0.3 * g), 0, g)); }
/** n things circle the target and close on it. */
export function orbit(n = 6, r = 44, k = 0.5, t = 0.6, thing = I, turn = 5) {
  const g = so(0, 0.2), f = si(t - 0.16, t); if (f >= 1) return;
  for (let i = 0; i < n; i++) { const an = (i / n) * TAU + u * turn, d = r * (1.3 - 0.3 * g) * (1 - f); thing(cos(an) * d, sin(an) * d * 0.62 - 2, k * g, an * 0, g); }
}
/** n things fly in from the left, one behind another. fn(x, y, i, landed). */
export function volley(n, fn, t0 = 0.12, dt = 0.06, fly = 0.18, spread = 34, from = -104) {
  for (let i = 0; i < n; i++) {
    const b = t0 + i * dt, f = s(b, b + fly), y = ((i * 0.618) % 1 - 0.5) * spread, l = s(b + fly, b + fly + 0.2);
    if (f <= 0) continue;
    if (f < 1) fn(from + (0 - from) * f, y * (0.6 + 0.4 * f), i, 0);
    else if (l < 1) { O(0, y, 3 + 15 * l, 2.4 * (1 - l) + 0.6, i % 2 ? C[3] : WHITE); K.rays(p, 0, y, 5, 2, 8 + 16 * l, 0.2, i, C[3], a * (1 - l)); }
  }
}
/** n things rain on the target. fn(x, y, i). */
export function rain(n, fn, t0 = 0.12, span = 0.5, wide = 74, slant = 26) {
  for (let i = 0; i < n; i++) {
    const b = t0 + (i / n) * span, f = si(b, b + 0.17), x = (((i * 0.618) % 1) - 0.5) * wide * (i % 3 ? 0.6 : 1), l = s(b + 0.17, b + 0.36);
    if (f > 0 && f < 1) fn(x - slant * (1 - f), -90 + 108 * f, i); else if (l > 0 && l < 1) { oval(x, 23, 5 + 13 * l, 2 + 3 * l, C[3], 1 - l); D(x, 20 - 10 * l, 4 * (1 - l), WHITE); }
  }
}
/** Runs in from the left and through the target. fn(x, bob). */
export function charge(fn, t = 0.46, stop = 4) {
  const f = si(0.04, t), x = -112 + (112 + stop) * f;
  F(1 - s(0.76, 0.98), () => { if (f < 1) for (let i = 0; i < 6; i++) L(x - 30 - 9 * (i % 3), -18 + i * 8, x - 56 - 10 * i, -18 + i * 8, i % 2 ? C[2] : C[3]); fn(x, abs(sin(f * 14)) * 4 * (1 - f)); });
  boom(t, 1.25); rubble(t, 9, 48, 34);
}
/** n things gather from all around. fn(x, y, i, angle). */
export function swarm(n, fn, t = 0.5, r = 84) {
  for (let i = 0; i < n; i++) { const b = h(i + 60) * 0.22, f = so(b, t + h(i + 5) * 0.1), an = h(i) * TAU + (1 - f) * 2.2, d = r * (1 - f) + 6 + 13 * h(i + 9); fn(cos(an) * d, sin(an) * d * 0.72, i, an); }
}

// ---- the five moves of a hero
const run = (fn, one = 0.84) => (pp, uu, CC, hh, _fa, o) => { p = pp; u = uu; C = CC; h = hh; a = 1 - seg(uu, one, 1); fn(o); };

/** How the strike is swung for a body move: [turn, dx, dy, size, start, mirrored] per stroke. */
const SWING = {
  flat: [[0, 0, 0, 1, 0]], rise: [[-0.75, 0, 2, 1, 0]], fall: [[0.95, 0, -2, 1.05, 0]], low: [[0.12, 0, 12, 1, 0]],
  cross: [[-0.62, 0, 0, 1, 0], [0.62, 0, 0, 1, 0.16, true]], spin: [[0, 0, 0, 0.9, 0], [2.1, 0, 0, 0.9, 0.1], [4.2, 0, 0, 0.9, 0.2]],
  flurry: [[-0.35, -4, -12, 0.68, 0], [0.1, 6, 2, 0.68, 0.12], [0.4, -2, 13, 0.68, 0.24]], back: [[0.3, 0, 0, 1, 0, true]],
};
let seed = 5200;
/**
 * A hero with a picture for every blow (dances) instead of one stroke swung many ways: { dance: name } picks it.
 * Its own length is a finisher's; an ordinary technique plays it faster, inside its 0.55 s.
 */
function dance(strike, def, own) {
  const play = (side) => own((o) => def.dances[o.dance][side]?.(o), 0.8), shown = (side) => sig(strike.meta.name, def.by, { d: strike.meta.duration }, play(side)).draw;
  strike.meta.dances = Object.keys(def.dances);
  Object.assign(strike.meta, { duration: 0.8, size: [220, 170], origin: [110, 106] });
  // The heaviest of them, so that the measured cost holds for all.
  strike.meta.options.dance = def.heaviest;
  strike.draw = shown("front"); strike.drawBack = shown("back");
}
export function hero(id, def) {
  const own = (fn, one) => run((o) => { art = def; fn(o); }, one);
  const make = (name, desc, opt, fn) => { const m = sig(name, desc, { ...opt, seed: ++seed }, fn); return m; };
  const mark = make(id + " mark", def.is, { tags: ["mark"], d: 0.5, size: [130, 110], origin: [65, 62] }, own((o) => { const g = so(0, 0.3); I(0, 0, o.grow * (1.35 - 0.35 * g), 0, min(1, g * 1.6)); O(0, 0, 24 * o.grow * (0.6 + 0.7 * u), 1.4, C[3], 1 - u); }, 0.6));
  mark.meta.options.grow = 0.62;
  const strike = make(id + " strike", def.by, { tags: ["strike"], d: 0.5, size: [190, 140], origin: [95, 78] }, own((o) => {
    for (const [rot, dx, dy, k, t0, flip] of SWING[o.g] ?? SWING.flat) hit(t0, t0 + 0.74, dx, dy, k, rot, flip);
    if (o.v >= 3) when(0.12, 0.8, () => O(0, 0, 12 + 34 * so(0, 1), 2.4 * (1 - u) + 0.6, C[3], 1 - u));
    if (o.v >= 4) hit(0.2, 0.94, 0, 0, 1.25, (SWING[o.g] ?? SWING.flat)[0][0] + 0.5, true);
  }, 0.86));
  Object.assign(strike.meta.options, { g: "flat", v: 1 });
  if (def.dances) dance(strike, def, own);
  const ultis = {};
  for (const star of [1, 2, 3, 4]) if (def["u" + star]) { const [desc, d, fn] = def["u" + star]; ultis[star] = make(`${id} star ${star}`, desc, { tags: ["ultimate"], d, size: [240, 180], origin: [120, 112] }, own(fn)); }
  return { mark, strike, ultis };
}

/** A filled shape like P, laid out on the screen first: a turned outline with many points then costs no more than an upright one. */
export function S(pts, c, k = 1) {
  if (p.sn === 0) return P(pts, c, k);
  const to = pts.map(([x, y]) => [p.toX(x, y), p.toY(x, y)]), keep = [p.tx, p.ty, p.fx, p.cs, p.sn, p.k, p.cut];
  p.tx = 0; p.ty = 0; p.fx = 1; p.cs = 1; p.sn = 0; p.k = 1; p.cut = 0;
  P(to, c, k);
  [p.tx, p.ty, p.fx, p.cs, p.sn, p.k, p.cut] = keep;
}

/**
 * A hero's first-star ultimate and the blow that closes an ordinary combo, for the heroes in first-star.js. Both have a
 * layer behind the target (`back`) and one in front of it. `tell` is the ultimate's wind-up: the same effect asked for
 * with { tell: 1 }, played before the payoff so the arena falls quiet between the two. `seeds` starts a hero's own seeds.
 */
let extra = 5900;
export function firstStar(id, def, { tell, ult, fin, seeds }) {
  let at0 = seeds;
  const own = (fn) => run((o) => { art = def; fn(o); });
  const make = (name, desc, opt, front, back) => {
    const o = { ...opt, seed: at0 ? ++at0 : ++extra }, m = sig(name, desc, o, own(front));
    if (back) m.drawBack = sig(name, desc, o, own(back)).draw;
    return m;
  };
  const star1 = make(id + " star 1", ult.is, { tags: ["ultimate"], d: ult.d, size: [240, 180], origin: [120, 112] },
    (o) => (o.tell ? tell(o) : ult.front(o)), (o) => { if (!o.tell) ult.back(o); });
  star1.meta.options.tell = 0;
  if (!fin) return { star1 };
  const finish = make(id + " finish", fin.is, { tags: ["finisher"], d: fin.d, size: [200, 150], origin: [100, 88] }, fin.front, fin.back);
  return { star1, finish };
}

/** A heroine's ordinary blows: one effect, one picture per technique, asked for with { dance: name }. */
export function dances(id, by, pictures, heaviest, seed) {
  const own = (fn, one) => run((o) => fn(o), one), strike = sig(id + " strike", by, { tags: ["strike"], d: 0.8, seed }, () => {});
  dance(strike, { by, dances: pictures, heaviest }, own);
  return strike;
}
/** One blow with a layer behind the target and one in front of it; `tell` is its wind-up, asked for with { tell: 1 }. */
export function move(name, { is, d = 0.8, front, back, tell }, seed) {
  const opt = { tags: [tell ? "ultimate" : "finisher"], d, size: [220, 170], origin: [110, 106], seed };
  const m = sig(name, is, opt, run((o) => (o.tell ? tell(o) : front(o)))), behind = sig(name, is, opt, run((o) => { if (!o.tell) back(o); }));
  m.drawBack = behind.draw;
  if (tell) m.meta.options.tell = 0;
  return m;
}

/**
 * Pictures of their own for the signature techniques of a hero whose other blows keep the shared stroke: asked for with
 * { dance: name }, each { front, back }. Without a dance the strike draws its stroke as before.
 */
export function pictures(strike, list) {
  const by = strike.meta.desc;
  const stroke = strike.draw, under = strike.drawBack, d = strike.meta.duration;
  const shown = (side) => sig(strike.meta.name, by, { d }, run((o) => list[o.dance]?.[side](o))).draw;
  const front = shown("front"), back = shown("back");
  strike.meta.dances = [...new Set([...(strike.meta.dances ?? []), ...Object.keys(list)])];
  Object.assign(strike.meta, { size: [220, 170], origin: [110, 106] });
  strike.draw = (pp, t, o) => (list[o.dance] ? front : stroke)(pp, t, o);
  // A blow from an earlier list keeps the layer it had behind the target.
  strike.drawBack = (pp, t, o) => (list[o.dance] ? back : under)?.(pp, t, o);
}
