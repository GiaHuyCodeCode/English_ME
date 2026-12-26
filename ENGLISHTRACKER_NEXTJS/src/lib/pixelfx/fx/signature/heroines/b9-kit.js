// What the batch 9 files share: how a blow is declared, and where a thrown thing is on its way.
import { si, move, TAU, sin, cos } from "../heroes/_kit.js";

export const d = (front, back = () => {}) => ({ front, back });
/** The closing blow of one star. */
export const fin = (id, star, seed, is, back, front) => move(id + " finish " + star, { is, d: 0.85, back, front }, seed);
/** The picture a star's ultimate lands with. */
export const pay = (id, star, seed, is, back, front) => move(id + " star " + star, { is, d: 1.1, back, front, tell: () => {} }, seed);
/** From (x0, y0) to (x1, y1) over [t0, t1]: [x, y, share]. */
export const fly = (t0, t1, x0, y0, x1, y1) => { const f = si(t0, t1); return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, f]; };
export const ringOf = (n, r, fn, rot = 0, flat = 1) => { for (let i = 0; i < n; i++) { const an = rot + (i * TAU) / n; fn(cos(an) * r, sin(an) * r * flat, i, an); } };
