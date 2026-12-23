// Hand-drawn: Aqua's Sacred Create Water opens a holy azure halo and unleashes a massive purifying tidal surge.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Sacred deluge", desc: "A radiant goddess halo unleashes a towering purifying tidal wave bursting with sacred aqua spray.", tags: ["signature", "water", "holy", "wave", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 413 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.32));
  p.ring(0, -34, 34 * k, 7, C[0], 0.85 * fa);
  p.ring(0, -34, 34 * k, 4, C[1], fa);
  p.ring(0, -34, 24 * k, 2.5, C[2], fa);
  bladeStroke(p, [-96, 46], [-18, -44], [94, 30], ease(u * 1.35), Math.max(0, u - 0.42), 26, C[0], C[1], C[2], fa);
  bladeStroke(p, [-92, 26], [10, -24], [92, 46], ease(u * 1.2), Math.max(0, u - 0.46), 16, C[1], C[2], WHITE, fa);
  if (u > 0.32) {
    const e = ease((u - 0.32) / 0.68);
    shockRing(p, 0, 36, 22 + 74 * e, 8 + 26 * e, 6, C[1], fa);
    burst(p, 10, 12, e, C, fa, h, 1.3);
  }
}
