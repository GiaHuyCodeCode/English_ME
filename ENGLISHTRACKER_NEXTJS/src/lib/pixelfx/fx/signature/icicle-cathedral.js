// Hand-drawn: Emilia's Ice Flower Cathedral erupts towering crystalline spires & Puck's sparkling frost halo.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Icicle cathedral", desc: "Crystalline ice spires erupt into a glowing frost cathedral crowned by a shimmering spirit halo.", tags: ["signature", "ice", "crystal", "cathedral", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 401 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.38));
  p.glow(0, -10, 46 * k, C[1], 0.7 * fa);
  const spires = [[-64, 52], [-34, 78], [0, 98], [34, 78], [64, 52]];
  for (let i = 0; i < spires.length; i++) {
    const [sx, sh] = spires[i], ht = sh * k;
    p.tri(sx - 15, 48, sx + 15, 48, sx, 48 - ht, C[0], 0.9 * fa);
    p.tri(sx - 10, 48, sx + 10, 48, sx, 50 - ht, C[1], fa);
    p.tri(sx - 4, 48, sx + 4, 48, sx, 54 - ht, C[2], fa);
    p.beam(sx, 48, sx, 52 - ht, 2, WHITE, fa);
  }
  rays(p, 0, -28, 6, 4, 34 * k, 0.16, u * 1.4, C[2], fa);
  if (u > 0.34) {
    const e = ease((u - 0.34) / 0.66);
    shockRing(p, 0, 38, 18 + 68 * e, 8 + 22 * e, 5.5, C[1], fa);
    burst(p, 0, -12, e, C, fa, h, 1.25);
  }
}
