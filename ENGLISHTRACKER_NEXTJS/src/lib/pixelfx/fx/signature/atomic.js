// Hand-drawn: a hair-thin point of violet light grows into a wall of sky-wide violence (I Am Atomic).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, shockRing, rays, PAL5 } from "./_sig.js";

export const meta = {
  name: "Atomic", desc: "A tiny violet point hums, rings contract into it, then it explodes into a huge slash-shaped blast, a blinding disc and a ring that reaches the edge of the screen.",
  tags: ["signature", "slash", "blast", "ultimate", "one-shot"], size: [240, 150], origin: [120, 78], duration: 1.15, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 85 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  if (u < 0.42) { const k = u / 0.42; for (let r = 0; r < 3; r++) { const ph = (k * 1.6 + r * 0.33) % 1; p.ring(0, -4, 6 + 34 * (1 - ph), 1, C[3], ph * 0.9); } p.glow(0, -4, 4 + 10 * k, C[3], 0.6 + 0.4 * k); p.disc(0, -4, 1.6 + 1.4 * k, WHITE, 1); for (let i = 0; i < 8; i++) { const an = i * 0.785 + t * 6, d = 22 * (1 - ((k * 2 + i * 0.1) % 1)) + 3; p.dot(Math.cos(an) * d, -4 + Math.sin(an) * d * 0.7, C[4], 0.9); } }
  const b = (u - 0.42) / 0.58;
  if (b > 0) {
    const e = ease(Math.min(1, b * 1.6)), L = 110 * e, hw = 14 * (1 - b * 0.4);
    p.poly([[-L, 40 * e], [L, -40 * e], [L + 6, -40 * e + 5], [-L + 6, 40 * e + 5]], C[2], (1 - b * 0.7) * fa); p.poly([[-L, 40 * e - 3], [L, -40 * e - 3], [L, -40 * e + 3], [-L, 40 * e + 3]], C[3], fa); p.line(-L, 40 * e, L, -40 * e, WHITE, fa);
    p.glow(0, -4, 50 + 70 * e, C[3], 0.8 * (1 - b)); p.disc(0, -4, 26 * e * (1 - b * 0.6), C[3], 1 - b); p.disc(0, -4, 14 * e * (1 - b * 0.4), WHITE, 1 - b);
    rays(p, 0, -4, 14, 10, 20 + 90 * e, 0.1, 0.1, C[3], (1 - b) * fa); shockRing(p, 0, -4, 10 + 110 * e, 6 + 70 * e, 3, C[3], (1 - b) * fa); shockRing(p, 0, -4, 6 + 70 * e, 4 + 44 * e, 2, WHITE, (1 - b) * fa);
    for (let i = 0; i < 24; i++) { const an = h(i) * 6.28, d = 14 + 100 * e * (0.3 + h(i + 5)); p.dot(Math.cos(an) * d, -4 + Math.sin(an) * d * 0.7, i % 2 ? C[4] : C[3], (1 - b) * fa); }
  }
}
