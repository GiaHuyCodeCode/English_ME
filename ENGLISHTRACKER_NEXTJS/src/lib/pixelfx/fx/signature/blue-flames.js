// Hand-drawn 2-act signature (Okumura Rin — Blue Flames: Kurikara):
// Act 1 (u < 0.46): Blue Satanic flame pillar erupts around the drawn Kurikara blade with rising embers.
// Act 2 (u >= 0.46): A wide blue-flame arc cleaves through with glow, rays & shockRing.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Blue flames",
  desc: "A tall blue flame column wraps the drawn sword, then a wide fiery slash arcs through in a glowing shockwave.",
  tags: ["signature", "fire", "sword", "slash", "demon", "one-shot"],
  size: [220, 150],
  origin: [110, 92],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 167 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), k = ease(Math.min(1, u / 0.35));
  if (u < 0.48) {
    p.glow(0, -16, 26 * k, C[3], 0.55 * fa);
    for (let j = 0; j < 5; j++) {
      const x = (j - 2) * 8;
      for (let i = 0; i < 9; i++) {
        const s = i / 9, y = 6 - s * 62 * k, w = (8 - j * 0.4) * (1 - s * 0.9) + 1, wob = Math.sin(t * 20 + i + j) * 2.5 * s;
        p.ellipse(x + wob, y, w * 0.8, w, i < 3 ? C[2] : i < 6 ? C[3] : C[4], (1 - s * 0.6) * 0.85 * fa);
      }
    }
    p.beam(0, 6, 4, -52 * k, 3, C[4], fa);
    p.beam(0, 6, 4, -52 * k, 1.2, WHITE, fa);
  } else {
    const e = ease((u - 0.48) / 0.52), a = ease(Math.min(1, (u - 0.48) / 0.2));
    p.glow(20, 0, 30 + 46 * e, C[3], 0.85 * (1 - e * 0.8) * fa);
    bladeStroke(p, [-70, 30], [0, -40], [70, 20], a, Math.max(0, (u - 0.68) / 0.3), 13, C[2], C[3], WHITE, fa);
    rays(p, 20, 0, 10, 5, 14 + 52 * e, 0.14, 0.2, C[4], (1 - e * 0.6) * fa);
    shockRing(p, 20, 14, 10 + 64 * e, 4 + 8 * e, 2.5, C[3], (1 - e * 0.5) * fa);
    burst(p, 28, 0, e, C, fa * 0.9, h, 1.15);
  }
  for (let i = 0; i < 12; i++) {
    const ph = (u * 1.4 + h(i)) % 1;
    p.dot((h(i + 3) - 0.5) * 52, -ph * 80, i % 2 ? C[4] : C[3], (1 - ph) * fa);
  }
}
