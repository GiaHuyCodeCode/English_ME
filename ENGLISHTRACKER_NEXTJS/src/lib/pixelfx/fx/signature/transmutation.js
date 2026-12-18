// Hand-drawn: palms clap, a circle burns into the floor, blue lightning runs its lines and the ground answers with stone spears (Transmutation, Alchemy).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bolt, PAL5 } from "./_sig.js";

export const meta = {
  name: "Transmutation", desc: "A flat alchemy circle with a six-point star and glyph ticks draws itself on the floor, blue-white arcs crawl along it, then seven stone spikes spring up and flash.",
  tags: ["signature", "alchemy", "circle", "earth", "impact", "one-shot"], size: [200, 140], origin: [100, 92], duration: 0.95, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 67 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1), grow = ease(Math.min(1, u / 0.28)), RX = 56 * grow, RY = 18 * grow;
  const P = (an, k = 1) => [Math.cos(an) * RX * k, Math.sin(an) * RY * k];
  p.glow(0, 0, RX * 1.1, C[2], 0.25 * grow * fa);
  for (let i = 0; i < 48; i++) { const [x, y] = P((i / 48) * 6.28); p.dot(x, y, C[3], fa); p.dot(...P((i / 48) * 6.28, 0.78), C[2], fa * 0.9); }
  for (let tri = 0; tri < 2; tri++) for (let i = 0; i < 3; i++) { const a0 = tri * 3.14 + i * 2.094 + 0.5, a1 = a0 + 2.094, [x0, y0] = P(a0, 0.78), [x1, y1] = P(a1, 0.78); p.line(x0, y0, x1, y1, C[3], 0.95 * fa); }
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28, [x0, y0] = P(a, 0.84), [x1, y1] = P(a, 0.97); p.line(x0, y0, x1, y1, i % 3 ? C[2] : WHITE, fa); }
  if (u > 0.22 && u < 0.62) for (let i = 0; i < 4; i++) { const a = (i / 4) * 6.28 + t * 2, [x0, y0] = P(a, 0.2), [x1, y1] = P(a + 0.4, 0.95); bolt(p, x0, y0, x1, y1, 1, 10, h, 7 + i * 9 + Math.floor(t * 20), C[3], WHITE, 0.9 * fa); }
  const up = (u - 0.5) / 0.3;
  if (up > 0) for (let i = 0; i < 7; i++) {
    const a = -2.7 + i * 0.9, bx = Math.cos(a) * RX * 0.62, by = Math.sin(a) * RY * 0.62 + 2, e = ease(Math.min(1, Math.max(0, up - i * 0.04) * 1.6)), Hh = (26 + 22 * h(i)) * e, W = 5 + 2 * h(i + 4), keep = fa * (u < 0.86 ? 1 : fade(u, 0.86, 1));
    p.poly([[bx - W, by], [bx + W, by], [bx + 1, by - Hh]], C[1], keep); p.poly([[bx - W * 0.2, by], [bx + W, by], [bx + 1, by - Hh]], C[2], keep); p.line(bx - W * 0.2, by, bx + 1, by - Hh, C[4], keep);
    if (e > 0.8 && up < 1) p.glow(bx, by - Hh * 0.6, 14, C[3], 0.35);
  }
  if (up > 0 && up < 0.5) p.glow(0, -10, 40, WHITE, 0.5 * (1 - up * 2));
}
