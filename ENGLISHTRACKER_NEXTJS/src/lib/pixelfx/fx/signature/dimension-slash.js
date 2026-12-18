// Hand-drawn: one long black slash that tears a seam in space, its edges glowing white and the dark inside showing stars (Dimensional Slash).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Dimension slash", desc: "A silent diagonal tear opens wider along its length, black inside with a few cold stars, lips glowing and sparks drifting in.", tags: ["signature", "slash", "space", "rift", "one-shot"], size: [220, 150], origin: [110, 80], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 185 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1), a = ease(Math.min(1, u / 0.25)), w = (14 * ease(Math.min(1, Math.max(0, (u - 0.2) / 0.4)))) * (1 - ease(Math.max(0, (u - 0.8) / 0.2)));
  const x0 = -68, y0 = 48, x1 = 68, y1 = -50, N = 20;
  for (let i = 0; i < N * a; i++) { const s = i / N, s2 = (i + 1) / N, m = Math.sin(3.14 * s), m2 = Math.sin(3.14 * s2), ax = x0 + (x1 - x0) * s, ay = y0 + (y1 - y0) * s, bx = x0 + (x1 - x0) * s2, by = y0 + (y1 - y0) * s2, nx = 0.6, ny = 0.8;
    p.poly([[ax - nx * w * m, ay - ny * w * m], [bx - nx * w * m2, by - ny * w * m2], [bx + nx * w * m2, by + ny * w * m2], [ax + nx * w * m, ay + ny * w * m]], C[0], fa); p.beam(ax - nx * w * m, ay - ny * w * m, bx - nx * w * m2, by - ny * w * m2, 1.6, C[3], fa); p.beam(ax + nx * w * m, ay + ny * w * m, bx + nx * w * m2, by + ny * w * m2, 1.6, C[3], fa); }
  p.beam(x0, y0, x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, 2, WHITE, (1 - ease(Math.max(0, (u - 0.5) / 0.4))) * fa);
  for (let i = 0; i < 8; i++) { const s = h(i), m = Math.sin(3.14 * s); p.dot(x0 + (x1 - x0) * s + (h(i + 3) - 0.5) * w * m, y0 + (y1 - y0) * s + (h(i + 5) - 0.5) * w * m, WHITE, (0.5 + 0.5 * Math.sin(t * 10 + i)) * fa); }
  if (u > 0.2) burst(p, 0, 0, ease((u - 0.2) / 0.8), C, fa * 0.5, h, 0.8);
}
