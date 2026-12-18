// Hand-drawn: the head swings in an infinity loop, gathering momentum, and then a fist comes out of the figure-eight like a cannonball (Dempsey Roll).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Dempsey roll", desc: "A traced figure-eight in motion lines swings the weight side to side, sweat flies off, and a fist smashes forward with a ring of impact.", tags: ["signature", "boxing", "punch", "loop", "impact", "one-shot"], size: [220, 130], origin: [110, 70], duration: 0.9, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 207 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), sw = Math.min(1, u / 0.5);
  if (u < 0.62) { let px, py; for (let i = 0; i <= 40; i++) { const s = (i / 40) * 6.28 * 1.3 * sw, x = Math.sin(s) * 30, y = Math.sin(s * 2) * 12, a = (i / 40); if (i) p.beam(px, py, x, y, 3.5 * a + 0.5, C[2], a * fa); px = x; py = y; } const hx = Math.sin(sw * 8.2) * 30, hy = Math.sin(sw * 16.4) * 12; p.disc(hx, hy, 6, C[3], fa); p.disc(hx, hy, 3.4, WHITE, fa); p.glow(hx, hy, 14, C[3], 0.4); for (let i = 0; i < 6; i++) { const ph = (u * 3 + h(i)) % 1, an = h(i + 2) * 6.28; p.dot(hx + Math.cos(an) * ph * 16, hy - 4 - ph * 10 + 8 * ph * ph, C[4], 1 - ph); } }
  const f = ease(Math.min(1, Math.max(0, (u - 0.52) / 0.18)));
  if (f > 0) { const x = -50 + 62 * f; for (let i = 0; i < 4; i++) p.beam(x - 40 - i * 8, -6 + i * 4, x - 4, (i - 1.5) * 1.2, 3 - i * 0.5, C[2], (1 - i / 4) * 0.6 * fa); p.disc(x, 0, 9, C[3], fa); p.disc(x + 3, 0, 6, C[4], fa); p.disc(x + 4, -1, 2, WHITE, fa); }
  if (u > 0.68) burst(p, 12, 0, ease((u - 0.68) / 0.32), C, fa, h, 1.2);
}
