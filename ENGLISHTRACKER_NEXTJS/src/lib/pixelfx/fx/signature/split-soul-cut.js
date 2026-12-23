// Hand-drawn: Maki Zenin's Split Soul Katana air-steps and cleaves a jagged emerald-white rift straight through the soul.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Split soul cut", desc: "A zero-cursed-energy air-step slash cleaves a razor-sharp emerald-white spirit rift across the screen.", tags: ["signature", "katana", "wind", "slash", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.9, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 433 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1);
  const e = ease(Math.min(1, u * 1.5));
  shockRing(p, -52, 22, 28 * e, 10 * e, 5, C[1], fa);
  bladeStroke(p, [-98, 46], [-8, -10], [98, -46], e, Math.max(0, u - 0.42), 28, C[0], C[1], C[2], fa);
  p.beam(-96, 44, 96, -44, 7 * (1 - e * 0.25), WHITE, fa);
  if (u > 0.3) {
    const b = ease((u - 0.3) / 0.7);
    shockRing(p, 0, 0, 18 + 64 * b, 14 + 44 * b, 6, C[1], fa);
    burst(p, 0, 0, b, C, fa, h, 1.35);
  }
}
