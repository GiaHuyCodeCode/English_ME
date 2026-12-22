// Hand-drawn 2-act signature (Sukuna — Dismantle / Malevolent Shrine):
// Act 1 (u < 0.52): Space itself is diced into 28 razor-thin white-and-crimson cuts in a rapid lattice.
// Act 2 (u >= 0.52): One colossal shrine cleave splits the lattice with glow, rays & shockRing.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Dismantle",
  desc: "Thin white cuts flash across the target in a rapid lattice, then one huge shrine cleave splits them in a crimson shockwave.",
  tags: ["signature", "slash", "flurry", "curse", "one-shot"],
  size: [220, 140],
  origin: [110, 74],
  duration: 0.9,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 161 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  if (u < 0.52) {
    p.glow(0, 0, 48 * ease(Math.min(1, u / 0.3)), C[1], 0.45 * fa);
    for (let i = 0; i < 28; i++) {
      const st = 0.02 + i * 0.015, k = (u - st) / 0.1;
      if (k < 0 || k > 1) continue;
      const an = h(i) * 3.14, cx = (h(i + 3) - 0.5) * 46, cy = (h(i + 7) - 0.5) * 32, L = 24 + 24 * h(i + 9);
      const x = Math.cos(an) * L, y = Math.sin(an) * L, e = Math.min(1, k * 2.4);
      p.beam(cx - x, cy - y, cx - x + 2 * x * e, cy - y + 2 * y * e, 1.8, i % 3 ? WHITE : C[3], (1 - k) * fa);
    }
  } else {
    const e = ease((u - 0.52) / 0.48), a = ease(Math.min(1, (u - 0.52) / 0.15));
    p.glow(0, 0, 32 + 50 * e, C[2], 0.85 * (1 - e * 0.8) * fa);
    bladeStroke(p, [-72, -48], [10, -4], [68, 50], a, Math.max(0, (u - 0.68) / 0.28), 15, C[1], C[2], WHITE, fa);
    rays(p, 0, 0, 12, 6, 16 + 56 * e, 0.14, 0.2, C[3], (1 - e * 0.6) * fa);
    shockRing(p, 0, 12, 10 + 68 * e, 4 + 8 * e, 2.5, C[2], (1 - e * 0.5) * fa);
    burst(p, 0, 0, e, C, fa * 0.9, h, 1.25);
  }
}
