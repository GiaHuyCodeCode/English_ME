// Hand-drawn 2-act signature (Asuna — Flashing Penetrator / Mother's Rosario):
// Act 1 (u < 0.56): Thirty-two rapier thrust streaks fan out at blinding speed with star flashes.
// Act 2 (u >= 0.56): Final piercing star-cross detonation with glow, rays & shockRing.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Flashing penetrator",
  desc: "Dozens of rapier thrust streaks fan out in a dense burst with star flashes before a piercing star-cross detonation.",
  tags: ["signature", "thrust", "rapier", "flurry", "one-shot"],
  size: [260, 114],
  origin: [14, 57],
  duration: 0.85,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 171, reach: 150 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), X = Math.max(52, o.reach - 10);
  if (u < 0.56) {
    const lead = ease(Math.min(1, u / 0.18));
    p.glow(X * 0.6, 0, 18 * lead, C[3], 0.45 * fa);
    p.beam(0, 0, X * lead, 0, 3.2, WHITE, fa);
    p.beam(0, 0, X * lead, 0, 7.5, C[2], 0.45 * fa);
    for (let i = 0; i < 30; i++) {
      const st = 0.1 + i * 0.014, k = (u - st) / 0.12;
      if (k < 0 || k > 1) continue;
      const y = (h(i) - 0.5) * 32, y0 = (h(i + 4) - 0.5) * 6, L = X * (0.62 + 0.38 * h(i + 2)) * Math.min(1, k * 2.4);
      p.beam(0, y0, L, y, 1.6, i % 3 ? C[3] : WHITE, (1 - k) * fa);
      if (k > 0.45) {
        const sx = X - 6 + (h(i + 8) - 0.5) * 10, sy = y;
        p.beam(sx - 4, sy, sx + 4, sy, 1.3, WHITE, (1 - k) * 1.4);
        p.beam(sx, sy - 4, sx, sy + 4, 1.3, WHITE, (1 - k) * 1.4);
      }
    }
  } else {
    const e = ease((u - 0.56) / 0.44);
    p.glow(X, 0, 28 + 46 * e, C[3], 0.9 * (1 - e * 0.8) * fa);
    rays(p, X, 0, 12, 6, 16 + 54 * e, 0.12, 0.4, C[4], (1 - e * 0.55) * fa);
    shockRing(p, X, 12, 10 + 66 * e, 4 + 8 * e, 2.5, C[3], (1 - e * 0.5) * fa);
    burst(p, X, 0, e, C, fa, h, 1.25);
  }
}
