// Hand-drawn: a long ribbon-like blade whips and coils around the target in pink loops, hearts floating off (Love Breathing: Shivers of First Love).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Love whip", desc: "A flexible blade ribbon lashes out in a spring curve, coils around the target in three loops, and little hearts rise from it.", tags: ["signature", "whip", "ribbon", "heart", "one-shot"], size: [220, 140], origin: [110, 76], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 145 } };
function heart(p, x, y, s, c, a) { p.disc(x - s * 0.5, y, s * 0.55, c, a); p.disc(x + s * 0.5, y, s * 0.55, c, a); p.tri(x - s, y + s * 0.2, x + s, y + s * 0.2, x, y + s * 1.3, c, a); }
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), k = ease(Math.min(1, u / 0.6));
  for (let j = 0; j < 2; j++) { let px = -80, py = 40 - 10 * j; for (let i = 1; i <= 56 * k; i++) { const s = i / 56, an = s * 18 + j * 0.8, R = 8 + 26 * (1 - s) * (1 - s), x = -80 + s * 80 + Math.cos(an) * R * 0.5, y = 40 - 40 * s + Math.sin(an) * R - 10 * j, w = 4.5 * (1 - s * 0.6); p.beam(px, py, x, y, w + 2, C[1], 0.6 * fa); p.beam(px, py, x, y, w, j ? C[2] : C[3], fa); p.beam(px, py, x, y, 1.2, WHITE, 0.8 * fa); px = x; py = y; } }
  if (u > 0.55) { const e = (u - 0.55) / 0.45; burst(p, 0, 0, ease(e * 1.2), C, fa * 0.7, h, 0.9); for (let i = 0; i < 7; i++) { const ph = (e + h(i)) % 1; heart(p, (h(i + 3) - 0.5) * 50, -ph * 54, 3 + 3 * h(i + 6), i % 2 ? C[3] : C[4], (1 - ph) * fa); } }
}
