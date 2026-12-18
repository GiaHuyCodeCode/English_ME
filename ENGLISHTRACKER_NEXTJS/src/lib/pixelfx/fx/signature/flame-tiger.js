// Hand-drawn: the Ninth Form: a tiger of flames leaps out of the sword, jaws wide, tail of fire (Flame Breathing: Ninth Form: Rengoku).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Flame tiger", desc: "A great flame tiger with a striped back, a gaping mouth and four legs springs out of a sword cut and slams onto the target.", tags: ["signature", "fire", "beast", "impact", "one-shot"], size: [260, 130], origin: [14, 68], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 137, reach: 150 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), X = o.reach - 20, f = ease(Math.min(1, u / 0.6)), x = 12 + f * (X - 12), y = -26 * Math.sin(f * 3.14);
  if (u < 0.66) {
    for (let i = 0; i < 12; i++) { const s = i / 12; p.ellipse(x - 12 - s * 44, y * (1 - s * 0.5) + Math.sin(t * 24 + i) * 2, 10 * (1 - s) + 1, 7 * (1 - s) + 1, s < 0.5 ? C[2] : C[1], 0.8 * (1 - s)); }
    p.ellipse(x, y, 22, 11, C[2], 1); p.ellipse(x, y - 1, 18, 8, C[3], 1);
    for (let i = 0; i < 4; i++) p.tri(x - 12 + i * 8, y - 9, x - 8 + i * 8, y + 2, x - 4 + i * 8, y - 9, C[0], 0.8);
    p.disc(x + 18, y - 3, 8, C[3], 1); p.tri(x + 12, y - 9, x + 14, y - 16, x + 18, y - 9, C[3], 1); p.tri(x + 22, y - 9, x + 24, y - 15, x + 26, y - 7, C[3], 1); p.poly([[x + 22, y - 2], [x + 31, y - 5], [x + 31, y + 4], [x + 22, y + 3]], C[0], 1); p.tri(x + 23, y - 1, x + 26, y + 3, x + 29, y - 1, WHITE, 1); p.disc(x + 18, y - 6, 1.6, WHITE, 1);
    for (const lx of [-9, 6, 14]) p.beam(x + lx, y + 8, x + lx + 3 * Math.sin(t * 20 + lx), y + 17, 3, C[2], 1);
    p.glow(x, y, 34, C[3], 0.35);
  } else burst(p, X + 10, 0, ease((u - 0.66) / 0.34), C, fa, h, 1.3);
}
