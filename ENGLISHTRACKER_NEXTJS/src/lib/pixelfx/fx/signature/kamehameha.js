// Hand-drawn 2-act signature (Son Goku — Kamehameha):
// Act 1 (u < 0.36): Cupped palms compress a blazing ki sphere with inward spark streaks & glow.
// Act 2 (u >= 0.36): A massive core-white ki beam blasts across to the boss with pressure rings & double shockRing detonation.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, beamShot, PAL5 } from "./_sig.js";

export const meta = {
  name: "Kamehameha",
  desc: "A compressed ki sphere flares at the palms, then erupts into a massive beam with pressure rings and a double shockwave blast.",
  tags: ["signature", "beam", "ki", "directional", "one-shot"],
  size: [260, 120],
  origin: [14, 60],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 101, reach: 150 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  const X = Math.max(56, o.reach - 6);
  if (u < 0.36) {
    const c = ease(u / 0.36);
    p.glow(0, 0, 14 + 26 * c, C[3], 0.7 * c);
    p.disc(0, 0, 4 + 9 * c, C[2], 0.9);
    p.disc(0, 0, 2 + 5 * c, WHITE, 1);
    rays(p, 0, 0, 8, 3, 10 + 16 * c, 0.12, t * 6, C[4], 0.8 * c);
  } else {
    beamShot(p, u, o.reach, 13, C, h, 0.32);
    const b = ease((u - 0.36) / 0.64);
    for (let i = 0; i < 4; i++) {
      const rx = 12 + i * Math.max(12, (X - 24) * 0.22);
      p.ring(rx, 0, (14 - i * 2) * (1 - b * 0.4), 1.5, C[4], 0.6 * (1 - b) * fa);
    }
    if (u > 0.56) {
      const s = ease((u - 0.56) / 0.44);
      p.glow(X, 0, 28 + 50 * s, C[3], 0.9 * (1 - s * 0.8) * fa);
      rays(p, X, 0, 12, 6, 16 + 56 * s, 0.14, 0.3, C[4], (1 - s * 0.6) * fa);
      shockRing(p, X, 12, 10 + 68 * s, 4 + 8 * s, 2.5, C[3], (1 - s * 0.5) * fa);
      shockRing(p, X, 12, 6 + 44 * s, 3 + 5 * s, 2, WHITE, (1 - s * 0.7) * fa);
    }
  }
}
