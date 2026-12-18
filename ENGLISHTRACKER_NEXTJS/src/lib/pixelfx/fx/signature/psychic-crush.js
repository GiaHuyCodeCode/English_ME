// Hand-drawn: a green-white telekinetic sphere lifts rubble and clamps it into a ball, then squeezes (Tatsumaki's levitation).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Psychic crush", desc: "Rocks float into an orbit around a glowing field, the field shrinks into a tight crushing ball, the ring snaps outward.", tags: ["signature", "psychic", "orbit", "crush", "one-shot"], size: [200, 140], origin: [100, 74], duration: 1.05, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 151 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1), sq = ease(Math.min(1, Math.max(0, (u - 0.4) / 0.25))), R = 34 - 24 * sq;
  p.glow(0, 0, R * 1.8, C[2], 0.3 * fa); p.ring(0, 0, R, 2, C[3], fa * ease(Math.min(1, u / 0.2))); p.ring(0, 0, R * 0.8, 1, C[4], 0.6 * fa);
  for (let i = 0; i < 14; i++) { const an = h(i) * 6.28 + t * (2 + h(i + 2) * 3) * (i % 2 ? 1 : -1), d = (R * (0.4 + 0.8 * h(i + 4))), r = 3 + 3 * h(i + 6), x = Math.cos(an) * d, y = Math.sin(an) * d * 0.7 - 4 * Math.sin(t * 4 + i); p.poly([[x - r, y], [x, y - r], [x + r, y + 1], [x + r * 0.4, y + r]], i % 2 ? C[1] : C[2], fa); p.dot(x, y - 1, C[4], fa); }
  p.disc(0, 0, 4 + 5 * sq, C[3], fa * sq); p.disc(0, 0, 2 + 2 * sq, WHITE, fa * sq);
  const s = (u - 0.72) / 0.28; if (s > 0) { const e = ease(s); shockRing(p, 0, 0, 10 + 70 * e, 6 + 44 * e, 3, C[3], (1 - s) * fa); burst(p, 0, 0, e, C, fa, h, 1.1); }
}
