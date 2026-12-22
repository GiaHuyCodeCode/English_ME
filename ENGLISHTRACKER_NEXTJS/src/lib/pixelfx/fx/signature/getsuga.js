// Hand-drawn 2-act signature (Ichigo — Getsuga Tenshou):
// Act 1 (u < 0.62): A giant black-and-crimson spirit crescent streaks from the blade with trailing reiatsu.
// Act 2 (u >= 0.62): Crescent cleaves through the target in a white flash with rays & double shockRing.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Getsuga",
  desc: "A great crescent with a dark core and bright edge tears out from the blade and splits the target in a double shockwave.",
  tags: ["signature", "slash", "projectile", "directional", "one-shot"],
  size: [260, 124],
  origin: [14, 62],
  duration: 0.85,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 113, reach: 150 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  const X = Math.max(52, o.reach - 6), f = Math.min(1, u / 0.58), x = 6 + ease(f) * (X - 6), R = 18 + 22 * Math.min(1, u / 0.3);
  if (u < 0.62) {
    for (let i = 0; i < 10; i++) {
      const s = i / 10;
      p.beam(x - s * 62, 0, x - s * 62 - 6, 0, R * 1.4 * (1 - s) + 1, C[1], 0.55 * (1 - s));
    }
    for (let k = 0; k < 3; k++) {
      const rr = R - k * 2.5, c = k === 0 ? C[2] : k === 1 ? C[0] : C[4];
      p.arc(x, 0, rr, k === 1 ? 5 : 3, -1.25, 1.25, c, 1);
    }
    p.arc(x + 3, 0, R - 5, 2, -1.1, 1.1, WHITE, 0.85);
    p.glow(x, 0, R * 1.6, C[3], 0.42);
  } else {
    const e = ease((u - 0.62) / 0.38);
    p.glow(X, 0, 30 + 48 * e, C[3], 0.85 * (1 - e * 0.8) * fa);
    rays(p, X, 0, 12, 6, 14 + 54 * e, 0.14, 0.2, C[4], (1 - e * 0.6) * fa);
    shockRing(p, X, 12, 10 + 66 * e, 4 + 8 * e, 2.5, C[2], (1 - e * 0.5) * fa);
    shockRing(p, X, 12, 6 + 42 * e, 3 + 5 * e, 2, WHITE, (1 - e * 0.7) * fa);
    burst(p, X, 0, e, C, fa, h, 1.35);
  }
}
