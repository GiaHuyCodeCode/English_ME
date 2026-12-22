// Hand-drawn 2-act signature (Yor Forger — Thorn Princess: Stiletto Rush):
// Act 1 (u < 0.58): Eight golden-crimson stilettos streak across the target with rose petals trailing.
// Act 2 (u >= 0.58): Lethal three-point execution burst with glow, shockRing, rays & rose petal storm.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Thorn needles",
  desc: "Eight long stilettos streak across the target with crimson petals before a lethal three-point rose burst.",
  tags: ["signature", "needle", "petal", "flurry", "one-shot"],
  size: [220, 130],
  origin: [110, 68],
  duration: 0.85,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 155 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  if (u < 0.62) {
    p.glow(0, 0, 18, C[3], 0.4 * fa);
    for (let i = 0; i < 8; i++) {
      const st = 0.03 + i * 0.065, k = (u - st) / 0.16;
      if (k < 0 || k > 1.3) continue;
      const an = -0.9 + i * 0.45 + 3.14 * (i % 2), e = Math.min(1, k), L = 92;
      const cx = (h(i) - 0.5) * 24, cy = (h(i + 4) - 0.5) * 18;
      const x = cx - Math.cos(an) * L * (1 - e), y = cy - Math.sin(an) * L * (1 - e);
      p.beam(x - Math.cos(an) * 44, y - Math.sin(an) * 44, x, y, 6, C[2], 0.6 * fa);
      p.beam(x - Math.cos(an) * 34, y - Math.sin(an) * 34, x, y, 2.8, WHITE, fa);
      p.disc(x, y, 3, WHITE, fa);
      p.tri(x, y - 3, x + Math.cos(an) * 8, y + Math.sin(an) * 8, x, y + 3, C[4], fa);
    }
  } else {
    const e = ease((u - 0.62) / 0.38);
    p.glow(0, 0, 28 + 46 * e, C[3], 0.85 * (1 - e * 0.8) * fa);
    rays(p, 0, 0, 10, 5, 14 + 54 * e, 0.14, 0.2, C[4], (1 - e * 0.6) * fa);
    shockRing(p, 0, 12, 10 + 64 * e, 4 + 7 * e, 2.5, C[3], (1 - e * 0.5) * fa);
    burst(p, 0, 0, e, C, fa * 0.9, h, 1.05);
    for (let j = 0; j < 14; j++) {
      const an = h(j + 2) * 6.283, d = 10 + 48 * e * (0.4 + h(j + 7));
      const px = Math.cos(an) * d, py = Math.sin(an) * d * 0.75;
      p.tri(px, py - 3, px + 3, py + 1, px - 1, py + 3, j % 2 ? C[3] : C[4], (1 - e * 0.6) * fa);
    }
  }
}
