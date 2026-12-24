// Shapes and timing shared by the heroines' signature moves. The helpers only draw a part (a petal, a shard, a wing);
// each move composes its own silhouette and its own timing out of them.
import { clamp, fit, WHITE } from "../../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, burst, rays, bladeStroke, bolt, PAL5 } from "../_sig.js";

export { clamp, WHITE, ease, easeIn, fade, burst, rays, bladeStroke, bolt };
/** Bare stone: the one colour here that is not the hero's, for what has been petrified. */
export const STONE = fit(["#27272a", "#52525b", "#8b8b94", "#c4c4cc", "#fafafa"], 5);
export const TAU = Math.PI * 2;
const { cos, sin, PI } = Math;

/** Progress 0..1 of u inside [a, b]: linear, eased out, eased in. */
export const seg = (u, a, b) => clamp((u - a) / (b - a));
export const sOut = (u, a, b) => ease(seg(u, a, b));
export const sIn = (u, a, b) => easeIn(seg(u, a, b));
/** Up over [a, b], held, down over [c, d]. */
export const hold = (u, a, b, c, d) => seg(u, a, b) * (1 - seg(u, c, d));

/**
 * One signature move. draw(p, u, C, h, fa, o): u is 0..1 of its life, C the colour ramp (dark, shadow, main, glow, white),
 * h a seeded hash, fa the closing fade. Round moves open on the target (0, 0), the floor 24 px under it; `fwd` moves start
 * in the hero's hand and strike at o.reach.
 */
let seed = 1200;
export function sig(name, desc, { tags = [], d = 1, fwd = false, size, origin, seed: own } = {}, draw) {
  const meta = {
    name, desc, tags: ["signature", ...tags, ...(fwd ? ["directional"] : []), "one-shot"],
    size: size ?? (fwd ? [230, 130] : [220, 160]), origin: origin ?? (fwd ? [14, 72] : [110, 96]),
    duration: d, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: own ?? ++seed, ...(fwd ? { reach: 150 } : {}) },
  };
  return { meta, draw(p, t, o) { const u = t / d; draw(p, u, ramp(o), rnd(o.seed), fade(u, 0.82, 1), o); } };
}

export const at = (x, y, an, d) => [x + cos(an) * d, y + sin(an) * d];
/** Thin ellipse outline. */
export function oval(p, x, y, rx, ry, c, a, n = 28) {
  if (a <= 0.02 || rx < 1) return;
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([x + cos((i / n) * TAU) * rx, y + sin((i / n) * TAU) * ry]);
  p.polyline(pts, c, a);
}
/** A leaf or petal from its root, pointing along an. */
export function petal(p, x, y, an, len, w, c, a, vein) {
  if (a <= 0.02 || len < 1) return;
  const q = (d, s) => [x + cos(an) * d - sin(an) * s, y + sin(an) * d + cos(an) * s];
  p.poly([[x, y], q(len * 0.35, w * 0.8), q(len * 0.7, w), q(len, 0), q(len * 0.7, -w), q(len * 0.35, -w * 0.8)], c, a);
  if (vein) p.line(x, y, ...q(len * 0.8, 0), vein, a);
}
export function flower(p, x, y, r, n, rot, c, vein, core, a) {
  if (a <= 0.02 || r < 1.5) return;
  for (let i = 0; i < n; i++) petal(p, x, y, rot + (i / n) * TAU, r, r * 0.3, c, a, vein);
  p.disc(x, y, Math.max(1, r * 0.2), core, a);
}
/** A cut crystal: a lit face and a shaded one, white along the ridge. */
export function shard(p, x, y, an, len, w, C, a) {
  if (a <= 0.02 || len < 1) return;
  const q = (d, s) => [x + cos(an) * d - sin(an) * s, y + sin(an) * d + cos(an) * s];
  p.poly([[x, y], q(len * 0.2, w), q(len * 0.75, w * 0.7), q(len, 0)], C[2], a);
  p.poly([[x, y], q(len * 0.2, -w), q(len * 0.75, -w * 0.7), q(len, 0)], C[3], a);
  p.line(x, y, ...q(len, 0), C[4], a);
}
export function star(p, x, y, r, rot, c, a, n = 5, inner = 0.42) {
  if (a <= 0.02 || r < 1) return;
  const pts = [];
  for (let i = 0; i < n * 2; i++) pts.push(at(x, y, rot - PI / 2 + (i * PI) / n, i % 2 ? r * inner : r));
  p.poly(pts, c, a);
}
/** A four-point glint. */
export function glint(p, x, y, r, c, a) {
  p.line(x - r, y, x + r, y, c, a); p.line(x, y - r, x, y + r, c, a); p.disc(x, y, Math.max(0.6, r * 0.25), WHITE, a);
}
export function heart(p, x, y, s, c, a) {
  if (a <= 0.02) return;
  p.disc(x - s * 0.5, y - s * 0.3, s * 0.58, c, a); p.disc(x + s * 0.5, y - s * 0.3, s * 0.58, c, a);
  p.tri(x - s, y - s * 0.05, x + s, y - s * 0.05, x, y + s, c, a);
}
/** One wing of n feathers rooted at (x, y); dir -1 left, 1 right; open 0..1. */
export function wing(p, x, y, dir, s, open, C, a, n = 6, droop = 0) {
  if (a <= 0.02 || open <= 0.02) return;
  for (let i = n - 1; i >= 0; i--) {
    const k = i / (n - 1), an = -1.25 + k * 1.9 * open + droop, L = s * (1 - k * 0.45) * (0.4 + 0.6 * open);
    const ang = dir > 0 ? an : PI - an;
    petal(p, x, y, ang, L, s * 0.11, i % 2 ? C[3] : C[2], a, C[4]);
  }
  p.disc(x, y, s * 0.09, C[4], a);
}
/** A straight sword: point at (x, y), blade running back along an. */
export function sword(p, x, y, an, len, C, a, w = 2.4) {
  if (a <= 0.02) return;
  const [gx, gy] = at(x, y, an, -len), nx = -sin(an), ny = cos(an);
  p.beam(gx, gy, x, y, w + 1.6, C[1], a); p.beam(gx, gy, ...at(x, y, an, -2), w, C[3], a); p.line(gx, gy, x, y, C[4], a);
  p.beam(gx - nx * 4, gy - ny * 4, gx + nx * 4, gy + ny * 4, 2, C[2], a);
  p.beam(gx, gy, ...at(gx, gy, an, -len * 0.24), 2, C[1], a);
}
/** An open hand, fingers along an. */
export function palm(p, x, y, s, an, C, a, curl = 0) {
  if (a <= 0.02) return;
  p.ellipse(x, y, s * 0.55, s * 0.55, C[2], a);
  for (let i = 0; i < 4; i++) { const f = an + (i - 1.5) * 0.27, [x0, y0] = at(x, y, f, s * 0.4), [x1, y1] = at(x, y, f, s * (i % 3 ? 1.2 : 1.02) * (1 - curl * 0.5)); p.beam(x0, y0, x1, y1, s * 0.25, C[2], a); p.line(x0, y0, x1, y1, C[3], a); }
  const th = an + 1.25; p.beam(x, y, ...at(x, y, th, s * 0.82), s * 0.26, C[2], a); p.ring(x, y, s * 0.3, 1, C[3], a);
}
/** A fist seen from the side, knuckles toward dir. */
export function fist(p, x, y, s, dir, C, a) {
  if (a <= 0.02) return;
  p.rect(x - s * 0.7, y - s * 0.62, s * 1.4, s * 1.24, C[1], a);
  for (let i = 0; i < 4; i++) { const yy = y - s * 0.6 + i * s * 0.31; p.rect(dir > 0 ? x : x - s * 0.85, yy, s * 0.85, s * 0.26, C[2], a); p.rect(dir > 0 ? x + s * 0.62 : x - s * 0.85, yy, s * 0.23, s * 0.26, C[3], a); }
  p.beam(x - dir * s * 0.5, y + s * 0.1, x + dir * s * 0.4, y + s * 0.42, s * 0.3, C[3], a);
}
export function butterfly(p, x, y, s, flap, C, a, tilt = 0) {
  if (a <= 0.02) return;
  const w = 0.35 + 0.65 * Math.abs(flap);
  for (const d of [-1, 1]) { petal(p, x, y, (d > 0 ? -0.75 : PI + 0.75) + tilt, s * w, s * 0.32, C[3], a, C[4]); petal(p, x, y, (d > 0 ? 0.6 : PI - 0.6) + tilt, s * 0.7 * w, s * 0.24, C[2], a); }
  p.line(x, y - s * 0.3, x, y + s * 0.35, C[4], a);
}
/** A crescent: a disc bitten by its own arc. */
export function crescent(p, x, y, r, rot, w, c, core, a) {
  if (a <= 0.02) return;
  const W = (k) => Math.max(0.6, w * sin(PI * k));
  for (let i = 0; i < 14; i++) { const k0 = i / 14, k1 = (i + 1) / 14, a0 = rot - 1.5 + 3 * k0, a1 = rot - 1.5 + 3 * k1; p.beam(...at(x, y, a0, r), ...at(x, y, a1, r), W((k0 + k1) / 2), c, a); p.line(...at(x, y, a0, r + 1), ...at(x, y, a1, r + 1), core, a); }
}
export function dial(p, x, y, r, C, a, hour, minute, ticks = 12) {
  if (a <= 0.02 || r < 2) return;
  p.ring(x, y, r, 1.6, C[3], a); p.ring(x, y, r * 0.8, 1, C[2], a);
  for (let i = 0; i < ticks; i++) { const an = (i / ticks) * TAU; p.line(...at(x, y, an, r * 0.82), ...at(x, y, an, r * (i % 3 ? 0.94 : 0.68)), C[4], a); }
  p.beam(x, y, ...at(x, y, hour, r * 0.5), 2, C[3], a); p.line(x, y, ...at(x, y, minute, r * 0.74), WHITE, a); p.disc(x, y, 1.6, WHITE, a);
}
export function hexa(p, x, y, r, c, a, fill, fa = 0.4, rot = 0) {
  if (a <= 0.02 || r < 1) return;
  const pts = []; for (let i = 0; i <= 6; i++) pts.push(at(x, y, rot + (i / 6) * TAU, r));
  if (fill) p.poly(pts.slice(0, 6), fill, a * fa);
  p.polyline(pts, c, a);
}
/** A faceted jewel. */
export function gem(p, x, y, s, C, a) {
  if (a <= 0.02) return;
  p.poly([[x - s, y - s * 0.25], [x - s * 0.5, y - s * 0.8], [x + s * 0.5, y - s * 0.8], [x + s, y - s * 0.25], [x, y + s]], C[2], a);
  p.poly([[x - s * 0.4, y - s * 0.25], [x + s * 0.4, y - s * 0.25], [x, y + s]], C[3], a);
  p.line(x - s, y - s * 0.25, x + s, y - s * 0.25, C[4], a); p.poly([[x - s * 0.5, y - s * 0.8], [x + s * 0.1, y - s * 0.8], [x - s * 0.4, y - s * 0.25]], C[4], a * 0.8);
}
/** A magic circle seen flat on (ry < rx lays it down). */
export function seal(p, x, y, r, flat, rot, n, C, a) {
  if (a <= 0.02 || r < 2) return;
  oval(p, x, y, r, r * flat, C[3], a, 32); oval(p, x, y, r * 0.78, r * 0.78 * flat, C[2], a, 24);
  const v = []; for (let i = 0; i < n; i++) v.push([x + cos(rot + (i / n) * TAU) * r * 0.78, y + sin(rot + (i / n) * TAU) * r * 0.78 * flat]);
  const step = n > 4 ? 2 : 1; for (let i = 0; i < n; i++) p.line(...v[i], ...v[(i + step) % n], C[4], a * 0.9);
}
/** Rocks (or splinters) thrown up from (x, y), falling back; e 0..1. */
export function rubble(p, h, x, y, n, e, C, a, spread = 40, up = 44) {
  for (let i = 0; i < n; i++) { const vx = (h(i + 11) - 0.5) * 2 * spread, vy = up * (0.5 + h(i + 23)), X = x + vx * e, Y = y - vy * e * (1 - e) * 2.6, s = 2 + h(i + 5) * 4; p.poly([[X - s, Y], [X, Y - s], [X + s * 0.8, Y - s * 0.2], [X + s * 0.3, Y + s * 0.7]], i % 3 ? C[1] : C[2], a); p.dot(X, Y - s * 0.6, C[3], a); }
}
/** Zigzag cracks along the floor from (x, y). */
export function cracks(p, h, x, y, n, len, c, a, flat = 0.3) {
  for (let i = 0; i < n; i++) { const an = (i / n) * TAU + h(i) * 0.5; let X = x, Y = y; for (let j = 1; j <= 4; j++) { const [nx, ny] = [x + cos(an + (h(i * 7 + j) - 0.5) * 0.7) * len * (j / 4), y + sin(an + (h(i * 7 + j) - 0.5) * 0.7) * len * flat * (j / 4)]; p.line(X, Y, nx, ny, c, a); X = nx; Y = ny; } }
}
export function puff(p, x, y, s, c, a, hi) {
  if (a <= 0.02 || s < 1) return;
  for (const [dx, dy, r] of [[0, 0, 1], [-0.95, 0.25, 0.7], [0.95, 0.22, 0.75], [-0.4, -0.5, 0.7], [0.5, -0.45, 0.62]]) p.disc(x + dx * s, y + dy * s, r * s, c, a);
  if (hi) p.disc(x - s * 0.4, y - s * 0.7, s * 0.4, hi, a);
}
/** A tapering body along path(s) -> [x, y], s 0 tail .. 1 head. */
export function body(p, path, w, C, a, n = 18, from = 0, to = 1) {
  let q = path(from);
  for (let i = 1; i <= n; i++) { const s = from + ((to - from) * i) / n, r = path(s), ww = Math.max(1, w * (0.3 + 0.7 * s)); p.beam(...q, ...r, ww + 2, C[1], a); p.beam(...q, ...r, ww, C[2], a); p.line(q[0], q[1] - ww * 0.25, r[0], r[1] - ww * 0.25, C[3], a); q = r; }
  return q;
}
/** A flame tongue rising from (x, y). */
export function flame(p, x, y, s, sway, C, a) {
  if (a <= 0.02 || s < 1) return;
  petal(p, x, y, -PI / 2 + sway, s, s * 0.3, C[2], a); petal(p, x, y, -PI / 2 + sway * 0.6, s * 0.66, s * 0.19, C[3], a); petal(p, x, y, -PI / 2, s * 0.34, s * 0.1, WHITE, a);
}
/** Beast head in profile, jaw open 0..1, facing dir. */
export function beast(p, x, y, s, dir, jaw, C, a, ears = true) {
  if (a <= 0.02) return;
  const q = (dx, dy) => [x + dx * s * dir, y + dy * s];
  p.poly([q(-0.9, 0.35), q(-1.1, -0.5), q(-0.4, -0.8), q(0.2, -0.45), q(1.15, -0.3 - jaw * 0.2), q(1.1, 0.02 - jaw * 0.15), q(0.1, 0.12)], C[2], a);
  p.poly([q(-0.8, 0.3), q(0.05, 0.16), q(0.95, 0.22 + jaw * 0.5), q(0.75, 0.45 + jaw * 0.5), q(-0.35, 0.72)], C[1], a);
  if (ears) p.poly([q(-0.95, -0.5), q(-1, -1.35), q(-0.45, -0.75)], C[3], a);
  for (let i = 0; i < 3; i++) { p.poly([q(0.4 + i * 0.24, 0.02 - jaw * 0.1), q(0.55 + i * 0.24, 0), q(0.5 + i * 0.24, 0.28)], WHITE, a); p.poly([q(0.3 + i * 0.22, 0.24 + jaw * 0.3), q(0.45 + i * 0.22, 0.28 + jaw * 0.36), q(0.4 + i * 0.22, 0.02 + jaw * 0.2)], WHITE, a); }
  p.line(...q(-0.35, -0.38), ...q(0.05, -0.25), WHITE, a); p.line(...q(-0.4, -0.8), ...q(0.2, -0.45), C[4], a); p.line(...q(0.2, -0.45), ...q(1.15, -0.3 - jaw * 0.2), C[4], a);
}
