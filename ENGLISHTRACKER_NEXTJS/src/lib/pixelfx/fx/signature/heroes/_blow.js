// What gives a blow its weight, shared by the redrawn first stars and by Shinobu's dances: the frame of contact, the dark
// behind it, what flies, what rolls along the floor and what stays.
import { u, p, C, h, a, s, so, B, D, G, S as P, F, puff, sin, cos, PI, max, min, clamp, WHITE } from "./_kit.js";

/** When the blow lands, as a share of the effect's life (about 0.2 s: the finishing hit of the combo). */
export const HIT = 0.17;

// ---- weight: the frame of contact, the dark behind it, what flies, what rolls along the floor, what stays
/** The one white frame. */
export const contact = (t, x = 0, y = 0, r = 15) => { const g = s(t, t + 0.06); if (g > 0 && g < 1) { D(x, y, r * (1 - 0.45 * g), WHITE); G(x, y, r * 2.6, C[3], 0.8); } };
/** The light goes out around the target, so the blow is the only thing to look at. */
export const hush = (k, r = 84, y = -12) => { if (k > 0.02) p.disc(0, y, r, C[0], (d) => 0.62 * k * a * (1 - d * d)); };
/** Things thrown off by the blow, towards `dir`: fn(x, y, i, age). */
export const thrown = (t0, n, dir, spread, speed, fn, { life = 0.62, fall = 46, x = 0, y = 0 } = {}) => {
  for (let i = 0; i < n; i++) {
    const g = s(t0 + 0.05 * h(i + 31), t0 + life * (0.6 + 0.4 * h(i + 17))); if (g <= 0 || g >= 1) continue;
    const an = dir + (h(i + 23) - 0.5) * spread, v = speed * (0.45 + 0.55 * h(i + 11)), e = 1 - (1 - g) * (1 - g);
    F(1 - g * g * g, () => fn(x + cos(an) * v * e, min(24, y + sin(an) * v * e + fall * g * g), i, g));
  }
};
/** Dust rolling away along the floor. dir 0 rolls both ways. */
export const roll = (t0, dir = 0, n = 6, reach = 74, c = C[1], hi = C[2]) => {
  const g = so(t0, 0.96), al = 0.7 * (1 - s(t0 + 0.28, 0.98)); if (g <= 0 || al <= 0.02) return;
  F(al, () => { for (let i = 0; i < n; i++) { const d = dir || (i % 2 ? 1 : -1); puff(d * (10 + reach * g * (0.35 + 0.65 * h(i + 41))), 23 - 5 * g * h(i + 3), (3 + 7 * g) * (0.6 + 0.4 * h(i + 7)), c, hi); } });
};
/** A mark burnt into the floor that cools from bright to dark. */
export const scar = (t0, x0, x1, w = 3) => {
  const g = so(t0, t0 + 0.1); if (g <= 0) return;
  const c = u < t0 + 0.16 ? C[3] : u < t0 + 0.36 ? C[2] : C[1], X1 = x0 + (x1 - x0) * g;
  F(1 - s(0.86, 1), () => { P([[x0, 25], [(x0 + X1) / 2, 25 - w * 0.7], [X1, 25], [(x0 + X1) / 2, 25 + w]], C[0]); P([[x0 + 6, 25], [(x0 + X1) / 2, 25 - w * 0.2], [X1 - 6, 25], [(x0 + X1) / 2, 25 + w * 0.45]], c); });
};
/** Points of a curve f(0..1). */
export const curve = (f, n = 24) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** A thick swath along a curve that is fat in the middle, between two shares of it: a shadow, a body, a bright edge. */
export const swath = (f, w, from, to, body = C[2], edge = C[3], rim = C[1], n = 20) => {
  if (to - from < 0.02) return;
  const V = Array.from({ length: n + 1 }, (_, i) => { const k = from + ((to - from) * i) / n; return [...f(k), w * (0.18 + 0.82 * sin(PI * clamp((i + 0.4) / (n + 0.8))))]; });
  for (const [grow, c] of [[4, rim], [0, body]]) for (let i = 0; i < n; i++) B(V[i][0], V[i][1], V[i + 1][0], V[i + 1][1], V[i][2] + grow, c);
  for (let i = 0; i < n; i++) B(V[i][0], V[i][1] - V[i][2] * 0.28, V[i + 1][0], V[i + 1][1] - V[i + 1][2] * 0.28, max(1, V[i][2] * 0.22), edge);
};
