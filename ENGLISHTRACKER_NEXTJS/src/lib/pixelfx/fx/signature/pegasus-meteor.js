// Hand-drawn 2-act signature (Pegasus Seiya — Pegasus Ryusei Ken):
// Act 1 (u < 0.60): Thirty meteor fist streaks rain down from the star-field onto one point.
// Act 2 (u >= 0.60): A massive white-gold comet strikes dead center with rays & double shockRing.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Pegasus meteor",
  desc: "Dozens of comet streaks rain down onto one spot before a massive white comet strikes with a double shockwave.",
  tags: ["signature", "meteor", "barrage", "impact", "one-shot"],
  size: [200, 140],
  origin: [100, 82],
  duration: 0.95,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 105 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.85, 1);
  if (u < 0.62) {
    p.glow(-10, 0, 22, C[3], 0.38 * Math.min(1, u * 2) * fa);
    for (let i = 0; i < 30; i++) {
      const st = 0.03 + (i / 30) * 0.48, k = (u - st) / 0.16;
      if (k < 0 || k > 1) continue;
      const tx = (h(i) - 0.5) * 24, ty = (h(i + 7) - 0.5) * 14, x = tx - 70 * (1 - k) - 20, y = ty - 90 * (1 - k);
      p.beam(x - 22, y - 36, x, y, 5, C[2], 0.55);
      p.beam(x - 11, y - 18, x, y, 3, C[3], 0.9);
      p.disc(x, y, 3.4, WHITE, 1);
      if (k > 0.88) p.glow(tx - 20, ty, 9, C[3], 0.5);
    }
  } else {
    const f = (u - 0.62) / 0.38;
    const k = Math.min(1, f * 2.1), x = -80 * (1 - k), y = -100 * (1 - k);
    p.beam(x - 32, y - 42, x, y, 11, C[2], 0.75 * fa);
    p.beam(x - 32, y - 42, x, y, 5.5, WHITE, fa);
    p.disc(x, y, 6.5, WHITE, fa);
    if (f > 0.42) {
      const e = ease((f - 0.42) / 0.58);
      p.glow(0, 0, 32 + 52 * e, C[3], 0.9 * (1 - e * 0.8) * fa);
      rays(p, 0, 0, 12, 6, 16 + 58 * e, 0.14, 0.3, C[4], (1 - e * 0.55) * fa);
      shockRing(p, 0, 12, 12 + 70 * e, 5 + 9 * e, 2.5, C[3], (1 - e * 0.5) * fa);
      shockRing(p, 0, 12, 6 + 44 * e, 3 + 5 * e, 2, WHITE, (1 - e * 0.7) * fa);
      burst(p, 0, 0, e, C, fa, h, 1.45);
    }
  }
}
