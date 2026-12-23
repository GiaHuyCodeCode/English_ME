// Hand-drawn: Ai Hoshino's B-Komachi dome spotlights sweep down, igniting a massive 6-point starry-eye burst and concert glowstick rings.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Starlight idol",
  desc: "Twin concert spotlights converge into a dazzling 6-point starlight eye burst with orbiting prism rings.",
  tags: ["signature", "idol", "star", "stage", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 302 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.32));
  p.tri(-76, -74, -22, -74, 0, 24, C[1], 0.34 * k * fa);
  p.tri(22, -74, 76, -74, 0, 24, C[2], 0.34 * k * fa);
  p.glow(0, -4, 46 * k, C[1], 0.78 * fa);
  rays(p, 0, -4, 6, 8, 56 * k, 0.24, u * 1.4, C[1], fa);
  rays(p, 0, -4, 6, 5, 42 * k, 0.16, u * 1.4, C[2], fa);
  rays(p, 0, -4, 6, 3, 26 * k, 0.1, u * 1.4 + 0.52, WHITE, fa);
  if (u > 0.26) {
    const e = ease((u - 0.26) / 0.74);
    shockRing(p, 0, 14, 18 + 68 * e, 8 + 26 * e, 6, C[1], fa);
    shockRing(p, 0, 14, 16 + 64 * e, 7 + 24 * e, 3, C[2], fa);
    burst(p, 0, -4, e, C, fa, h, 1.3);
  }
}
