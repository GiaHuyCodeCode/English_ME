// Hand-drawn: a charged sphere in the hand, then a thick pulsing beam firing forward (Kamehameha, Final Flash, Galick Gun, Miku beam).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Ki beam", desc: "Sparks gather into a sphere at the hand, then a wide beam with a white core pulses forward and ends in a blast ring.",
  tags: ["signature", "beam", "ki", "directional", "one-shot"], size: [240, 100], origin: [10, 50], duration: 1.1, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 5, reach: 210 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), fa = fade(t, 0.9, 1.1), L = o.reach;
  const charge = Math.min(1, t / 0.3);
  const r = 3 + 7 * charge + (t > 0.3 ? 2 * Math.sin(t * 40) : 0);
  p.glow(0, 0, r * 3, C[3], 0.35 * fa);
  p.disc(0, 0, r, C[2]); p.disc(0, 0, r * 0.65, C[3]); p.disc(0, 0, r * 0.35, WHITE);
  if (t < 0.3) for (let i = 0; i < 10; i++) {
    const ph = (t * 3 + h(i)) % 1, a = h(i + 3) * 6.28, d = 30 * (1 - ph);
    p.dot(Math.cos(a) * d, Math.sin(a) * d * 0.7, C[4], ph);
  }
  if (t < 0.28) return;
  const len = Math.min(L, (t - 0.28) * 520), W = 11 + 3 * Math.sin(t * 36);
  p.beam(0, 0, len, 0, W + 8, C[1], 0.55 * fa);
  p.beam(0, 0, len, 0, W + 3, C[2], fa);
  p.beam(0, 0, len, 0, W * 0.7, C[3], fa);
  p.beam(0, 0, len, 0, W * 0.32, WHITE, fa);
  p.glowLine(0, 0, len, 0, W * 2.2, C[3], 0.35 * fa);
  for (let i = 0; i < 14; i++) {
    const x = ((t * 400 + i * 37) % Math.max(20, len)), y = (h(i) - 0.5) * W * 1.7;
    p.dot(x, y, i % 2 ? C[4] : WHITE, 0.8 * fa);
  }
  if (len >= L) {
    const s = ease((t - 0.28 - L / 520) / 0.3);
    p.ring(L, 0, 6 + 30 * s, 3, C[3], (1 - s) * fa);
    p.glow(L, 0, 30 + 20 * s, C[3], 0.5 * (1 - s * 0.5) * fa);
  }
}
