// Hand-drawn: three orbs, fire, water and wind, circle each other, join into one wavering star and detonate (Rudeus's combined-element spell).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Tri element", desc: "Three small orbs orbit and tighten into one, the combined sphere pulses and bursts in a large three-lobed blast.", tags: ["signature", "magic", "orbs", "explosion", "one-shot"], size: [200, 140], origin: [100, 74], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 189 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), k = ease(Math.min(1, u / 0.55)), R = 34 * (1 - k) + 3;
  if (u < 0.62) for (let i = 0; i < 3; i++) { const an = t * 8 + i * 2.094, x = Math.cos(an) * R, y = Math.sin(an) * R * 0.7, c = [C[2], C[3], C[4]][i], r = 5 + 4 * k; p.glow(x, y, r * 2.4, c, 0.5); p.disc(x, y, r, c, 1); p.disc(x, y, r * 0.5, WHITE, 0.9); for (let j = 1; j < 5; j++) { const a2 = an - j * 0.25; p.dot(Math.cos(a2) * R, Math.sin(a2) * R * 0.7, c, 0.6 * (1 - j / 5)); } }
  if (u > 0.4 && u < 0.64) { const pu = 1 + 0.3 * Math.sin(t * 40); p.disc(0, 0, 9 * pu, C[3], 1); p.disc(0, 0, 5 * pu, WHITE, 1); p.glow(0, 0, 30, C[3], 0.6); }
  const b = (u - 0.62) / 0.38;
  if (b > 0) { const e = ease(b); for (let i = 0; i < 3; i++) { const an = -1.57 + i * 2.094, d = 20 * e; p.disc(Math.cos(an) * d, Math.sin(an) * d, 14 * e + 2, [C[2], C[3], C[4]][i], (1 - b) * 0.8); } p.glow(0, 0, 40 + 40 * e, C[3], 0.8 * (1 - b)); shockRing(p, 0, 0, 8 + 70 * e, 5 + 44 * e, 3, WHITE, (1 - b) * fa); burst(p, 0, 0, e, C, fa, h, 1.4); }
}
