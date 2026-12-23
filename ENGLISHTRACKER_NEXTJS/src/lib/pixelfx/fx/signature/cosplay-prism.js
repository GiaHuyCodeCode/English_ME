// Hand-drawn: Marin Kitagawa's prismatic cosplay ribbon spirals open into a stained-glass star frame and radiant magical burst.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, bladeStroke, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Cosplay prism",
  desc: "Twirling luminous ribbons frame a rotating cosplay prism diamond, erupting into stars, butterflies and shimmering thread streaks.",
  tags: ["signature", "arcane", "ribbon", "prism", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 304 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.35));
  // Rotating prism diamond frame
  const r = 24 + 24 * k;
  const pts = [[0, -r], [r * 0.85, 0], [0, r], [-r * 0.85, 0]];
  for (let i = 0; i < 4; i++) {
    const a = pts[i], b = pts[(i + 1) % 4];
    p.beam(a[0], a[1], b[0], b[1], 7, C[1], 0.6 * fa);
    p.beam(a[0], a[1], b[0], b[1], 3.5, C[3], fa);
    p.line(a[0], a[1], b[0], b[1], WHITE, fa);
  }
  // Twin silk ribbon arcs
  bladeStroke(p, [-82, -20], [-14, -62], [78, 22], ease(u * 1.35), Math.max(0, u - 0.4), 10, C[2], C[3], WHITE, fa);
  bladeStroke(p, [-76, 36], [10, 56], [82, -26], ease(u * 1.25), Math.max(0, u - 0.45), 9, C[1], C[4], WHITE, 0.9 * fa);
  p.glow(0, 0, 42 * k, C[2], 0.65 * fa);
  rays(p, 0, 0, 8, 6 * k, 32 * k, 0.2, u * 2.5, C[3], fa);
  if (u > 0.38) {
    const e = ease((u - 0.38) / 0.62);
    shockRing(p, 0, 0, 14 + 58 * e, 10 + 44 * e, 3.5, C[4], fa);
    burst(p, 0, 0, e, C, fa, h, 1.15);
  }
}
