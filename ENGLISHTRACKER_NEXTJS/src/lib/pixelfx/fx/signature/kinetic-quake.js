// Hand-drawn: a raw, unrefined fist of kinetic force that doesn't hit the target, it bends the whole floor around it (unOrdinary: raw power surge).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Kinetic quake", desc: "Concentric pressure rings pulse in from the edges, a blue-white core pulses three times, and the floor lifts in a ring of cracks.", tags: ["signature", "shockwave", "pressure", "quake", "one-shot"], size: [220, 140], origin: [110, 80], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 215 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  if (u < 0.5) { for (let i = 0; i < 4; i++) { const ph = (u * 2.2 + i * 0.25) % 1; shockRing(p, 0, 4, 54 * (1 - ph) + 4, 18 * (1 - ph) + 2, 1.6, C[3], ph * 0.9 * fa); } const pu = Math.abs(Math.sin(u * 20)); p.glow(0, 0, 10 + 10 * pu, C[3], 0.7); p.disc(0, 0, 3 + 3 * pu, C[4], 1); p.disc(0, 0, 1.5 + 1.5 * pu, WHITE, 1); }
  if (u > 0.45) { const e = ease((u - 0.45) / 0.55); shockRing(p, 0, 6, 8 + 76 * e, 4 + 24 * e, 4, C[3], (1 - e) * fa); shockRing(p, 0, 6, 5 + 52 * e, 3 + 16 * e, 2, WHITE, (1 - e) * fa); p.glow(0, 0, 30 + 30 * e, C[3], 0.7 * (1 - e)); for (let i = 0; i < 9; i++) { const an = i * 0.698 + 0.3, d = 6 + 56 * e; let px = Math.cos(an) * 6, py = 6 + Math.sin(an) * 3; for (let j = 1; j <= 4; j++) { const x = Math.cos(an) * (6 + (d - 6) * j / 4) + (h(i + j) - 0.5) * 6, y = 6 + Math.sin(an) * (3 + (d * 0.35) * j / 4) + (h(i + j + 9) - 0.5) * 3; p.line(px, py, x, y, WHITE, (1 - e) * fa); px = x; py = y; } } burst(p, 0, 0, e, C, fa * 0.6, h, 1); }
}
