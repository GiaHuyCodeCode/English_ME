// Hand-drawn 2-act signature (Luffy — Gomu Gomu no Gatling):
// Act 1 (u < 0.58): Eighteen rapid rubber-arm fist streaks hammer the target in a tight barrage.
// Act 2 (u >= 0.58): Giant finishing Gear fist impact detonates with rays & double shockRing.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Gomu gatling",
  desc: "Eighteen springy rubber fist streaks hammer the target before a giant finishing punch blows double shock rings out.",
  tags: ["signature", "punch", "barrage", "impact", "one-shot"],
  size: [260, 114],
  origin: [14, 57],
  duration: 0.9,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 111, reach: 150 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), X = Math.max(52, o.reach - 10);
  if (u < 0.58) {
    for (let i = 0; i < 18; i++) {
      const st = i * 0.032, k = (u - st) / 0.14;
      if (k < 0 || k > 1.35) continue;
      const e = Math.sin(Math.min(1, k) * 3.14), y0 = (h(i) - 0.5) * 24, y1 = (h(i + 5) - 0.5) * 20, x = X * e;
      p.beam(0, y0 * 0.3, x, y1 * e + y0 * (1 - e) * 0.3, 3.2, C[2], 0.65 * fa);
      p.beam(0, y0 * 0.3, x, y1 * e + y0 * (1 - e) * 0.3, 1.4, C[3], 0.85 * fa);
      p.disc(x, y1 * e, 7.5, C[3], fa);
      p.disc(x + 1.5, y1 * e, 5.2, C[4], fa);
      p.dot(x + 3, y1 * e - 1, WHITE, fa);
      if (e > 0.85) p.glow(X, y1, 10, C[3], 0.55 * fa);
    }
  } else {
    const e = ease((u - 0.58) / 0.42);
    p.glow(X, 0, 30 + 50 * e, C[3], 0.9 * (1 - e * 0.8) * fa);
    p.disc(X, 0, 14 * (1 - e * 0.4), C[2], (1 - e * 0.5) * fa);
    p.disc(X, 0, 8 * (1 - e * 0.6), WHITE, (1 - e * 0.7) * fa);
    rays(p, X, 0, 12, 6, 16 + 56 * e, 0.15, 0.3, C[4], (1 - e * 0.55) * fa);
    shockRing(p, X, 12, 12 + 70 * e, 5 + 8 * e, 2.5, C[3], (1 - e * 0.5) * fa);
    shockRing(p, X, 12, 6 + 44 * e, 3 + 5 * e, 2, WHITE, (1 - e * 0.7) * fa);
    burst(p, X, 0, e, C, fa, h, 1.4);
  }
}
