// Hand-drawn: a water-green dragon climbs a waterfall in a spiral, jaws open, and tears the sky (Rozan Shoryu Ha).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Rozan dragon", desc: "A serpentine dragon with fins, horns and a flowing whisker spirals upward out of a rising column of water.", tags: ["signature", "dragon", "water", "rising", "one-shot"], size: [180, 170], origin: [90, 110], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 107 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), k = ease(Math.min(1, u / 0.6));
  for (let i = 0; i < 7; i++) { const x = (i - 3) * 6; p.beam(x, 4, x + Math.sin(t * 8 + i) * 3, -70 * k, 5, i % 2 ? C[1] : C[2], 0.45 * fa); }
  const N = 26; let px = 0, py = 6;
  for (let i = 1; i <= N; i++) { const s = i / N * k, x = Math.sin(s * 11) * (16 - 8 * s), y = 4 - s * 78, w = 9 - 6 * (i / N); p.beam(px, py, x, y, w + 2, C[1], fa); p.beam(px, py, x, y, w, i % 4 < 2 ? C[2] : C[3], fa); if (i % 5 === 0) p.tri(x, y, x - 8, y - 8, x - 2, y - 2, C[3], 0.8 * fa); px = x; py = y; }
  const hx = px, hy = py; p.ellipse(hx, hy - 3, 9, 7, C[3], fa); p.tri(hx - 3, hy - 8, hx - 9, hy - 18, hx, hy - 9, C[4], fa); p.tri(hx + 3, hy - 8, hx + 9, hy - 18, hx, hy - 9, C[4], fa); p.disc(hx - 3, hy - 4, 1.6, WHITE, fa); p.disc(hx + 3, hy - 4, 1.6, WHITE, fa); p.polyline([[hx - 6, hy], [hx - 16, hy + 8], [hx - 24, hy + 4]], C[4], 0.8 * fa);
  for (let i = 0; i < 16; i++) { const ph = (u * 1.5 + h(i)) % 1; p.dot((h(i + 3) - 0.5) * 34, 6 - ph * 90, i % 2 ? C[4] : C[3], (1 - ph) * fa); }
  if (u > 0.55) burst(p, hx, hy - 6, ease((u - 0.55) / 0.45), C, fa, h, 1);
}
