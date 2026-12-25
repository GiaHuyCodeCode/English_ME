// Small shared shapes for the batch-3 pictures. Every picture is drawn around the point of contact; the floor is y = 25.
import { u, C, h, X, s, so, si, B, L, D, E, O, S as P, F, at, sin, cos, PI, TAU, WHITE } from "./_kit.js";
import { move } from "./_kit.js";

export const d = (front, back) => ({ front, back });
/** A finisher ({ is, back, front }) or a first-star ultimate (with `tell`). */
export const fin = (id, seed, is, back, front) => move(id + " finish", { is, d: 0.8, back, front }, seed);
export const ult = (id, seed, is, tell, back, front) => move(id + " star 1", { is, d: 1.15, tell, back, front }, seed);
/** A flat magic circle on the floor with a star inside. */
export const circle = (x, y, r, rot, c, n = 5, step = 2) => {
  if (r < 3) return;
  const q = (i, k = 1) => [x + cos(rot + i * TAU / n) * r * k, y + sin(rot + i * TAU / n) * r * 0.28 * k];
  for (let i = 0; i < 28; i++) { const a0 = i * TAU / 28, a1 = (i + 1) * TAU / 28; B(x + cos(a0) * r, y + sin(a0) * r * 0.28, x + cos(a1) * r, y + sin(a1) * r * 0.28, 2.4, c); }
  for (let i = 0; i < n; i++) B(...q(i), ...q(i + step), 1.6, c);
};
/** Tongues of flame climbing a column. */
export const column = (x, w, ht, cols = [C[1], X.orange, X.gold]) => cols.forEach((c, i) => {
  const k = w * [1, 0.66, 0.3][i], H = ht * [1, 0.86, 0.66][i], pts = [[x - k, 26]];
  for (let j = 1; j < 6; j++) pts.push([x - k * (1 - j / 9) - (j % 2 ? 6 : 0) + 3 * sin(u * 31 + j), 26 - H * j / 6]);
  pts.push([x + 4 * sin(u * 23), 26 - H]);
  for (let j = 5; j > 0; j--) pts.push([x + k * (1 - j / 9) + (j % 2 ? 0 : 6) + 3 * sin(u * 27 + j), 26 - H * j / 6]);
  pts.push([x + k, 26]); P(pts, c);
});
/** A kunai or throwing knife pointing along `an`. */
export const knife = (x, y, an, k = 1, blade = X.steel, grip = X.black) => {
  const p = (l, w) => [x + cos(an) * l * k - sin(an) * w * k, y + sin(an) * l * k + cos(an) * w * k];
  P([p(14, 0), p(2, -4.4), p(-4, 0), p(2, 4.4)], X.black); P([p(12, 0), p(2, -3), p(-2, 0), p(2, 3)], blade); B(...p(-3, 0), ...p(-11, 0), 2.6 * k, grip); O(...p(-13, 0), 2.6 * k, 1.4, grip);
};
/** A wide ring of force opening from (x, y). */
export const shock = (t0, x = 0, y = 0, r = 60, c = C[3], w = 5) => { const g = so(t0, t0 + 0.3); if (g > 0 && g < 1) O(x, y, 8 + r * g, w * (1 - g) + 1, c); };
/** Straight rays bursting from a point. */
export const burst = (t0, x, y, r, n = 12, c = WHITE, w = 3) => { const g = s(t0, t0 + 0.26); if (g <= 0 || g >= 1) return; for (let i = 0; i < n; i++) { const an = i * TAU / n + h(i) * 0.3, R = r * (0.6 + 0.4 * h(i + 2)); B(...at(x, y, an, R * g), ...at(x, y, an, R * Math.min(1, g * 1.7 + 0.15)), w * (1 - g) + 0.6, i % 2 ? c : C[3]); } };
/** A fireball with a ragged edge. */
export const fireball = (x, y, r, spin = 0) => { if (r < 2) return; [[C[1], 1.18], [X.orange, 1], [X.gold, 0.68], [WHITE, 0.32]].forEach(([c, k], j) => P(Array.from({ length: 16 }, (_, i) => at(x, y, spin * (j % 2 ? -1 : 1) + i * TAU / 16, r * k * (i % 2 ? 0.76 : 1))), c)); };
export { PI, TAU, WHITE, si, so, s, F, D, E, L };
