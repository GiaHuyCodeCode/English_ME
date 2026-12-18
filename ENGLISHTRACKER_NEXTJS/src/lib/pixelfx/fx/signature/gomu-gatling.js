// Hand-drawn: a barrage of rubber fists, each with its own wobbling arm line, hammering one spot too fast to count (Gomu Gomu no Gatling).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Gomu gatling", desc: "Over a dozen springy fist-and-arm streaks from the hero hit the target in a tight cluster; small bursts pile up into one blast.", tags: ["signature", "punch", "barrage", "impact", "one-shot"], size: [260, 110], origin: [14, 55], duration: 0.85, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 111, reach: 150 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), X = o.reach - 10;
  for (let i = 0; i < 16; i++) {
    const st = i * 0.04, k = (u - st) / 0.14; if (k < 0 || k > 1.4) continue; const e = Math.sin(Math.min(1, k) * 3.14), y0 = (h(i) - 0.5) * 24, y1 = (h(i + 5) - 0.5) * 18, x = X * e;
    p.beam(0, y0 * 0.3, x, y1 * e + y0 * (1 - e) * 0.3, 3, C[2], 0.6 * fa); p.beam(0, y0 * 0.3, x, y1 * e + y0 * (1 - e) * 0.3, 1.4, C[3], 0.8 * fa);
    p.disc(x, y1 * e, 7.5, C[3], fa); p.disc(x + 1.5, y1 * e, 5.2, C[4], fa); p.dot(x + 3, y1 * e - 1, WHITE, fa);
    if (e > 0.85) p.glow(X, y1, 9, C[3], 0.5 * fa);
  }
  if (u > 0.5) burst(p, X, 0, ease((u - 0.5) / 0.5), C, fa, h, 1.4);
}
