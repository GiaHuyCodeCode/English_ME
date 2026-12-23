// Hand-drawn: Rin Tohsaka's 5-element gems orbit and detonate into a prismatic crimson-gold Jeweled Sword Zelretch beam.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Jewel zelretch", desc: "Five faceted elemental jewels orbit and detonate into a prismatic crimson-gold ether sword beam.", tags: ["signature", "jewel", "magic", "beam", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 424 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.32));
  for (let i = 0; i < 5; i++) {
    const an = (i / 5) * 6.2832 + u * 3.0, r = 36 * k;
    const gx = -44 + Math.cos(an) * r * 0.5, gy = Math.sin(an) * r;
    p.tri(gx, gy - 9, gx + 7, gy, gx, gy + 9, C[1], fa);
    p.tri(gx, gy - 9, gx - 7, gy, gx, gy + 9, C[2], fa);
    p.disc(gx, gy, 2.5, WHITE, fa);
  }
  if (u > 0.26) {
    const e = ease((u - 0.26) / 0.74), reach = -46 + 154 * Math.min(1, e * 1.65);
    p.beam(-48, 0, reach, 0, 30 * (1 - e * 0.2), C[0], 0.88 * fa);
    p.beam(-48, 0, reach, 0, 20 * (1 - e * 0.2), C[1], fa);
    p.beam(-48, 0, reach, 0, 11 * (1 - e * 0.2), C[2], fa);
    p.beam(-48, 0, reach, 0, 4.5, WHITE, fa);
    shockRing(p, 48, 0, 14 + 38 * e, 24 + 40 * e, 5.5, C[1], fa);
    burst(p, 48, 0, e, C, fa, h, 1.3);
  }
}
