// Hand-drawn: Megumin's colossal Crimson Explosion stacks three blazing arcane rings before erupting into a giant fiery-gold dome.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Mega explosion",
  desc: "Three stacked blazing magic circles erupt into a massive fiery-gold dome and ground-shaking concentric shockwaves.",
  tags: ["signature", "fire", "explosion", "magic", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 1.1,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 316 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  if (u < 0.5) {
    const k = ease(u / 0.4);
    for (let i = 0; i < 3; i++) {
      const y = -48 + i * 26, r = (36 - i * 6) * k;
      shockRing(p, 0, y, r, r * 0.34, 3.5, i === 1 ? WHITE : C[3], fa);
    }
  }
  if (u > 0.3) {
    const e = ease((u - 0.3) / 0.7);
    const dome = 18 + 56 * e;
    p.glow(0, 4, dome * 1.45, C[2], 0.78 * fa);
    p.disc(0, 22, dome * 0.92, C[1], 0.9 * fa);
    p.disc(0, 14, dome * 0.72, C[2], fa);
    p.disc(0, 8, dome * 0.48, C[3], fa);
    p.disc(0, 6, dome * 0.25, WHITE, fa);
    rays(p, 0, 10, 14, dome * 0.35, dome * 1.25, 0.16, u * 1.2, C[3], fa);
    shockRing(p, 0, 28, 22 + 76 * e, 10 + 22 * e, 5, C[4], fa);
    burst(p, 0, 4, e, C, fa, h, 1.35);
  }
}
