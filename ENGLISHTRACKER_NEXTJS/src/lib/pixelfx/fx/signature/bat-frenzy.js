// Hand-drawn: a crimson eye opens in a storm of bats, red lightning cracks round the noble, and the Frenzy burst tears everything (Noblesse: Soul Weapon / Frenzy).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Bat frenzy", desc: "A swarm of small bats circles up and inward, a vertical-slit red eye opens at the centre, red lightning cracks out and a pressure ring blasts.", tags: ["signature", "bats", "lightning", "noble", "one-shot"], size: [220, 150], origin: [110, 80], duration: 1.1, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 221 } };
function bat(p, x, y, s, c, a, f) { const fl = Math.sin(f) * 0.6; p.ellipse(x, y, 2 * s, 2.4 * s, c, a); for (const sd of [-1, 1]) p.poly([[x, y - s], [x + sd * 7 * s, y - 5 * s * (0.5 + fl)], [x + sd * 9 * s, y + 1 * s], [x + sd * 5 * s, y + 0.5 * s], [x + sd * 3 * s, y + 3 * s]], c, a); p.tri(x - s, y - 2 * s, x - 1.6 * s, y - 4 * s, x - 0.2 * s, y - 2 * s, c, a); p.tri(x + s, y - 2 * s, x + 1.6 * s, y - 4 * s, x + 0.2 * s, y - 2 * s, c, a); }
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1), k = ease(Math.min(1, u / 0.5));
  for (let i = 0; i < 18; i++) { const an = h(i) * 6.28 + t * (2 + h(i + 1) * 3), d = (14 + 50 * h(i + 3)) * (1 - 0.5 * k) + 8 * Math.sin(t * 3 + i), y = Math.sin(an) * d * 0.6 - 8; bat(p, Math.cos(an) * d, y, 1.2, C[0], fa, t * 22 + i); }
  const e = ease(Math.min(1, Math.max(0, (u - 0.3) / 0.25)));
  if (e > 0) { p.glow(0, -8, 24 * e, C[2], 0.5 * fa); p.ellipse(0, -8, 14 * e, 7 * e, C[2], fa); p.ellipse(0, -8, 11 * e, 5 * e, C[4], fa); p.ellipse(0, -8, 2.4, 6 * e, C[0], fa); }
  if (u > 0.5) { const s = ease((u - 0.5) / 0.5); for (let i = 0; i < 8; i++) { const an = i * 0.785 + 0.2; let px = 0, py = -8; for (let j = 1; j <= 6 * s; j++) { const d = j * 10, x = Math.cos(an) * d + (h(i * 7 + j) - 0.5) * 8, y = -8 + Math.sin(an) * d * 0.7 + (h(i * 7 + j + 3) - 0.5) * 8; p.beam(px, py, x, y, 2, C[2], 0.6 * (1 - s) * fa); p.line(px, py, x, y, WHITE, (1 - s) * fa); px = x; py = y; } } shockRing(p, 0, -8, 10 + 70 * s, 6 + 40 * s, 3, C[3], (1 - s) * fa); burst(p, 0, -8, s, C, fa * 0.7, h, 1.1); }
}
