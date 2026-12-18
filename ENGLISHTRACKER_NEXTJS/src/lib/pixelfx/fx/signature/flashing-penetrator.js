// Hand-drawn: a rapier that disappears into its own streaks, thirty-two thrusts in one white flash of stars (Flashing Penetrator / Stellar Rave).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Flashing penetrator", desc: "Dozens of hair-thin thrust lines from a single point fan out in a dense burst, with a star flash on every one.", tags: ["signature", "thrust", "rapier", "flurry", "one-shot"], size: [260, 110], origin: [14, 55], duration: 0.8, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 171, reach: 150 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1), X = o.reach - 10;
  const lead = ease(Math.min(1, u / 0.18)); p.beam(0, 0, X * lead, 0, 3, WHITE, fa); p.beam(0, 0, X * lead, 0, 7, C[2], 0.4 * fa);
  for (let i = 0; i < 30; i++) { const st = 0.14 + i * 0.016, k = (u - st) / 0.1; if (k < 0 || k > 1) continue; const y = (h(i) - 0.5) * 32, y0 = (h(i + 4) - 0.5) * 6, L = X * (0.6 + 0.4 * h(i + 2)) * Math.min(1, k * 2.4); p.beam(0, y0, L, y, 1.5, i % 3 ? C[3] : WHITE, (1 - k) * fa); if (k > 0.5) { const sx = X - 6 + (h(i + 8) - 0.5) * 10, sy = y; p.beam(sx - 4, sy, sx + 4, sy, 1.2, WHITE, (1 - k) * 1.5); p.beam(sx, sy - 4, sx, sy + 4, 1.2, WHITE, (1 - k) * 1.5); } }
  if (u > 0.55) burst(p, X, 0, ease((u - 0.55) / 0.45), C, fa, h, 1);
}
