// Hand-drawn 2-act signature (Sasuke — Kirin):
// Act 1 (u < 0.44): Storm clouds gather overhead and a horned lightning dragon plunges downward.
// Act 2 (u >= 0.44): Massive thunderbolt impact detonates with glow, rays & double shockRing.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bolt, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Kirin",
  desc: "Storm clouds gather overhead, a horned lightning dragon plunges down, and a blinding thunderbolt shockwave erupts.",
  tags: ["signature", "lightning", "dragon", "strike", "one-shot"],
  size: [200, 160],
  origin: [100, 106],
  duration: 0.95,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 125 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), cl = ease(Math.min(1, u / 0.25));
  for (let i = 0; i < 7; i++) p.disc(-36 + i * 12, -78 + Math.sin(i * 2) * 4, (11 + 4 * h(i)) * cl, i % 2 ? C[0] : C[1], 0.9 * fa);
  if (u < 0.52) {
    if (u > 0.16) {
      const k = ease(Math.min(1, (u - 0.16) / 0.24));
      p.glow(0, -40, 26 * k, C[3], 0.65 * k);
      bolt(p, 0, -74, 0, -6, k, 26, h, 5, C[3], WHITE, 1);
      bolt(p, 2, -74, 2, -6, k, 18, h, 15, C[2], C[4], 0.85);
      bolt(p, -8, -70, -22, -30, k, 10, h, 25, C[2], C[4], 0.75);
      bolt(p, 8, -70, 24, -34, k, 10, h, 35, C[2], C[4], 0.75);
      const hy = -74 + 68 * k;
      p.tri(-9, hy - 4, 0, hy + 12, 9, hy - 4, C[3], 1);
      p.tri(-8, hy - 4, -14, hy - 16, -3, hy - 6, C[4], 1);
      p.tri(8, hy - 4, 14, hy - 16, 3, hy - 6, C[4], 1);
      p.disc(-3, hy, 1.8, WHITE, 1);
      p.disc(3, hy, 1.8, WHITE, 1);
    }
  } else {
    const e = ease((u - 0.52) / 0.48);
    p.glow(0, -4, 34 + 54 * e, C[3], 0.9 * (1 - e * 0.8) * fa);
    bolt(p, 0, -74, 0, -6, 1, 22, h, 9, C[3], WHITE, (1 - e * 0.6) * fa);
    rays(p, 0, -4, 12, 6, 16 + 58 * e, 0.14, 0.25, C[4], (1 - e * 0.55) * fa);
    shockRing(p, 0, 8, 12 + 70 * e, 5 + 9 * e, 2.5, C[3], (1 - e * 0.5) * fa);
    shockRing(p, 0, 8, 6 + 44 * e, 3 + 5 * e, 2, WHITE, (1 - e * 0.7) * fa);
    burst(p, 0, -4, e, C, fa, h, 1.35);
  }
}
