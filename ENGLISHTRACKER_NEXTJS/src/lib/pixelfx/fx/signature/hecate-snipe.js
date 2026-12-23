// Hand-drawn: Sinon's Hecate II locks a precision emerald-gold sniper reticle and fires a supersonic rail bullet with shock cones.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Hecate snipe", desc: "A precision sniper crosshair snaps shut before a supersonic bullet tears through twin Mach shock cones.", tags: ["signature", "sniper", "bullet", "tech", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.88, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 417 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1);
  const k = ease(Math.min(1, u / 0.28)), r = 42 - 14 * k;
  p.ring(36, 0, r, 6, C[0], 0.9 * fa);
  p.ring(36, 0, r, 3.5, C[1], fa);
  p.beam(36 - r - 12, 0, 36 + r + 12, 0, 2.5, C[2], fa);
  p.beam(36, -r - 12, 36, r + 12, 2.5, C[2], fa);
  if (u > 0.24) {
    const e = ease((u - 0.24) / 0.76), tip = -88 + 196 * Math.min(1, e * 1.8);
    p.beam(-92, 0, tip, 0, 20 * (1 - e * 0.25), C[0], 0.85 * fa);
    p.beam(-92, 0, tip, 0, 12 * (1 - e * 0.25), C[1], fa);
    p.beam(-92, 0, tip, 0, 5, C[2], fa);
    p.beam(-92, 0, tip, 0, 2.5, WHITE, fa);
    shockRing(p, -20, 0, 10 + 18 * e, 24 + 32 * e, 5, C[1], fa);
    shockRing(p, 36, 0, 12 + 30 * e, 22 + 38 * e, 5.5, C[2], fa);
    if (e > 0.2) burst(p, 44, 0, (e - 0.2) / 0.8, C, fa, h, 1.3);
  }
}
