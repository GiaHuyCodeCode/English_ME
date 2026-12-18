// Hand-drawn: a flirt, a pin pulled, and the whole room is one fireball ringed with smaller chain-blasts (Bomb Devil: Explosive Kiss).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, rays, PAL5 } from "./_sig.js";
export const meta = { name: "Bomb kiss", desc: "A small glowing pin-light, a heart-shaped puff, then a ring of nine staggered blasts closes into a mushroom cloud.", tags: ["signature", "explosion", "chain", "impact", "one-shot"], size: [220, 150], origin: [110, 92], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 159 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  if (u < 0.3) { const k = u / 0.3; p.glow(0, -6, 6 + 8 * k, C[3], 0.8); p.disc(-3, -8, 3, C[3], 1 - k * 0.5); p.disc(3, -8, 3, C[3], 1 - k * 0.5); p.tri(-6, -7, 6, -7, 0, 2, C[3], 1 - k * 0.5); p.dot(0, -6, WHITE, 1); }
  for (let i = 0; i < 9; i++) { const st = 0.2 + i * 0.04, k = (u - st) / 0.3; if (k < 0 || k > 1) continue; const an = i * 0.698, d = 22 + 6 * (i % 2), x = Math.cos(an) * d, y = -6 + Math.sin(an) * d * 0.7, r = 6 + 6 * ease(k); p.glow(x, y, r * 2, C[3], 0.5 * (1 - k)); p.disc(x, y, r, C[2], 1 - k * 0.6); p.disc(x, y, r * 0.55, C[3], 1 - k * 0.5); p.disc(x, y, r * 0.25, WHITE, 1 - k); }
  const b = (u - 0.55) / 0.45;
  if (b > 0) { const e = ease(b); p.glow(0, -6, 30 + 40 * e, C[3], 0.9 * (1 - b)); p.disc(0, -6, 22 * e + 3, C[2], 1 - b); p.disc(0, -6, 14 * e, C[3], 1 - b); p.disc(0, -6, 6 * e, WHITE, 1 - b); p.disc(0, -30 * e - 6, 14 * e, C[0], 0.7 * fa); p.ellipse(0, -26 * e - 8, 24 * e, 9 * e, C[1], 0.6 * fa); shockRing(p, 0, 10, 10 + 70 * e, 3 + 14 * e, 2.5, C[3], (1 - b) * fa); rays(p, 0, -6, 12, 8, 14 + 40 * e, 0.12, 0.2, C[3], (1 - b) * fa); }
}
