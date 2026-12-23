// Hand-drawn: Keqing/Misaka zips through a zigzagging constellation of 5 electric starlight slashes that converge in a thunderclap.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Stellar thunder",
  desc: "High-speed violet-gold lightning zigzags etch a star constellation before detonating in a blinding thunderclap.",
  tags: ["signature", "lightning", "speed", "slash", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 0.9,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 310 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1);
  const pts = [[-74, -36], [56, -44], [-58, 38], [68, 28], [-12, -50], [18, 44]];
  const segs = Math.floor(ease(Math.min(1, u / 0.52)) * (pts.length - 1));
  for (let i = 0; i < segs; i++) {
    const a = pts[i], b = pts[i + 1];
    p.beam(a[0], a[1], b[0], b[1], 14, C[0], 0.85 * fa);
    p.beam(a[0], a[1], b[0], b[1], 9, C[1], fa);
    p.beam(a[0], a[1], b[0], b[1], 4.5, C[2], fa);
    p.beam(a[0], a[1], b[0], b[1], 2, WHITE, fa);
  }
  if (u > 0.36) {
    const e = ease((u - 0.36) / 0.64);
    p.beam(-92, 0, 92, 0, 22 * (1 - e * 0.3), C[0], 0.85 * fa);
    p.beam(-92, 0, 92, 0, 14 * (1 - e * 0.3), C[1], fa);
    p.beam(-92, 0, 92, 0, 7 * (1 - e * 0.25), C[2], fa);
    p.beam(-92, 0, 92, 0, 3, WHITE, fa);
    shockRing(p, 0, 0, 16 + 56 * e, 16 + 56 * e, 5, C[1], fa);
    burst(p, 0, 0, e, C, fa, h, 1.3);
  }
}
