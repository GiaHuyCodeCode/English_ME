// Hand-drawn: a drill the size of a mountain, spiral-grooved, spinning and boring through everything (Giga Drill Breaker: "I'm the drill that pierces the heavens").
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Giga drill", desc: "A huge green-cored cone drill with white spiral grooves spins up out of the hero, bores into the target and a whirlwind of debris flies out.", tags: ["signature", "drill", "thrust", "directional", "one-shot"], size: [260, 130], origin: [14, 66], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 195, reach: 150 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), X = o.reach - 6, f = ease(Math.min(1, u / 0.5)), tip = 30 + f * (X - 30), L = 56 * ease(Math.min(1, u / 0.25));
  if (u < 0.7) {
    p.poly([[tip - L, -17], [tip, 0], [tip - L, 17]], C[1], fa); p.poly([[tip - L, -13], [tip, 0], [tip - L, 13]], C[2], fa);
    for (let i = 0; i < 6; i++) { const s = ((i / 6 + t * 3.2) % 1), x = tip - L + L * s * 0.92, hh = 17 * (1 - s * 0.92); p.beam(x - 4, -hh, x + 5, hh, 2.6, i % 2 ? C[4] : WHITE, fa); }
    p.line(tip - L, 0, tip, 0, C[4], 0.7 * fa); p.disc(tip, 0, 2, WHITE, fa); p.glow(tip, 0, 18, C[3], 0.5); p.ellipse(tip - L, 0, 5, 18, C[0], fa);
    for (let i = 0; i < 10; i++) { const s = i / 10; p.dot(tip - L - s * 40, (h(i) - 0.5) * 24 * s, C[3], 0.6 * (1 - s)); }
  }
  if (u > 0.55) { const e = ease((u - 0.55) / 0.45); shockRing(p, X, 0, 6 + 40 * e, 5 + 36 * e, 3, C[3], (1 - e) * fa); burst(p, X, 0, e, C, fa, h, 1.2); for (let i = 0; i < 14; i++) { const an = h(i) * 6.28 + e * 4, d = 8 + 34 * e; p.rect(X + Math.cos(an) * d, Math.sin(an) * d * 0.8, 3, 3, C[2], (1 - e) * fa); } }
}
