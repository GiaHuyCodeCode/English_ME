// Hand-drawn: Haruno Sakura's Cherry Blossom Clash cracks the earth with a blazing magenta-pink shockwave and a swirling cherry petal cyclone.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Cherry clash", desc: "A monstrous chakra punch shatters the ground, launching a blazing magenta-pink cherry blossom cyclone.", tags: ["signature", "fist", "petal", "impact", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 419 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const e = ease(Math.min(1, u * 1.3));
  p.glow(0, 16, 46 * e, C[1], 0.78 * fa);
  rays(p, 0, 28, 7, 7, 64 * e, 0.16, -1.57, C[0], fa);
  rays(p, 0, 28, 7, 4, 52 * e, 0.1, -1.57, C[1], fa);
  shockRing(p, 0, 34, 20 + 76 * e, 8 + 26 * e, 6.5, C[0], fa);
  shockRing(p, 0, 34, 18 + 72 * e, 7 + 24 * e, 3.5, C[1], fa);
  // 14 swirling cherry blossom petals spiraling upward in a cyclone
  for (let i = 0; i < 14; i++) {
    const phase = (i / 14) * 6.2832 + u * 5.2;
    const rise = 32 - (16 + 76 * ((i / 14) * 0.6 + e * 0.7));
    const rad = 16 + (34 - rise * 0.45) * 0.75;
    const px = Math.cos(phase) * rad, py = rise + Math.sin(phase) * 10;
    p.ellipse(px, py, 7, 4, i % 3 === 0 ? C[2] : C[1], fa);
    p.ellipse(px - 1, py - 1, 3, 2, WHITE, 0.9 * fa);
  }
  if (u > 0.22) burst(p, 0, 16, (u - 0.22) / 0.78, C, fa, h, 1.3);
}
