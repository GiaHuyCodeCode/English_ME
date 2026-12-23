// Hand-drawn: Hinata Hyuga's Gentle Step Twin Lion Fists lunge twin roaring violet-blue chakra jaws from an Eight Trigrams ring.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Twin lion fists", desc: "Twin roaring violet-blue chakra lion heads surge out of a glowing Eight Trigrams circle.", tags: ["signature", "chakra", "lion", "fist", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 427 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.32));
  shockRing(p, -34, 24, 52 * k, 18 * k, 7, C[0], fa);
  shockRing(p, -34, 24, 50 * k, 16 * k, 4, C[1], fa);
  const e = ease(Math.min(1, u * 1.4));
  bladeStroke(p, [-84, -28], [-20, -44], [46, -10], e, Math.max(0, u - 0.4), 22, C[0], C[1], C[2], fa);
  bladeStroke(p, [-84, 28], [-20, 44], [46, 10], e, Math.max(0, u - 0.4), 22, C[0], C[1], WHITE, fa);
  const lx = -58 + 82 * e;
  p.disc(lx, -14, 15, C[1], fa); p.disc(lx + 4, -14, 8, C[2], fa);
  p.disc(lx, 14, 15, C[1], fa); p.disc(lx + 4, 14, 8, WHITE, fa);
  if (u > 0.34) burst(p, 14, 0, (u - 0.34) / 0.66, C, fa, h, 1.3);
}
