// Hand-drawn: a hand circles like a water wheel and every counter is returned in one spiralling palm (Ryusui Gansaiken: Flowing Water Rock-Smashing Fist).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Flowing water fist", desc: "Two orbiting flow arcs wrap a palm, the water-wheel swirl closes and a clean wide palm-thrust blows a ring out.", tags: ["signature", "martial", "water", "palm", "impact", "one-shot"], size: [200, 130], origin: [100, 70], duration: 0.85, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 149 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1), c = ease(Math.min(1, u / 0.5));
  for (let j = 0; j < 3; j++) { const R = (34 - j * 8) * (1 - 0.5 * c), a0 = t * (j % 2 ? -10 : 10) + j * 2; p.arc(0, 0, R, 4 - j, a0, a0 + 3.6, j ? C[3] : C[2], 0.9 * fa); p.arc(0, 0, R - 2, 1.5, a0 + 0.3, a0 + 3.4, WHITE, 0.7 * fa); }
  if (u > 0.4) { const e = ease((u - 0.4) / 0.6), x = -20 + 24 * Math.min(1, e * 2); p.disc(x, 0, 9, C[3], (1 - e * 0.5) * fa); for (let f = 0; f < 4; f++) p.disc(x + 7, (f - 1.5) * 3.4, 2.6, C[4], fa); shockRing(p, 6, 0, 10 + 56 * e, 6 + 34 * e, 3, C[3], (1 - e) * fa); burst(p, 6, 0, e, C, fa * 0.8, h, 0.9); for (let i = 0; i < 12; i++) { const an = h(i) * 6.28, d = 8 + 40 * e; p.disc(6 + Math.cos(an) * d, Math.sin(an) * d * 0.7, 1.8, C[4], (1 - e) * fa); } }
}
