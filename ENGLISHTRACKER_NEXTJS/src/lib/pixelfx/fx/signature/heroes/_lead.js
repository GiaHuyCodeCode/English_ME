// What the pictures of the twelve lead heroes have in common: a figure in one flat colour, fists, orbs, rocks, saw blades.
// The figures stand on the back layer, so the target is never hidden at the frame of contact.
import { u, C, h, X, s, so, at, B, L, D, O, S as P, W, F, puff, PI, min, max, TAU, WHITE } from "./_kit.js";
import { thrown, swath } from "./_blow.js";

/** When a technique lands, as a share of its (shorter) life. */
export const IN = 0.24;
/** Draws fn, fading out over [x, y]. */
export const gone = (x, y, fn) => F(1 - s(x, y), fn);

// Joints from the hip: head, neck, near arm (elbow, hand), far arm, near leg (knee, foot), far leg.
const POSE = {
  punch: [[5, -25], [2, -16], [[11, -15], [24, -15]], [[-7, -10], [0, -5]], [[9, 6], [11, 18]], [[-10, 6], [-19, 17]]],
  kick: [[-10, -24], [-7, -15], [[-14, -8], [-7, -3]], [[-15, -13], [-22, -8]], [[10, -6], [26, -9]], [[-4, 8], [-9, 18]]],
  dash: [[14, -18], [8, -11], [[17, -6], [27, -8]], [[0, -6], [-14, -10]], [[7, 6], [1, 14]], [[-14, 4], [-27, 9]]],
  stand: [[0, -27], [0, -17], [[7, -10], [9, -1]], [[-7, -10], [-9, -1]], [[4, 8], [5, 19]], [[-4, 8], [-5, 19]]],
  raise: [[0, -26], [0, -17], [[9, -24], [9, -38]], [[-9, -24], [-9, -38]], [[5, 8], [7, 19]], [[-5, 8], [-7, 19]]],
  dive: [[8, 14], [3, 7], [[12, 18], [12, 28]], [[2, 18], [4, 26]], [[-8, -6], [-14, -16]], [[-4, -9], [-6, -20]]],
};
/** A small fighter in one flat colour; `more(head)` adds hair, a cape or a blade over it. */
export const man = (x, y, k, pose, c, rim = C[0], flip = false, more) => W(x, y, k, 0, () => {
  const [hd, n, ...limbs] = POSE[pose];
  for (const [g, col] of [[3, rim], [0, c]]) {
    limbs.forEach(([j, e], i) => { const [x0, y0] = i < 2 ? n : [0, -1]; B(x0, y0, ...j, 5 + g, col); B(...j, ...e, 4.4 + g, col); });
    B(...n, 0, 0, 9 + g, col); D(...hd, 7.4 + g / 2, col);
  }
  more?.(hd);
}, 1, flip);
/** Spiky hair for a figure. */
export const spikes = (c, n = 6, r = 14) => ([x, y]) => { for (let i = 0; i < n; i++) { const an = -PI * (0.05 + (0.95 * i) / (n - 1)); P([at(x, y, an - 0.4, 6), at(x, y, an, r), at(x, y, an + 0.4, 6)], c); } };

/** A ball of light: rim, body, lit side, spark. */
export const orb = (x, y, r, c, rim = C[1], hi = WHITE) => { D(x, y, r + 2, rim); D(x, y, r, c); O(x, y, r * 0.72, max(1, r * 0.1), hi, 0.7); D(x - r * 0.35, y - r * 0.38, r * 0.24, hi); };
/** A spinning ball of wind: three curls inside a blue shell. */
export const spiral = (x, y, r, turn) => { D(x, y, r + 2, X.blue); D(x, y, r, X.ice); for (let i = 0; i < 3; i++) swath((k) => at(x, y, turn + i * TAU / 3 + k * 2.4, r * (0.15 + 0.75 * k)), r * 0.2, 0, 1, WHITE, WHITE, X.blue, 7); D(x, y, r * 0.26, WHITE); };
/** A closed fist, knuckles to the right, r = half its height. */
export const knuckles = (x, y, r, c, rim, hi, rot = 0) => W(x, y, r / 20, rot, () => {
  P([[-22, -15], [-6, -21], [14, -19], [22, -10], [22, 12], [13, 20], [-8, 20], [-22, 14]], rim); P([[-20, -13], [-5, -18], [12, -16], [19, -8], [19, 10], [11, 17], [-7, 17], [-20, 12]], c);
  for (const y0 of [-8, 1, 10]) L(5, y0, 19, y0, rim); P([[-6, -16], [11, -15], [16, -9], [-2, -11]], hi); B(-10, 3, 6, 7, 6, rim); B(-10, 3, 5, 6, 3.6, c);
});
/** A stretched arm with its fist: from (x0, y0) to a fist of size r at (x1, y1). */
export const arm = (x0, y0, x1, y1, w, r, c = X.skin, rim = C[0], hi = X.bone) => { const an = Math.atan2(y1 - y0, x1 - x0); B(x0, y0, x1, y1, w + 3, rim); B(x0, y0, x1, y1, w, c); knuckles(x1, y1, r, c, rim, hi, an); };
export const stone = (x, y, r, rot = 0) => W(x, y, r / 10, rot, () => { P([[-10, 2], [-5, -9], [5, -10], [11, -1], [6, 9], [-5, 9]], X.black); P([[-8, 1], [-4, -7], [4, -8], [2, 0], [-5, 3]], X.steel); P([[4, -8], [9, -1], [5, 7], [-4, 7], [-5, 3], [2, 0]], X.iron); });
/** Chips thrown off by the blow. */
export const chips = (t, n, dir, spread, v, cols = [C[2], C[3]], y = -4, o = {}) => thrown(t, n, dir, spread, v, (x, y1, i, g) => W(x, y1, 1, g * 9 + i, () => P([[-4 - (i % 3), 2], [1, -4], [5 + (i % 2) * 3, 0], [0, 3]], cols[i % cols.length])), { y, ...o });
/** Plates of the floor standing up on both sides of the target. */
export const slabs = (t, n = 4, H = 40) => { const f = so(t, t + 0.12); if (f > 0.02) gone(0.7, 0.92, () => { for (const d of [-1, 1]) for (let i = 0; i < n; i++) { const x = d * (26 + i * 15), k = (H - i * (H / n) * 0.7) * f; P([[x - d * 9, 28], [x + d * 5, 28 - k], [x + d * 13, 28 - k * 0.7], [x + d * 9, 28]], X.black); P([[x - d * 6, 28], [x + d * 5, 31 - k], [x + d * 6, 28]], i % 2 ? X.iron : X.steel); } }); };
/** Two banks of cloud, `open` apart. */
export const banks = (open, y = -40, c = X.bone, rim = X.steel) => { for (const d of [-1, 1]) for (const [col, g] of [[rim, 3], [c, 0]]) for (let i = 0; i < 5; i++) D(d * (8 + open + i * 17), y + [4, -5, 2, -8, 5][i] + (d > 0 ? 2 : 0), [11, 16, 14, 17, 12][i] + g, col); };
/** A saw blade along +x from the origin: bar, running teeth, edge light. */
export const saw = (len, w, run) => {
  const n = Math.round(len / 9), o = ((run % 1) + 1) % 1;
  for (const d of [-1, 1]) for (let i = 0; i < n; i++) { const x = (i + o) * (len / n); if (x < len - 3) P([[x - 5, d * w * 0.8], [x + 4, d * (w + 6)], [x + 4, d * w * 0.8]], X.bone); }
  P([[-4, -w], [len - w, -w], [len + 2, 0], [len - w, w], [-4, w]], X.black); P([[-2, -w + 2.4], [len - w, -w + 2.4], [len - 2, 0], [len - w, w - 2.4], [-2, w - 2.4]], X.steel);
  B(2, 0, len - w - 3, 0, max(2, w * 0.5), X.iron); L(0, -w + 3, len - w, -w + 3, WHITE);
};
/** Links of a chain between two points. */
export const chain = (x0, y0, x1, y1, r = 4) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.round(d / (r * 1.7)); for (let i = 0; i <= n; i++) { const k = i / max(1, n), x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; if (i % 2) O(x, y, r, 2, X.steel); else D(x, y, r * 0.6, X.iron); } };
/** An almond eye. */
export const eye = (x, y, w, open, iris, white = WHITE, rim = X.black) => { const H = w * 0.5 * open; if (H < 0.6) return L(x - w, y, x + w, y, iris); P([[x - w - 3, y], [x - w * 0.4, y - H - 3], [x + w * 0.4, y - H - 3], [x + w + 3, y], [x + w * 0.4, y + H + 2], [x - w * 0.4, y + H + 2]], rim); P([[x - w, y], [x - w * 0.4, y - H], [x + w * 0.4, y - H], [x + w, y], [x + w * 0.4, y + H], [x - w * 0.4, y + H]], white); D(x, y, min(H, w * 0.42), iris); D(x, y, min(H, w * 0.42) * 0.45, rim); };
/** Ragged tongues of fire along a row. */
export const blaze = (x, y, r, sway, cols) => { cols.forEach((c, i) => { const k = r * [1, 0.7, 0.4][i]; P([[x - k * 0.42, y], [x - k * 0.5, y - k * 0.4], [x - k * 0.12 + sway * k * 0.5, y - k * 0.72], [x + sway * k, y - k * 1.3], [x + k * 0.2 + sway * k * 0.3, y - k * 0.66], [x + k * 0.5, y - k * 0.42], [x + k * 0.4, y]], c); }); };
/** Smoke of a vanished double. */
export const pop = (x, y, t, r = 13) => { const g = so(t, t + 0.2); if (g > 0 && u < t + 0.34) F(1 - s(t + 0.12, t + 0.34), () => { puff(x, y - 8 * g, r * (0.5 + 0.7 * g), X.steel); puff(x, y - 8 * g - 1, r * (0.4 + 0.6 * g), X.bone, WHITE); }); };
/** Speed lines behind something running to the right. */
export const speed = (x, y, n, c, len = 40, gap = 8) => { for (let i = 0; i < n; i++) L(x - 6 * (i % 3), y + (i - (n - 1) / 2) * gap, x - len - 12 * h(i + 71), y + (i - (n - 1) / 2) * gap, c); };
