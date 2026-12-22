// Hand-drawn 2-act signature (Kirito — Starburst Stream):
// Act 1 (u < 0.62): Sixteen rapid alternating dual-blade slashes pile onto the target with glowing sparks.
// Act 2 (u >= 0.62): Twin cross-slash finisher with white core flash, rays, shockRing & shattered crystal shards.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Starburst stream",
  desc: "Sixteen quick alternating dual-blade slashes pile at the target before a blinding cross-slash shatters the air.",
  tags: ["signature", "slash", "flurry", "dual-blade", "one-shot"],
  size: [220, 140],
  origin: [110, 74],
  duration: 0.95,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 169 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  if (u < 0.62) {
    p.glow(0, 0, 22, C[3], 0.45 * fa);
    for (let i = 0; i < 16; i++) {
      const st = i * 0.036, k = (u - st) / 0.11;
      if (k < 0 || k > 1) continue;
      const sgn = i % 2 ? 1 : -1, an = sgn * 0.72 + (h(i) - 0.5) * 0.65, L = 50 + 12 * h(i + 2);
      const cx = (h(i + 5) - 0.5) * 26, cy = (h(i + 7) - 0.5) * 20;
      const x = Math.cos(an) * L, y = Math.sin(an) * L, e = Math.min(1, k * 2.2), a = (1 - k * 0.65) * fa;
      p.beam(cx - x, cy - y, cx - x + 2 * x * e, cy - y + 2 * y * e, 5.5, i % 2 ? C[2] : C[3], 0.65 * a);
      p.beam(cx - x, cy - y, cx - x + 2 * x * e, cy - y + 2 * y * e, 2.2, WHITE, a);
      if (k > 0.35) p.glow(cx, cy, 10, C[3], 0.55 * (1 - k));
    }
  } else {
    const e = ease((u - 0.62) / 0.38);
    p.glow(0, 0, 32 + 52 * e, C[3], 0.9 * (1 - e * 0.8) * fa);
    p.beam(-74, 50, 74, -50, 8 * (1 - e) + 1.5, C[3], (1 - e * 0.5) * fa);
    p.beam(-74, 50, 74, -50, 3.5 * (1 - e) + 1, WHITE, (1 - e * 0.6) * fa);
    p.beam(-74, -46, 74, 46, 7 * (1 - e) + 1.5, C[2], (1 - e * 0.5) * fa);
    p.beam(-74, -46, 74, 46, 3 * (1 - e) + 1, WHITE, (1 - e * 0.6) * fa);
    rays(p, 0, 0, 12, 6, 16 + 60 * e, 0.14, 0.4, C[4], (1 - e * 0.55) * fa);
    shockRing(p, 0, 14, 10 + 70 * e, 4 + 8 * e, 2.5, C[3], (1 - e * 0.5) * fa);
    burst(p, 0, 0, e, C, fa, h, 1.25);
    for (let i = 0; i < 14; i++) {
      const an = h(i + 2) * 6.283, d = 10 + 54 * e * (0.4 + h(i + 8));
      p.tri(Math.cos(an) * d, Math.sin(an) * d * 0.7 - 3, Math.cos(an) * d + 3, Math.sin(an) * d * 0.7 + 2, Math.cos(an) * d - 2, Math.sin(an) * d * 0.7 + 2, i % 2 ? WHITE : C[4], (1 - e * 0.6) * fa);
    }
  }
}
