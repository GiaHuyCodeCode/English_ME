// Hand-drawn 2-act signature (Suzuya Juuzou — Quinque: 13's Jason Scythe):
// Act 1 (u < 0.52): Twin opposing scythe sweeps carve wide crimson arcs with trailing kagune beads.
// Act 2 (u >= 0.52): Cross-scythe execution snap with glow, shockRing, rays & spraying blood-red droplets.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Quinque scythe",
  desc: "Two spinning scythe sweeps in opposite curves snap into an execution cross-cut with a crimson shockwave.",
  tags: ["signature", "scythe", "slash", "blood", "one-shot"],
  size: [220, 140],
  origin: [110, 76],
  duration: 0.85,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 153 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  if (u < 0.52) {
    const a = ease(Math.min(1, u / 0.28)), b = ease(Math.min(1, Math.max(0, (u - 0.16) / 0.3)));
    p.glow(0, 0, 22, C[2], 0.45 * fa);
    bladeStroke(p, [-66, 26], [0, -54], [66, 26], a, Math.max(0, (u - 0.28) / 0.24), 12, C[1], C[2], WHITE, fa);
    bladeStroke(p, [66, -24], [0, 48], [-66, -24], b, Math.max(0, (u - 0.42) / 0.24), 10, C[1], C[3], WHITE, fa);
    for (let i = 0; i < 4; i++) {
      const s = ease(Math.min(1, u / 0.48)) * (1 - i * 0.12), an = -3.14 + s * 3.14;
      p.disc(Math.cos(an) * 64, 24 + Math.sin(an) * 76, 2.2, C[3], 0.75 * fa);
    }
  } else {
    const e = ease((u - 0.52) / 0.48);
    p.glow(0, 0, 28 + 44 * e, C[3], 0.85 * (1 - e * 0.8) * fa);
    p.beam(-68, -42, 68, 42, 6 * (1 - e) + 1.5, C[2], (1 - e * 0.5) * fa);
    p.beam(-68, 42, 68, -42, 6 * (1 - e) + 1.5, WHITE, (1 - e * 0.6) * fa);
    rays(p, 0, 0, 10, 5, 16 + 50 * e, 0.14, 0.3, C[3], (1 - e * 0.6) * fa);
    shockRing(p, 0, 14, 10 + 66 * e, 4 + 8 * e, 2.5, C[2], (1 - e * 0.5) * fa);
    burst(p, 0, 0, e, C, fa * 0.9, h, 1.05);
    for (let i = 0; i < 16; i++) {
      const an = h(i) * 6.283, d = 8 + 48 * e * (0.4 + h(i + 3));
      p.disc(Math.cos(an) * d, Math.sin(an) * d * 0.8 + 14 * e * e, 2, i % 2 ? C[2] : C[3], (1 - e) * fa);
    }
  }
}
