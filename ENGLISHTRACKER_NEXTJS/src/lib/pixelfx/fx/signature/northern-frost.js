// Hand-drawn: a blade of ice-blue qi, a crescent of frost flying off it, and a whole line of ground freezing in its wake (Northern Blade: Frost Wave).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Northern frost", desc: "A tall frost crescent glides forward, trailing thin ice crystals, and where it lands a rim of frost spreads along the floor.", tags: ["signature", "ice", "slash", "wave", "directional", "one-shot"], size: [260, 130], origin: [14, 72], duration: 0.9, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 191, reach: 150 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1), X = o.reach - 6, f = ease(Math.min(1, u / 0.55)), x = 6 + f * (X - 6);
  bladeStroke(p, [-10, 0], [x * 0.4, -4], [x, 0], 0.001, 0, 1, C[1], C[2], WHITE, 0);
  if (u < 0.62) { for (let i = 0; i < 8; i++) { const s = i / 8; p.tri(x - 10 - s * 54, 12 - h(i) * 4, x - 12 - s * 54, 12, x - 8 - s * 54, 12, C[3], 0.6 * (1 - s)); p.tri(x - 12 - s * 54, 12, x - 8 - s * 54, 12, x - 10 - s * 54, 12 - 10 * (1 - s) - 3, C[4], 0.7 * (1 - s)); } for (let k = 0; k < 3; k++) { const rr = 34 - k * 4; p.arc(x, 0, rr, k === 1 ? 5 : 3, -1.1, 1.1, k === 0 ? C[2] : k === 1 ? C[3] : WHITE, 1); } p.glow(x, 0, 36, C[3], 0.3); }
  const fr = ease(Math.max(0, (u - 0.5) / 0.4)); if (fr > 0) for (let i = 0; i < 12; i++) { const fx = X - 36 + i * 6, H = (8 + 10 * h(i)) * fr; p.tri(fx - 3, 14, fx, 14 - H, fx + 3, 14, i % 2 ? C[3] : C[4], (1 - Math.max(0, (u - 0.8) / 0.2)) * fa); }
  if (u > 0.6) burst(p, X, 0, ease((u - 0.6) / 0.4), C, fa * 0.8, h, 1);
}
