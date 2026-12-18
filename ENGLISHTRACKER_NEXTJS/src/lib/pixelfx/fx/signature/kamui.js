// Hand-drawn: space folds into the eye and the target is pulled into a spiral hole that eats light (Kamui).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Kamui", desc: "A red eye-ringed vortex opens, bent bands of space wind into it, debris streams in and it snaps shut.", tags: ["signature", "vortex", "space", "ultimate", "one-shot"], size: [200, 140], origin: [100, 74], duration: 1.1, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 127 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1), op = ease(Math.min(1, u / 0.3)) * (1 - ease(Math.max(0, (u - 0.75) / 0.25)));
  p.glow(0, 0, 50 * op, C[1], 0.4 * fa);
  for (let j = 0; j < 4; j++) { let px = 0, py = 0; for (let i = 1; i <= 34; i++) { const an = i * 0.28 + j * 1.57 + t * 6, d = (2 + i * 1.2) * op, x = Math.cos(an) * d, y = Math.sin(an) * d * 0.8; p.beam(px, py, x, y, 4 - i * 0.08, j % 2 ? C[2] : C[3], (1 - i / 40) * fa); px = x; py = y; } }
  p.disc(0, 0, 9 * op, C[0], fa); p.ring(0, 0, 11 * op, 2, C[4], fa); for (let i = 0; i < 3; i++) { const an = i * 2.09 + t * 4; p.disc(Math.cos(an) * 7 * op, Math.sin(an) * 7 * op, 1.8, C[3], fa); }
  for (let i = 0; i < 16; i++) { const ph = (u * 1.4 + h(i)) % 1, an = h(i + 4) * 6.28 + ph * 5, d = 54 * (1 - ph); if (u > 0.2) p.rect(Math.cos(an) * d, Math.sin(an) * d * 0.8, 3 * (1 - ph) + 1, 2, i % 2 ? C[4] : C[3], ph * fa); }
  if (u > 0.78) shockRing(p, 0, 0, 4 + 44 * (u - 0.78) * 4.5, 3 + 26 * (u - 0.78) * 4.5, 2, WHITE, (1 - (u - 0.78) / 0.22) * fa);
}
