// Hand-drawn: Android 18's Deadly Destructo Disc spins a razor-sharp golden-cyan ki sawblade horizontally with blazing spark trails.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Destructo disc", desc: "A whirling razor-sharp ki sawblade disc slices horizontally across the arena leaving blazing energy rings.", tags: ["signature", "ki", "disc", "slash", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.9, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 416 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1);
  const e = ease(Math.min(1, u * 1.4)), dx = -68 + 136 * e;
  p.beam(-88, 0, dx, 0, 18, C[0], 0.75 * fa);
  p.beam(-88, 0, dx, 0, 10, C[1], 0.9 * fa);
  p.beam(-88, 0, dx, 0, 4, C[2], fa);
  shockRing(p, dx, 0, 44, 15, 9, C[0], fa);
  shockRing(p, dx, 0, 42, 13, 6, C[1], fa);
  shockRing(p, dx, 0, 34, 9, 4, C[2], fa);
  shockRing(p, dx, 0, 22, 6, 2.5, WHITE, fa);
  if (u > 0.34) burst(p, dx, 0, (u - 0.34) / 0.66, C, fa, h, 1.25);
}
