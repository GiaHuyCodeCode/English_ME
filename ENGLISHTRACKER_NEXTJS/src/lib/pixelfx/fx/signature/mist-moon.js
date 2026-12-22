// Hand-drawn 2-act signature (Tokito Muichiro — Mist Breathing: Obscuring Clouds):
// Act 1 (u < 0.55): Dense mist rolls in while phantom crescent cuts flicker at shifting angles inside the fog.
// Act 2 (u >= 0.55): Seventh Form razor cut parts the mist with a blinding flash, rays & cold shockRing.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Mist moon",
  desc: "A thick mist rolls in with flickering crescent cuts inside it, before a razor Seventh Form slash parts the fog in a flash.",
  tags: ["signature", "mist", "slash", "flurry", "one-shot"],
  size: [220, 140],
  origin: [110, 76],
  duration: 1.05,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 141 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.85, 1);
  const fog = ease(Math.min(1, u / 0.28)) * (1 - ease(Math.max(0, (u - 0.74) / 0.26)));
  for (let i = 0; i < 14; i++) {
    const x = -78 + i * 12 + Math.sin(t * 3 + i) * 5, y = 12 + Math.sin(i * 2 + t * 2) * 14;
    p.disc(x, y, (13 + 7 * h(i)) * fog, i % 2 ? C[1] : C[2], 0.3 * fog * fa);
  }
  if (u < 0.62) {
    const ang = [-0.52, 0.36, -0.18, 0.62, -0.78];
    for (let i = 0; i < 5; i++) {
      const st = 0.14 + i * 0.09, k = (u - st) / 0.18;
      if (k < 0 || k > 1) continue;
      const a = ang[i], cx = (h(i) - 0.5) * 48, cy = (h(i + 4) - 0.5) * 28, c = Math.cos(a), s = Math.sin(a);
      bladeStroke(p, [cx - 42 * c, cy - 42 * s], [cx + 10 * s, cy - 10 * c], [cx + 42 * c, cy + 42 * s], Math.min(1, k * 1.6), Math.max(0, (k - 0.4) * 1.6), 8, C[2], C[3], WHITE, (1 - k * 0.5) * fa);
    }
  } else {
    const e = ease((u - 0.62) / 0.38);
    p.glow(0, 0, 30 + 44 * e, C[3], 0.85 * (1 - e * 0.8) * fa);
    p.beam(-76, 10, 76, -10, 6 * (1 - e) + 1.5, C[3], (1 - e * 0.5) * fa);
    p.beam(-76, 10, 76, -10, 2.8 * (1 - e) + 1, WHITE, (1 - e * 0.6) * fa);
    rays(p, 0, 0, 10, 6, 14 + 52 * e, 0.12, 0.15, C[4], (1 - e * 0.6) * fa);
    shockRing(p, 0, 14, 10 + 66 * e, 4 + 8 * e, 2.5, C[3], (1 - e * 0.5) * fa);
    burst(p, 0, 0, e, C, fa * 0.85, h, 1.05);
  }
}
