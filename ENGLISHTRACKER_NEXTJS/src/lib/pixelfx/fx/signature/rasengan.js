// Hand-drawn: a ball of whirling chakra held in the palm, thrust into the target and bursting into a spiral (Rasengan).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Rasengan", desc: "A glowing sphere spun by four counter-rotating arcs grows in the palm, drives forward, and unwinds in a wide spiral.", tags: ["signature", "sphere", "spiral", "impact", "one-shot"], size: [200, 130], origin: [100, 70], duration: 0.9, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 123 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), R = 5 + 14 * ease(Math.min(1, u / 0.35)), x = -28 + 28 * ease(Math.min(1, Math.max(0, (u - 0.3) / 0.2)));
  if (u < 0.62) { p.glow(x, 0, R * 2.2, C[3], 0.55); p.disc(x, 0, R, C[2], 1); for (let i = 0; i < 4; i++) p.arc(x, 0, R * (0.9 - i * 0.17), 2, t * (i % 2 ? -22 : 22) + i, t * (i % 2 ? -22 : 22) + i + 3.8, i % 2 ? C[3] : C[4], 0.95); p.disc(x, 0, R * 0.22, WHITE, 1); }
  const s = (u - 0.5) / 0.5;
  if (s > 0) { const e = ease(s); for (let j = 0; j < 3; j++) { let px = 0, py = 0; for (let i = 1; i <= 36 * e; i++) { const an = i * 0.3 + j * 2.1, d = 3 + i * 1.5, xx = Math.cos(an) * d, yy = Math.sin(an) * d * 0.7; p.beam(px, py, xx, yy, 3, j === 0 ? C[3] : C[2], (1 - i / 40) * fa); px = xx; py = yy; } } shockRing(p, 0, 0, 8 + 48 * e, 6 + 30 * e, 2, C[3], (1 - s) * fa); burst(p, 0, 0, e, C, fa, h, 1.1); }
}
