// Hand-drawn: Nezuko/Power's bursting crimson blood flames erupt as a blazing lotus ringed by jagged spikes and glowing ember petals.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Exploding blood",
  desc: "Crimson blood flames burst upward from the floor into a jagged lotus nova framed by glowing pink-red sparks.",
  tags: ["signature", "blood", "fire", "impact", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 0.95,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 314 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.35));
  p.glow(0, 4, 48 * k, C[2], 0.72 * fa);
  // Jagged crimson flame petals & blood spikes
  rays(p, 0, 16, 12, 8 * k, 52 * k, 0.24, -1.57, C[1], fa);
  rays(p, 0, 16, 10, 6 * k, 40 * k, 0.2, -1.57 + 0.31, C[3], fa);
  rays(p, 0, 16, 8, 4 * k, 26 * k, 0.16, -1.57 + 0.15, WHITE, fa);
  for (let i = 0; i < 8; i++) {
    const sx = (i - 3.5) * 18 * k, sh = (24 + 28 * h(i)) * k;
    p.tri(sx - 5, 38, sx + 5, 38, sx + (h(i + 5) - 0.5) * 10, 38 - sh, i % 2 ? C[2] : C[3], fa);
  }
  const e = ease(Math.max(0, (u - 0.2) / 0.8));
  shockRing(p, 0, 26, 16 + 70 * e, 8 + 22 * e, 4.5, C[3], fa);
  if (u > 0.32) burst(p, 0, 0, (u - 0.32) / 0.68, C, fa, h, 1.25);
}
