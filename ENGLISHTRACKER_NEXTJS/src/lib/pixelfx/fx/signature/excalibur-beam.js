// Hand-drawn: Saber/Cha Hae-In's Excalibur raises a towering pillar of golden light, then cleaves forward in a blinding royal wave.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Excalibur beam",
  desc: "A colossal vertical pillar of golden radiance condenses into a sweeping holy sword beam lined with crown rays.",
  tags: ["signature", "holy", "beam", "sword", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 1.05,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 313 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  if (u < 0.55) {
    const k = ease(u / 0.35);
    p.glow(-46, 0, 44 * k, C[1], 0.75 * fa);
    p.beam(-46, 50, -46, -74, 34 * k, C[0], 0.85 * fa);
    p.beam(-46, 50, -46, -74, 24 * k, C[1], fa);
    p.beam(-46, 50, -46, -74, 13 * k, C[2], fa);
    p.beam(-46, 50, -46, -74, 5 * k, WHITE, fa);
    rays(p, -46, -6, 12, 8, 40 * k, 0.18, u * 1.6, C[2], fa);
  }
  if (u > 0.34) {
    const e = ease((u - 0.34) / 0.66), x = -52 + 162 * Math.min(1, e * 1.5);
    p.beam(-54, 4, x, 4, 36 * (1 - e * 0.2), C[0], 0.88 * fa);
    p.beam(-54, 4, x, 4, 26 * (1 - e * 0.22), C[1], fa);
    p.beam(-54, 4, x, 4, 15 * (1 - e * 0.22), C[2], fa);
    p.beam(-54, 4, x, 4, 5, WHITE, fa);
    shockRing(p, -24, 4, 14 + 26 * e, 30 + 36 * e, 6, C[1], fa);
    shockRing(p, -24, 4, 12 + 24 * e, 28 + 34 * e, 3, C[2], fa);
    if (e > 0.22) burst(p, 56, 4, (e - 0.22) / 0.78, C, fa, h, 1.35);
  }
}
