// Hand-drawn: brush-ink lions and birds sketch themselves into life and rush the target (Choju Giga: Ink Beasts).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Ink beasts", desc: "Brush strokes outline a lion and two birds in white-edged black ink, they come to life and charge, bursting into ink drops.", tags: ["signature", "ink", "beast", "directional", "one-shot"], size: [260, 110], origin: [14, 55], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 131, reach: 150 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), X = o.reach - 12, f = ease(Math.min(1, Math.max(0, (u - 0.2) / 0.5)));
  const lx = 10 + f * (X - 30), draw = Math.min(1, u / 0.25);
  p.glow(lx + 6, 0, 36, C[2], 0.35 * fa * draw); p.ellipse(lx, 2, 21, 11, C[4], fa * draw); p.ellipse(lx, 2, 18.5, 9, C[1], fa * draw); p.disc(lx + 19, -3, 10, C[4], fa * draw); p.disc(lx + 19, -3, 8, C[1], fa * draw);
  for (let i = 0; i < 5; i++) { const an = -2.6 + i * 0.4; p.tri(lx + 14 + Math.cos(an) * 5, -2 + Math.sin(an) * 5, lx + 14 + Math.cos(an) * 12, -2 + Math.sin(an) * 12, lx + 14 + Math.cos(an + 0.3) * 5, -2 + Math.sin(an + 0.3) * 5, C[3], fa * draw); }
  p.polyline([[lx - 14, 4], [lx - 24, -2], [lx - 30, 6]], C[3], fa * draw); p.disc(lx + 22, -5, 1.8, WHITE, fa * draw);
  for (let b = 0; b < 2; b++) { const bx = 20 + f * (X - 26) - b * 12, by = (b ? 22 : -22) + Math.sin(t * 20 + b) * 3; p.glow(bx - 4, by, 16, C[2], 0.35 * fa * draw); p.tri(bx, by, bx - 18, by - 12, bx - 4, by + 2, C[3], fa * draw); p.tri(bx, by, bx - 18, by + 14, bx - 4, by - 1, C[4], fa * draw); p.disc(bx + 3, by, 3.6, C[3], fa * draw); }
  for (let i = 0; i < 14; i++) { const ph = (u * 2 + h(i)) % 1; if (u > 0.2 && u < 0.72) p.disc(lx - 6 - ph * 50, (h(i + 2) - 0.5) * 26, 1.8, i % 2 ? C[1] : C[0], (1 - ph) * 0.8); }
  if (u > 0.7) { const e = ease((u - 0.7) / 0.3); for (let i = 0; i < 20; i++) { const an = h(i) * 6.28, d = 4 + 34 * e * (0.3 + h(i + 3)); p.disc(X + Math.cos(an) * d, Math.sin(an) * d * 0.8, 2.4 * (1 - e) + 0.8, i % 3 ? C[0] : C[3], (1 - e) * fa); } burst(p, X, 0, e, C, fa * 0.7, h, 0.8); }
}
