// Hand-drawn: a drummed beat of explosive charges that crawl across the floor in rhythm, each with a pulse ring and a musical gem sparkle (Sound Breathing: Score).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Sound score", desc: "Eight blasts walk toward the target in a steady beat; each leaves a sound ring and a flash of jewelled sparks, the last is the biggest.", tags: ["signature", "explosion", "rhythm", "directional", "one-shot"], size: [260, 120], origin: [14, 70], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 139, reach: 150 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), X = o.reach - 10;
  for (let i = 0; i < 8; i++) {
    const st = 0.04 + i * 0.085, k = (u - st) / 0.3; if (k < 0 || k > 1) continue; const x = 10 + (X - 10) * (i / 7), big = i === 7 ? 1.6 : 1, r = (5 + 9 * ease(k)) * big;
    p.glow(x, -4, r * 2.2, C[3], 0.55 * (1 - k)); p.disc(x, -4, r, C[2], 1 - k); p.disc(x, -4, r * 0.6, C[3], 1 - k); p.disc(x, -4, r * 0.3, WHITE, 1 - k);
    shockRing(p, x, -4, r * 1.4, r * 0.9, 1.6, C[4], (1 - k) * 0.8 * fa); rays(p, x, -4, 6, 2, r * 1.8, 0.14, i, C[4], (1 - k) * fa);
    p.tri(x - 3, -22 - 6 * k, x + 3, -22 - 6 * k, x, -16 - 6 * k, C[4], (1 - k) * fa);
  }
}
