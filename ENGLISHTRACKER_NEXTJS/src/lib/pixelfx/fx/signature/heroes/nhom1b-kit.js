// What the group 1B pictures (main heroes and fan favourites) share: a few marks, and the way a picture is hung on a
// hero's existing strike without changing how the other blows of that hero are swung.
import { u, C, s, so, B, D, E, L, O, S as P, F, dances, sin, cos, PI, TAU, WHITE } from "./_kit.js";
import { contact } from "./_blow.js";

/** When an ordinary blow lands, as a share of its life. */
export const IN = 0.28;
/** Gone between a and b. */
export const out = (a, b) => 1 - s(a, b);
/** A shock ring opening from t0. */
export const ring = (t0, x, y, r, c = C[3], w = 3.4, flat = 1, life = 0.3) => {
  const g = s(t0, t0 + life); if (g <= 0 || g >= 1) return;
  const q = 1 - (1 - g) * (1 - g);
  if (flat === 1) O(x, y, 4 + r * q, w * (1 - g) + 0.6, c, 1 - g * g);
  else F(1 - g * g, () => { for (let i = 0; i < 26; i++) { const a0 = i * TAU / 26, a1 = (i + 1) * TAU / 26, R = 4 + r * q; B(x + cos(a0) * R, y + sin(a0) * R * flat, x + cos(a1) * R, y + sin(a1) * R * flat, w * (1 - g) + 0.6, c); } });
};
/** Short spikes of light thrown from a point. */
export const spikes = (t0, x, y, n = 9, r = 34, c = C[3], turn = 0.3) => {
  const g = s(t0, t0 + 0.22); if (g <= 0 || g >= 1) return;
  for (let i = 0; i < n; i++) { const an = turn + i * TAU / n, a0 = 6 + r * g, a1 = a0 + r * 0.55 * (1 - g) * (i % 2 ? 1 : 0.6); B(x + cos(an) * a0, y + sin(an) * a0, x + cos(an) * a1, y + sin(an) * a1, 2.6 * (1 - g) + 0.6, i % 2 ? c : WHITE); }
};
/** The white frame, its ring and its spikes. */
export const strikeAt = (t0, x = 0, y = -4, r = 13, c = C[3]) => { contact(t0, x, y, r); ring(t0, x, y, 34, c); spikes(t0, x, y, 9, 34, c); };
/** A ball of force: dark rim, body, lit core. */
export const orb = (x, y, r, body = C[2], rim = C[1], lit = C[3]) => { if (r < 1) return; D(x, y, r + 3, rim); D(x, y, r, body); D(x - r * 0.18, y - r * 0.2, r * 0.66, lit); D(x - r * 0.28, y - r * 0.32, r * 0.3, WHITE); };
/** A wedge from the middle of its base to its tip. */
export const spike = (x, y, tx, ty, w, body, rim = C[0], lit) => {
  const dx = tx - x, dy = ty - y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  P([[x + nx * (w + 2), y + ny * (w + 2)], [tx + (dx / l) * 3, ty + (dy / l) * 3], [x - nx * (w + 2), y - ny * (w + 2)]], rim);
  P([[x + nx * w, y + ny * w], [tx, ty], [x - nx * w, y - ny * w]], body);
  if (lit) L(x, y, tx, ty, lit);
};

/**
 * Gives a strike pictures of its own for some techniques ({ dance: name }); every other blow keeps the swung stroke it
 * had. The effect keeps its length, so the picture is played on the same clock as that stroke.
 */
export function dress(strike, pictures, heaviest, seed) {
  const own = dances(strike.meta.name, strike.meta.desc, pictures, heaviest, seed), swing = strike.draw, k = own.meta.duration / strike.meta.duration;
  strike.draw = (p, t, o) => (o.dance ? own.draw(p, t * k, o) : swing(p, t, o));
  strike.drawBack = (p, t, o) => { if (o.dance) own.drawBack(p, t * k, o); };
}
export { u, sin, cos, PI, TAU, WHITE, so, E };
