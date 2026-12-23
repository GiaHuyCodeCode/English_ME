// Hand-drawn: Tsunade's Byakugo diamond seal ignites and delivers an earth-shattering emerald-gold shockwave punch.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, rays, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Byakugo impact", desc: "A glowing diamond Hundred Healings seal flares before an earth-shattering emerald shockwave punch lands.", tags: ["signature", "fist", "heal", "impact", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 406 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.3)), d = 26 * k;
  p.tri(0, -40 - d, d * 0.65, -40, 0, -40 + d, C[0], fa);
  p.tri(0, -40 - d, -d * 0.65, -40, 0, -40 + d, C[1], fa);
  p.tri(0, -40 - d * 0.6, d * 0.35, -40, 0, -40 + d * 0.6, C[2], fa);
  if (u > 0.24) {
    const e = ease((u - 0.24) / 0.76);
    p.glow(0, 6, 52 * (1 - e * 0.2), C[1], 0.8 * fa);
    rays(p, 0, 6, 10, 8, 66 * e, 0.18, 0.2, C[1], fa);
    rays(p, 0, 6, 10, 4, 48 * e, 0.1, 0.2, C[2], fa);
    shockRing(p, 0, 14, 18 + 76 * e, 10 + 38 * e, 7, C[0], fa);
    shockRing(p, 0, 14, 16 + 72 * e, 9 + 36 * e, 4, C[1], fa);
    shockRing(p, 0, 14, 12 + 64 * e, 7 + 30 * e, 2, WHITE, fa);
    burst(p, 0, 6, e, C, fa, h, 1.35);
  }
}
