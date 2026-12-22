// Hand-drawn 2-act signature (Garou — Flowing Water Rock-Smashing Fist):
// Act 1 (u < 0.45): Three glowing orbital water-wheel arcs tighten around the target's stance.
// Act 2 (u >= 0.45): Explosive counter-palm thrust with glow, double shockRing, rays & high-pressure water droplets.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Flowing water fist",
  desc: "Two orbiting flow arcs wrap a palm, the water-wheel swirl closes and a wide counter-palm blows double shock rings out.",
  tags: ["signature", "martial", "water", "palm", "impact", "one-shot"],
  size: [200, 130],
  origin: [100, 70],
  duration: 0.85,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 149 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  if (u < 0.45) {
    const c = ease(u / 0.45);
    p.glow(0, 0, 24 * c, C[3], 0.55 * c * fa);
    for (let j = 0; j < 3; j++) {
      const R = (36 - j * 8) * (1 - 0.52 * c), a0 = t * (j % 2 ? -11 : 11) + j * 2.1;
      p.arc(0, 0, R, 4.2 - j * 0.8, a0, a0 + 3.8, j ? C[3] : C[2], 0.92 * fa);
      p.arc(0, 0, R - 2, 1.6, a0 + 0.3, a0 + 3.5, WHITE, 0.75 * fa);
    }
  } else {
    const e = ease((u - 0.45) / 0.55), x = -22 + 26 * Math.min(1, e * 2.1);
    p.glow(6, 0, 28 + 42 * e, C[3], 0.85 * (1 - e * 0.8) * fa);
    p.disc(x, 0, 10, C[3], (1 - e * 0.45) * fa);
    p.disc(x, 0, 5, WHITE, (1 - e * 0.7) * fa);
    for (let f = 0; f < 4; f++) p.disc(x + 8, (f - 1.5) * 3.5, 2.6, C[4], (1 - e * 0.4) * fa);
    rays(p, 6, 0, 10, 5, 14 + 48 * e, 0.14, 0.25, C[4], (1 - e * 0.6) * fa);
    shockRing(p, 6, 0, 10 + 62 * e, 6 + 38 * e, 3, C[3], (1 - e * 0.55) * fa);
    shockRing(p, 6, 0, 6 + 40 * e, 4 + 24 * e, 2, WHITE, (1 - e * 0.7) * fa);
    burst(p, 6, 0, e, C, fa * 0.9, h, 1.0);
    for (let i = 0; i < 14; i++) {
      const an = h(i) * 6.283, d = 10 + 46 * e;
      p.disc(6 + Math.cos(an) * d, Math.sin(an) * d * 0.72, 2, i % 2 ? WHITE : C[4], (1 - e * 0.6) * fa);
    }
  }
}
