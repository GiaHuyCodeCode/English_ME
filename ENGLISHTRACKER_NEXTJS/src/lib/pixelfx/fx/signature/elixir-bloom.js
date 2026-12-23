// Hand-drawn: Maomao's glowing jade elixir mist blooms into a towering lotus of medicinal petals pierced by a flashing silver testing pin.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Elixir bloom",
  desc: "Rich jade-emerald alchemy mist erupts into a blooming lotus ring pierced by a radiant silver needle and swirling herbal orbs.",
  tags: ["signature", "alchemy", "nature", "lotus", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 307 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  const k = ease(Math.min(1, u / 0.38));
  // Swirling bubbling mist base
  for (let i = 0; i < 12; i++) {
    const an = (i / 12) * 6.2832 + u * 2, d = 14 + 34 * k * (0.65 + 0.35 * h(i));
    p.disc(Math.cos(an) * d, 20 + Math.sin(an) * 14, 10 * k + 4, i % 2 ? C[1] : C[2], 0.7 * fa);
  }
  // Towering lotus petals
  p.glow(0, 0, 44 * k, C[2], 0.65 * fa);
  rays(p, 0, 14, 10, 8 * k, 46 * k, 0.28, -1.57, C[3], fa);
  rays(p, 0, 14, 8, 5 * k, 32 * k, 0.22, -1.57 + 0.39, WHITE, fa);
  // Flashing silver hairpin pierce
  if (u > 0.28) {
    const e = ease((u - 0.28) / 0.72);
    p.beam(0, -68, 0, 22, 12 * (1 - e * 0.4), C[3], 0.7 * fa);
    p.beam(0, -68, 0, 22, 4, WHITE, fa);
    shockRing(p, 0, 18, 18 + 60 * e, 8 + 18 * e, 3.5, C[4], fa);
    for (let i = 0; i < 8; i++) {
      const an = (i / 8) * 6.2832 + u * 3;
      p.disc(Math.cos(an) * (22 + 28 * e), -6 + Math.sin(an) * 18, 3.5, i % 2 ? C[4] : C[3], fa);
    }
    burst(p, 0, 6, e, C, fa, h, 1.05);
  }
}
