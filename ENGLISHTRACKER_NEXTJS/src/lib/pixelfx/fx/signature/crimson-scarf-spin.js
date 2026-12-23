// Hand-drawn: Mikasa Ackerman's ODM cyclone wraps twin steel blade slashes in a bold swirling crimson scarf ribbon.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Crimson scarf spin", desc: "Twin ODM steel blades carve a high-speed cyclone wrapped in a bold swirling crimson scarf ribbon.", tags: ["signature", "odm", "slash", "wind", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.9, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 432 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1);
  const e = ease(Math.min(1, u * 1.4));
  bladeStroke(p, [-94, -44], [0, 54], [94, -44], e, Math.max(0, u - 0.38), 24, C[0], C[1], C[2], fa);
  bladeStroke(p, [94, 44], [0, -54], [-94, 44], ease(Math.max(0, (u - 0.1) * 1.4)), Math.max(0, u - 0.44), 20, C[0], C[2], WHITE, fa);
  p.beam(-96, -24, 96, 24, 6, WHITE, 0.9 * fa);
  p.beam(-96, 24, 96, -24, 6, C[2], 0.9 * fa);
  if (u > 0.32) {
    const b = ease((u - 0.32) / 0.68);
    shockRing(p, 0, 0, 16 + 64 * b, 12 + 38 * b, 5.5, C[1], fa);
    burst(p, 0, 0, b, C, fa, h, 1.3);
  }
}
