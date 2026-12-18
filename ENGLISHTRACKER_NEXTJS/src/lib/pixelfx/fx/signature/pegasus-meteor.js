// Hand-drawn: a hundred meteor fists fall into one point from a star-field, the last is one white comet (Pegasus Ryusei Ken).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Pegasus meteor", desc: "Dozens of comet streaks rain down at a slant in waves and strike one spot; the final streak is a wide white comet.", tags: ["signature", "meteor", "barrage", "impact", "one-shot"], size: [200, 140], origin: [100, 82], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 105 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.85, 1);
  for (let i = 0; i < 30; i++) {
    const st = 0.04 + (i / 30) * 0.5, k = (u - st) / 0.16; if (k < 0 || k > 1) continue;
    const tx = (h(i) - 0.5) * 24, ty = (h(i + 7) - 0.5) * 14, x = tx - 70 * (1 - k) - 20, y = ty - 90 * (1 - k);
    p.beam(x - 22, y - 36, x, y, 5, C[2], 0.5); p.beam(x - 11, y - 18, x, y, 3, C[3], 0.9); p.disc(x, y, 3.4, WHITE, 1);
    if (k > 0.9) p.glow(tx - 20, ty, 8, C[3], 0.5);
  }
  p.glow(-10, 0, 20, C[3], 0.3 * Math.min(1, u * 2) * fa);
  const f = (u - 0.62) / 0.38;
  if (f > 0) { const k = Math.min(1, f * 2), x = -80 * (1 - k), y = -100 * (1 - k); p.beam(x - 30, y - 40, x, y, 10, C[2], 0.7 * fa); p.beam(x - 30, y - 40, x, y, 5, WHITE, fa); p.disc(x, y, 6, WHITE, fa); if (f > 0.5) burst(p, 0, 0, ease((f - 0.5) * 2), C, fa, h, 1.5); }
}
