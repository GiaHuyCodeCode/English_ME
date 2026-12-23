// Hand-drawn: Misaka Mikoto's Coin Railgun flips a sparking arcade coin and blasts a hyper-thick cobalt-orange electromagnetic rail beam.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Coin railgun", desc: "A spinning coin ignites twin electromagnetic coils and blasts a hyper-thick orange-blue railgun beam.", tags: ["signature", "lightning", "railgun", "beam", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.92, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 431 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  if (u < 0.34) {
    const k = ease(u / 0.28);
    p.disc(-66, -34 * Math.sin(k * 3.14), 8, C[2], fa);
    p.ring(-66, 0, 24 * k, 5, C[1], fa);
  }
  if (u > 0.22) {
    const e = ease((u - 0.22) / 0.78), reach = -68 + 178 * Math.min(1, e * 1.75);
    p.beam(-70, 0, reach, 0, 34 * (1 - e * 0.22), C[0], 0.9 * fa);
    p.beam(-70, 0, reach, 0, 24 * (1 - e * 0.22), C[1], fa);
    p.beam(-70, 0, reach, 0, 13 * (1 - e * 0.2), C[2], fa);
    p.beam(-70, 0, reach, 0, 5, WHITE, fa);
    for (const rx of [-36, 4, 44]) shockRing(p, rx, 0, 10 + 14 * e, 24 + 32 * e, 5, C[2], fa);
    if (e > 0.22) burst(p, 58, 0, (e - 0.22) / 0.78, C, fa, h, 1.35);
  }
}
