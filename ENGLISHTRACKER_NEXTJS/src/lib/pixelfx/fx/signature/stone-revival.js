// Hand-drawn: green light blooms from a wake of nitric acid and stone cracks away, revealing a sparkling living figure (Petrification Revival Fluid).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Stone revival", desc: "A grey statue silhouette crackles with green veins, chunks of stone fall away and a burst of green light and sparkles pours out.", tags: ["signature", "science", "stone", "revival", "one-shot"], size: [200, 150], origin: [100, 86], duration: 1.1, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 199 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.85, 1), cr = ease(Math.min(1, u / 0.5)), br = ease(Math.max(0, (u - 0.45) / 0.3));
  if (u < 0.78) { const a = (1 - br) * fa; p.ellipse(0, -14, 11, 22, C[1], a); p.disc(0, -40, 8, C[1], a); p.rect(-6, -6, 12, 18, C[1], a); for (let i = 0; i < 6; i++) { const y = -30 + i * 8 * cr; bolt(p, -8 + (h(i) - 0.5) * 6, y, 8 + (h(i + 3) - 0.5) * 6, y + 10 * cr, cr, 6, h, i * 4, C[3], WHITE, a); } }
  for (let i = 0; i < 12; i++) { const ph = br, an = h(i) * 6.28, d = 10 + 36 * ph * (0.4 + h(i + 3)), x = Math.cos(an) * d, y = -14 + Math.sin(an) * d * 0.9 + 40 * ph * ph, r = 2 + 3 * h(i + 6); if (br > 0) p.poly([[x - r, y], [x, y - r], [x + r, y], [x, y + r]], C[1], (1 - ph) * fa); }
  if (br > 0) { p.glow(0, -14, 40 * br, C[3], 0.7 * (1 - br * 0.4) * fa); p.disc(0, -14, 10 * br, WHITE, 0.8 * fa); burst(p, 0, -14, br, C, fa, h, 1.1); for (let i = 0; i < 10; i++) { const an = i * 0.628 + t; p.beam(Math.cos(an) * 16, -14 + Math.sin(an) * 16, Math.cos(an) * 28 * br, -14 + Math.sin(an) * 28 * br, 1, C[4], fa); } }
}
function bolt(p, x0, y0, x1, y1, k, amp, h, seed, c, core, a) { const N = 6; let px = x0, py = y0; for (let i = 1; i <= N * k; i++) { const s = i / N, qx = x0 + (x1 - x0) * s + (h(seed + i) - 0.5) * amp, qy = y0 + (y1 - y0) * s; p.line(px, py, qx, qy, i % 2 ? c : core, a); px = qx; py = qy; } }
