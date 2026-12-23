// Hand-drawn: Yamato's Thunder Bagua slams a divine wolf frost-lightning kanabo through a swirling Wano cloud ring.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Thunder bagua", desc: "A heavy kanabo frost-lightning smash charges forward through a glowing Wano divine cloud ring.", tags: ["signature", "ice", "lightning", "club", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.92, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 404 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1);
  const k = ease(Math.min(1, u / 0.3));
  p.ring(-26, -4, 36 * k, 8, C[0], 0.88 * fa);
  p.ring(-26, -4, 36 * k, 4.5, C[1], fa);
  const e = ease(Math.min(1, u * 1.45)), x = -80 + 180 * e;
  p.beam(-84, -4, x, -4, 30 * (1 - e * 0.2), C[0], 0.88 * fa);
  p.beam(-84, -4, x, -4, 20 * (1 - e * 0.2), C[1], fa);
  p.beam(-84, -4, x, -4, 10 * (1 - e * 0.2), C[2], fa);
  p.beam(-84, -4, x, -4, 4, WHITE, fa);
  bladeStroke(p, [-60, -44], [10, 0], [82, 42], e, Math.max(0, u - 0.4), 14, C[1], C[2], WHITE, fa);
  if (u > 0.3) {
    const b = ease((u - 0.3) / 0.7);
    shockRing(p, 48, -4, 14 + 42 * b, 24 + 44 * b, 6, C[1], fa);
    burst(p, 48, -4, b, C, fa, h, 1.35);
  }
}
