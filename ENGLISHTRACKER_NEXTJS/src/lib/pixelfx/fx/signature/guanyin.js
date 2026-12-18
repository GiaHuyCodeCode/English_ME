// Hand-drawn: a golden guardian rises out of the air behind the old master, a thousand hands and one palm that strikes (100-Type Guanyin Bodhisattva).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Guanyin", desc: "A colossal golden figure with a halo of rays and a fan of many arms appears over the arena, its great palm swings down in an arc of light and the ground flashes.",
  tags: ["signature", "spirit", "palm", "giant", "ultimate", "one-shot"], size: [240, 170], origin: [120, 100], duration: 1.3, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 95 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1), rise = ease(Math.min(1, u / 0.3));
  const cy = -24;
  p.glow(0, cy, 64 * rise, C[3], 0.32 * rise * fa);
  rays(p, 0, cy - 8, 24, 22 * rise, 44 * rise, 0.06, t * 0.8, C[3], 0.55 * rise * fa); p.ring(0, cy - 8, 22 * rise, 2, C[4], 0.9 * rise * fa);
  p.ellipse(0, cy + 14 * rise, 20 * rise, 30 * rise, C[1], 0.9 * rise * fa); p.ellipse(0, cy + 12 * rise, 16 * rise, 26 * rise, C[2], 0.9 * rise * fa);
  p.disc(0, cy - 10 * rise, 11 * rise, C[3], rise * fa); p.disc(0, cy - 8 * rise, 8 * rise, C[4], rise * fa); p.tri(-6 * rise, cy - 20 * rise, 6 * rise, cy - 20 * rise, 0, cy - 28 * rise, C[3], rise * fa);
  p.rect(-5 * rise, cy - 11 * rise, 3 * rise, 1.2, C[0], rise * fa); p.rect(2 * rise, cy - 11 * rise, 3 * rise, 1.2, C[0], rise * fa);
  for (let i = 0; i < 12; i++) { const side = i % 2 ? 1 : -1, row = Math.floor(i / 2), k = ease(Math.min(1, Math.max(0, (u - 0.1 - i * 0.015) / 0.25))), an = -1.25 + row * 0.42, L = (22 + row * 2) * k, x = side * Math.cos(an) * L * 1.2, y = cy + 6 + Math.sin(an) * L * 0.9; p.beam(side * 12, cy + 4, x, y, 4, C[2], 0.9 * rise * fa); p.disc(x, y, 3.4, C[3], rise * fa); p.dot(x, y, WHITE, rise * fa); }
  const sw = ease(Math.min(1, Math.max(0, (u - 0.45) / 0.18)));
  if (u > 0.4) { const a0 = -2.4 + sw * 1.9, x = Math.cos(a0) * 40, y = cy + 6 + Math.sin(a0) * 40; for (let k = 4; k >= 0; k--) { const aa = a0 - k * 0.12, xx = Math.cos(aa) * 40, yy = cy + 6 + Math.sin(aa) * 40; p.disc(xx, yy, 13 - k, k ? C[2] : C[3], (k ? 0.22 : 1) * fa); } for (let f = 0; f < 4; f++) p.disc(x + (f - 1.5) * 5, y + 8, 3, C[4], fa); p.glow(x, y, 26, C[3], 0.5 * fa); }
  const s = (u - 0.62) / 0.38;
  if (s > 0) { const e = ease(s); p.glow(0, 4, 40 + 60 * e, WHITE, 0.85 * (1 - s)); shockRing(p, 0, 12, 10 + 62 * e, 5 + 14 * e, 3, C[3], (1 - s) * fa); p.ring(0, 6, 8 + 52 * e, 3, WHITE, (1 - s) * fa); for (let i = 0; i < 18; i++) { const an = h(i) * 6.28, d = 10 + 60 * e * (0.4 + h(i + 5)); p.dot(Math.cos(an) * d, 6 + Math.sin(an) * d * 0.6 - 10 * e, i % 2 ? C[4] : C[3], (1 - s) * fa); } }
}
