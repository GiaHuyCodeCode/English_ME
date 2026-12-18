// Hand-drawn: a coil of water in layered blue and a Sea Dragon's Nest of three whirl rings swelling around a gold-edged valkyrie (Valkyrie Dress: Sea Dragon's Nest).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Sea dragon", desc: "Three nested whirlpool rings coil upward into a transparent dragon-shaped column of water, bubbles inside, a white crest at the top.", tags: ["signature", "water", "whirl", "dragon", "one-shot"], size: [200, 160], origin: [100, 100], duration: 1.05, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 187 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1), k = ease(Math.min(1, u / 0.5));
  shockRing(p, 0, 6, 34, 9, 2, C[2], 0.7 * k * fa); shockRing(p, 0, 6, 24, 6, 2, C[3], 0.8 * k * fa);
  let px = 0, py = 6; const N = 30;
  for (let i = 1; i <= N * k; i++) { const s = i / N, x = Math.sin(s * 14 + t * 6) * (16 - 8 * s), y = 6 - s * 74, w = 11 - 6 * s; p.beam(px, py, x, y, w + 3, C[1], 0.6 * fa); p.beam(px, py, x, y, w, i % 3 ? C[2] : C[3], 0.9 * fa); p.beam(px - w * 0.3, py, x - w * 0.3, y, 1.5, C[4], 0.8 * fa); px = x; py = y; }
  p.ellipse(px, py - 4, 9, 7, C[3], k * fa); p.tri(px - 4, py - 8, px - 10, py - 20, px, py - 8, C[4], k * fa); p.tri(px + 4, py - 8, px + 10, py - 20, px, py - 8, C[4], k * fa); p.disc(px - 3, py - 5, 1.6, WHITE, k * fa);
  for (let i = 0; i < 12; i++) { const ph = (u * 1.4 + h(i)) % 1; p.ring(Math.sin(ph * 10 + i) * 12, 4 - ph * 70, 1.5 + 2 * h(i + 3), 1, C[4], (1 - ph) * fa); }
  if (u > 0.65) burst(p, px, py, ease((u - 0.65) / 0.35), C, fa * 0.8, h, 1);
}
