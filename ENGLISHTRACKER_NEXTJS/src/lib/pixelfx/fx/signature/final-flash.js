// Hand-drawn 2-act signature (Vegeta — Final Flash):
// Act 1 (u < 0.34): Open palms charge a blinding golden-white flare with crackling static arcs.
// Act 2 (u >= 0.34): Huge flat-edged flash beam tears across with 5 pressure rings & double shockRing explosion.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, beamShot, PAL5 } from "./_sig.js";

export const meta = {
  name: "Final flash",
  desc: "Two open palms hold a crackling flare, then a colossal flash beam erupts with pressure rings and a blinding detonation.",
  tags: ["signature", "beam", "ki", "directional", "one-shot"],
  size: [260, 124],
  origin: [14, 62],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 103, reach: 150 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  const X = Math.max(56, o.reach - 6);
  if (u < 0.34) {
    const c = ease(u / 0.34);
    p.glow(0, 0, 16 + 28 * c, C[3], 0.75 * c);
    p.disc(0, 0, 5 + 10 * c, C[3], 0.95);
    p.disc(0, 0, 3 + 5 * c, WHITE, 1);
    rays(p, 0, 0, 10, 4, 12 + 18 * c, 0.14, t * 7, C[4], 0.85 * c);
  } else {
    beamShot(p, u, o.reach, 18, C, h, 0.3, 0.06);
    const e = ease((u - 0.34) / 0.36);
    for (let i = 0; i < 5; i++) p.ring(8 + i * 16, 0, Math.max(2, 20 * e - i), 1.2, C[3], 0.6 * fa * (1 - i / 5));
    rays(p, 0, 0, 10, 6, 14 + 14 * e, 0.12, t * 5, C[3], 0.7 * fa);
    if (u > 0.56) {
      const s = ease((u - 0.56) / 0.44);
      p.glow(X, 0, 30 + 52 * s, C[3], 0.9 * (1 - s * 0.8) * fa);
      rays(p, X, 0, 12, 6, 16 + 58 * s, 0.14, 0.25, C[4], (1 - s * 0.6) * fa);
      shockRing(p, X, 12, 12 + 72 * s, 5 + 9 * s, 2.5, C[3], (1 - s * 0.5) * fa);
    }
  }
}
