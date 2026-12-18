// Hand-drawn: a blazing halo opens behind the swordsman and a flame dragon's head bites through the target (Hinokami Kagura: Sun Halo Dragon Head Dance).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Sun halo dragon", desc: "A halo of twelve rays spins up, then a dragon of flame with open jaws, horn and a white eye rides a serpent trail through the target and bursts.",
  tags: ["signature", "fire", "dragon", "directional", "one-shot"], size: [260, 140], origin: [20, 70], duration: 1.0, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 31, reach: 160 },
};

function head(p, x, y, s, C, a) {
  p.poly([[x - 16 * s, y - 8 * s], [x + 6 * s, y - 13 * s], [x + 24 * s, y - 5 * s], [x + 26 * s, y - 1 * s], [x + 6 * s, y - 2 * s], [x - 14 * s, y + 2 * s]], C[2], a);
  p.poly([[x - 14 * s, y + 4 * s], [x + 6 * s, y + 1 * s], [x + 24 * s, y + 4 * s], [x + 20 * s, y + 14 * s], [x - 8 * s, y + 14 * s]], C[1], a);
  p.poly([[x + 8 * s, y - 1 * s], [x + 22 * s, y + 0 * s], [x + 18 * s, y + 5 * s], [x + 8 * s, y + 4 * s]], C[0], a);
  for (let i = 0; i < 4; i++) p.tri(x + (10 + i * 4) * s, y - 1 * s, x + (12 + i * 4) * s, y + 4 * s, x + (14 + i * 4) * s, y - 1 * s, WHITE, a);
  p.poly([[x - 6 * s, y - 11 * s], [x - 22 * s, y - 26 * s], [x - 12 * s, y - 8 * s]], C[3], a);
  p.poly([[x - 12 * s, y - 8 * s], [x - 30 * s, y - 12 * s], [x - 14 * s, y - 4 * s]], C[3], a);
  p.tri(x + 2 * s, y - 8 * s, x + 12 * s, y - 8 * s, x + 7 * s, y - 4 * s, WHITE, a);
  for (let i = 0; i < 5; i++) p.tri(x - 14 * s, y - 6 * s + i * 4 * s, x - 36 * s - i * 3 * s, y - 2 * s + i * 5 * s, x - 14 * s, y - 2 * s + i * 4 * s, i % 2 ? C[3] : C[2], a * 0.8);
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), reach = o.reach;
  const hx = 52, open = ease(Math.min(1, u / 0.25));
  if (open > 0) {
    p.glow(hx, 0, 44 * open, C[3], 0.35 * fa);
    p.ring(hx, 0, 28 * open, 3, C[3], 0.9 * fa);
    for (let i = 0; i < 12; i++) { const an = i * 0.5236 + u * 3.4; p.tri(hx + Math.cos(an - 0.09) * 31 * open, Math.sin(an - 0.09) * 31 * open, hx + Math.cos(an + 0.09) * 31 * open, Math.sin(an + 0.09) * 31 * open, hx + Math.cos(an) * (42 + 6 * (i % 2)) * open, Math.sin(an) * (42 + 6 * (i % 2)) * open, i % 2 ? C[2] : C[3], 0.9 * fa); }
  }
  const run = ease(Math.min(1, Math.max(0, (u - 0.22) / 0.4)));
  if (run > 0 && u < 0.78) {
    const X = 36 + run * (reach - 64), Y = Math.sin(run * 6.28) * 6;
    for (let i = 0; i < 22; i++) {
      const bx = X - 14 - i * 5.5, by = Y + Math.sin(i * 0.55 + u * 18) * (6 + i * 0.35), r = Math.max(1.5, 7.5 - i * 0.28);
      if (bx < 28) continue;
      p.disc(bx, by, r + 1.4, C[1], 0.7 * fa); p.disc(bx, by, r, i % 3 ? C[2] : C[3], 0.9 * fa);
      if (i % 4 === 0) p.tri(bx, by - r, bx + 3, by - r - 6, bx + 5, by - r, C[3], 0.9 * fa);
    }
    p.glow(X, Y, 34, C[3], 0.4 * fa);
    head(p, X, Y, 1.05, C, fa);
  }
  if (u > 0.6) {
    const s = ease((u - 0.6) / 0.4), X = reach - 24;
    p.ring(X, 0, 6 + 40 * s, 4, C[3], 1 - s);
    p.glow(X, 0, 18 + 30 * s, WHITE, 0.6 * (1 - s));
    for (let i = 0; i < 14; i++) { const an = h(i) * 6.28, d = 10 + 46 * s * (0.5 + h(i + 4)); p.tri(X + Math.cos(an) * d, Math.sin(an) * d * 0.8, X + Math.cos(an) * (d + 9) - Math.sin(an) * 2, Math.sin(an) * (d + 9) * 0.8 + Math.cos(an) * 2, X + Math.cos(an) * (d + 9) + Math.sin(an) * 2, Math.sin(an) * (d + 9) * 0.8 - Math.cos(an) * 2, i % 2 ? C[3] : C[4], 1 - s); }
  }
}
