// Hand-drawn: Madoka Kaname's cosmic rose bow blossoms and fires a luminous pink-gold hope arrow with angelic light wings.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, rays, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Rose arrow", desc: "A blooming rose bow looses a radiant pink-gold arrow that unfolds into twin angelic wings of hope.", tags: ["signature", "bow", "hope", "angel", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 411 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.34));
  bladeStroke(p, [-44, -56], [-82, 0], [-44, 56], k, 0, 16, C[0], C[1], C[2], fa);
  rays(p, -60, 0, 8, 5, 28 * k, 0.2, u * 1.2, C[2], fa);
  if (u > 0.26) {
    const e = ease((u - 0.26) / 0.74), tip = -56 + 162 * Math.min(1, e * 1.6);
    p.beam(-58, 0, tip, 0, 24 * (1 - e * 0.2), C[0], 0.85 * fa);
    p.beam(-58, 0, tip, 0, 16 * (1 - e * 0.2), C[1], fa);
    p.beam(-58, 0, tip, 0, 8, C[2], fa);
    p.beam(-58, 0, tip, 0, 3.5, WHITE, fa);
    bladeStroke(p, [12, 0], [42, -52], [86, -24], e, 0, 12, C[1], C[2], WHITE, fa);
    bladeStroke(p, [12, 0], [42, 52], [86, 24], e, 0, 12, C[1], C[2], WHITE, fa);
    if (e > 0.25) burst(p, 52, 0, (e - 0.25) / 0.75, C, fa, h, 1.3);
  }
}
