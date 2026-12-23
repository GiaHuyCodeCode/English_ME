// Hand-drawn: Boa Hancock's Mero Mero Mellow fires interlocking crimson-pink heart wave rings and a blazing Slave Arrow heart-tip volley.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Mero beam", desc: "Luminous rose-gold hearts and petrifying Slave Arrows surge across the arena in interlocking love waves.", tags: ["signature", "heart", "beam", "arrow", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 407 } };
function drawHeart(p, cx, cy, s, col, a) {
  p.disc(cx - s * 0.48, cy - s * 0.25, s * 0.56, col, a);
  p.disc(cx + s * 0.48, cy - s * 0.25, s * 0.56, col, a);
  p.tri(cx - s * 1.0, cy - s * 0.1, cx + s * 1.0, cy - s * 0.1, cx, cy + s * 1.05, col, a);
}
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const e = ease(Math.min(1, u * 1.35)), reach = -72 + 168 * e;
  p.beam(-76, 0, reach, 0, 20 * (1 - e * 0.2), C[0], 0.8 * fa);
  p.beam(-76, 0, reach, 0, 12 * (1 - e * 0.2), C[1], fa);
  p.beam(-76, 0, reach, 0, 5, C[2], fa);
  // Floating crimson-pink hearts pulsing along the Mero Mero wave
  for (let i = 0; i < 3; i++) {
    const hx = -48 + i * 44 * e, sc = 11 + i * 3;
    drawHeart(p, hx, 0, sc + 3, C[0], 0.9 * fa);
    drawHeart(p, hx, 0, sc, C[1], fa);
    drawHeart(p, hx, 0, sc * 0.55, C[2], fa);
    drawHeart(p, hx, -1, sc * 0.25, WHITE, fa);
  }
  // Petrifying Slave Arrows fanning out from the heart core
  for (const dy of [-28, 0, 28]) {
    const ax = -42 + 132 * e;
    p.beam(ax - 36, dy * 0.7, ax, dy, 6, C[1], 0.9 * fa);
    p.beam(ax - 32, dy * 0.7, ax, dy, 2.5, WHITE, fa);
    p.tri(ax + 12, dy, ax - 4, dy - 7, ax - 4, dy + 7, C[2], fa);
  }
  if (u > 0.34) {
    shockRing(p, 52, 0, 14 + 34 * e, 22 + 36 * e, 5, C[1], fa);
    burst(p, 52, 0, (u - 0.34) / 0.66, C, fa, h, 1.25);
  }
}
