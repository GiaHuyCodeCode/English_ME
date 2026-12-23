// Hand-drawn: Homura Akemi's silver hourglass buckler spins backward halting time before unleashing a violet-crimson ribbon bow volley.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Chrono shield", desc: "A glowing violet hourglass shield halts time while firing a piercing crimson-silver arrow of fate.", tags: ["signature", "time", "shield", "bow", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 410 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.32)), r = 38 * k;
  p.ring(-36, 0, r, 8, C[0], 0.9 * fa);
  p.ring(-36, 0, r, 4.5, C[1], fa);
  p.tri(-36 - 16 * k, -22 * k, -36 + 16 * k, -22 * k, -36, 0, C[2], fa);
  p.tri(-36 - 16 * k, 22 * k, -36 + 16 * k, 22 * k, -36, 0, C[1], fa);
  if (u > 0.28) {
    const e = ease((u - 0.28) / 0.72), tip = -32 + 136 * Math.min(1, e * 1.6);
    p.beam(-36, 0, tip, 0, 22 * (1 - e * 0.25), C[0], 0.85 * fa);
    p.beam(-36, 0, tip, 0, 14 * (1 - e * 0.25), C[1], fa);
    p.beam(-36, 0, tip, 0, 7, C[2], fa);
    p.beam(-36, 0, tip, 0, 3, WHITE, fa);
    shockRing(p, 48, 0, 14 + 38 * e, 22 + 38 * e, 5, C[1], fa);
    burst(p, 48, 0, e, C, fa, h, 1.25);
  }
}
