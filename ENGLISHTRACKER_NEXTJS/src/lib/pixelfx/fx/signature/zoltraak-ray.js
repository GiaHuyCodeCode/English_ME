// Hand-drawn: Frieren/Fern's Zoltraak lines up triple geometric hexagonal magic circles and fires a piercing arcane soul-tracking lance.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Zoltraak ray",
  desc: "Three stacked hexagonal mana arrays lock in line and blast a blinding, ultra-thick piercing magic beam with starlight rings.",
  tags: ["signature", "arcane", "beam", "magic", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 0.95,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 311 },
};

function hexRing(p, cx, cy, rx, ry, w, c, a) {
  let prev = null;
  for (let i = 0; i <= 6; i++) {
    const an = (i / 6) * 6.2832 - 1.57;
    const q = [cx + Math.cos(an) * rx, cy + Math.sin(an) * ry];
    if (prev) p.beam(prev[0], prev[1], q[0], q[1], w, c, a);
    prev = q;
  }
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.28));
  const xs = [-76, -42, -8];
  for (let i = 0; i < xs.length; i++) {
    const r = (28 - i * 4) * k;
    hexRing(p, xs[i], -2, r * 0.44, r, 7, C[0], 0.9 * fa);
    hexRing(p, xs[i], -2, r * 0.44, r, 4.5, C[1], fa);
    hexRing(p, xs[i], -2, r * 0.3, r * 0.72, 2.5, C[2], fa);
  }
  if (u > 0.24) {
    const e = ease((u - 0.24) / 0.76), reach = -78 + 188 * Math.min(1, e * 1.75);
    p.glow(-76, -2, 32, C[1], 0.8 * fa);
    p.beam(-78, -2, reach, -2, 30 * (1 - e * 0.25), C[0], 0.85 * fa);
    p.beam(-78, -2, reach, -2, 21 * (1 - e * 0.25), C[1], fa);
    p.beam(-78, -2, reach, -2, 11 * (1 - e * 0.22), C[2], fa);
    p.beam(-78, -2, reach, -2, 4.5, WHITE, fa);
    shockRing(p, -20, -2, 12 + 20 * e, 26 + 36 * e, 5.5, C[1], fa);
    shockRing(p, -20, -2, 10 + 18 * e, 24 + 34 * e, 2.5, C[2], fa);
    if (e > 0.25) burst(p, 58, -2, (e - 0.25) / 0.75, C, fa, h, 1.3);
  }
}
