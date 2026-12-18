// Hand-drawn: a transmutation circle with a lotus at its heart, kunai-notes of runes flying out, a panda-bright golden bloom (Alkahestry).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Alkahest lotus", desc: "A glyph circle draws itself with five star-points, a lotus of petals opens in the middle, and a rune-lit pulse restores the area.", tags: ["signature", "rune", "circle", "bloom", "one-shot"], size: [200, 140], origin: [100, 76], duration: 1.1, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 197 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1), k = ease(Math.min(1, u / 0.4)), R = 34;
  p.arc(0, 6, R, 2, 0, 6.28 * k, C[3], fa); p.ellipse(0, 6, R * 0.8, R * 0.3, C[1], 0.15 * fa);
  for (let i = 0; i < 5; i++) { const a1 = -1.57 + i * 2.513, a2 = a1 + 2.513 * 2; if (i / 5 < k) p.line(Math.cos(a1) * R * 0.9, 6 + Math.sin(a1) * R * 0.9 * 0.7, Math.cos(a2) * R * 0.9, 6 + Math.sin(a2) * R * 0.9 * 0.7, C[2], fa); }
  for (let i = 0; i < 12; i++) { const an = i * 0.5236 + t * 0.6; if (i / 12 < k) p.rect(Math.cos(an) * (R + 6), 6 + Math.sin(an) * (R + 6) * 0.7 - 1, 3, 2, C[4], 0.85 * fa); }
  const b = ease(Math.min(1, Math.max(0, (u - 0.35) / 0.35)));
  if (b > 0) { for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const an = -3.14 + (i + 0.5) * 3.14 / 8 * (r ? 0.9 : 1) + (r ? 0.2 : 0), L = (20 - r * 7) * b; p.poly([[0, 4 - r * 3], [Math.cos(an - 0.2) * L * 0.6, 4 + Math.sin(an - 0.2) * L * 0.9], [Math.cos(an) * L, 4 + Math.sin(an) * L * 1.1], [Math.cos(an + 0.2) * L * 0.6, 4 + Math.sin(an + 0.2) * L * 0.9]], r ? C[3] : C[2], fa); } p.disc(0, 2, 4 * b, C[4], fa); p.glow(0, -8, 30 * b, C[3], 0.4 * fa); }
  if (u > 0.68) burst(p, 0, -4, ease((u - 0.68) / 0.32), C, fa * 0.8, h, 1);
}
