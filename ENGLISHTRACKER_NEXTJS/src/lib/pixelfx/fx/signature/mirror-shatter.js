// Hand-drawn: the world is a perfect mirror and then it shatters; a hundred glass shards and a calm smile (Kyoka Suigetsu: Kanzen Saimin).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bez, PAL5 } from "./_sig.js";
export const meta = { name: "Mirror shatter", desc: "A tall pane of glass with a faint reflection of the hero flashes on, cracks in a star, and falls apart in shards.", tags: ["signature", "mirror", "illusion", "shatter", "one-shot"], size: [200, 150], origin: [100, 80], duration: 1.1, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 115 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.9, 1), k = ease(Math.min(1, u / 0.25));
  if (u < 0.5) { const a = k * (1 - Math.max(0, (u - 0.4) / 0.1)); p.poly([[-26, 36], [-30, -44], [26, -48], [30, 32]], C[1], 0.7 * a); p.poly([[-23, 33], [-26, -41], [23, -44], [26, 29]], C[3], 0.5 * a); p.beam(-14, -34, 16, 20, 2, WHITE, 0.7 * a); p.beam(-4, -42, 24, -6, 1.5, WHITE, 0.5 * a); p.ellipse(0, 0, 6, 14, C[2], 0.5 * a); }
  const c = ease(Math.min(1, Math.max(0, (u - 0.35) / 0.1)));
  if (u > 0.3 && u < 0.52) for (let i = 0; i < 9; i++) { const an = i * 0.7 + 0.3, L = 46 * c; p.line(0, -4, Math.cos(an) * L, -4 + Math.sin(an) * L, WHITE, 0.9); }
  const s = (u - 0.5) / 0.5;
  if (s > 0) { p.glow(0, -4, 30 * (1 - s) + 6, WHITE, 0.8 * (1 - s)); for (let i = 0; i < 38; i++) { const an = h(i) * 6.28, v = 14 + 70 * h(i + 9), x = Math.cos(an) * v * ease(s) * 0.9, y = -4 + Math.sin(an) * v * ease(s) * 0.7 + 50 * s * s * h(i + 3), r = 2 + 4 * h(i + 11), rot = h(i + 13) * 6 + s * 5; p.tri(x, y, x + Math.cos(rot) * r, y + Math.sin(rot) * r, x + Math.cos(rot + 2.2) * r * 0.8, y + Math.sin(rot + 2.2) * r * 0.8, i % 3 ? C[3] : C[4], (1 - s) * fa); } }
}
