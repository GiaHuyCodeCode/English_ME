// Hand-drawn: Mai Sakurajima's Quantum Paradox phases twin glowing mirror frames and slices through with crescent moonlight arcs.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Quantum paradox", desc: "Twin overlapping timeline frames phase apart as shimmering blue-violet crescent arcs slice through.", tags: ["signature", "quantum", "mirror", "moon", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 409 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.34)), off = 14 * k;
  p.ring(-off, -6, 38 * k, 6, C[0], 0.85 * fa);
  p.ring(-off, -6, 38 * k, 3.5, C[1], fa);
  p.ring(off, 6, 38 * k, 6, C[1], 0.85 * fa);
  p.ring(off, 6, 38 * k, 3, C[2], fa);
  bladeStroke(p, [-90, 34], [0, -50], [90, 34], ease(u * 1.35), Math.max(0, u - 0.4), 18, C[0], C[1], WHITE, fa);
  if (u > 0.34) {
    const e = ease((u - 0.34) / 0.66);
    shockRing(p, 0, 0, 16 + 64 * e, 12 + 44 * e, 5, C[1], fa);
    burst(p, 0, 0, e, C, fa, h, 1.2);
  }
}
