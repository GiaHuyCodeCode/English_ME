// Hand-drawn: Fern's Lightspeed Zoltraak fires 5 parallel violet-white soul-tracking beams punching through a hexagonal shield.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Soul track volley", desc: "Five rapid-fire violet Zoltraak beams blast in parallel from a glowing hexagonal mana barrier.", tags: ["signature", "arcane", "beam", "barrage", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.9, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 421 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1);
  const k = ease(Math.min(1, u / 0.24));
  shockRing(p, -64, 0, 16 * k, 46 * k, 7, C[0], fa);
  shockRing(p, -64, 0, 14 * k, 44 * k, 4, C[1], fa);
  const ys = [-34, -17, 0, 17, 34];
  for (let i = 0; i < ys.length; i++) {
    const delay = i * 0.05;
    if (u > 0.14 + delay) {
      const e = ease(Math.min(1, (u - 0.14 - delay) / 0.55)), reach = -62 + 168 * e;
      p.beam(-64, ys[i], reach, ys[i], 14, C[0], 0.85 * fa);
      p.beam(-64, ys[i], reach, ys[i], 9, C[1], fa);
      p.beam(-64, ys[i], reach, ys[i], 4.5, C[2], fa);
      p.beam(-64, ys[i], reach, ys[i], 2, WHITE, fa);
    }
  }
  if (u > 0.36) burst(p, 56, 0, (u - 0.36) / 0.64, C, fa, h, 1.25);
}
