// Hand-drawn: a hand-held blast spun like a drill, each turn throwing a wider ring of sparking explosions (Howitzer Impact, Explosion).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, PAL5 } from "./_sig.js";

export const meta = {
  name: "Howitzer impact", desc: "The hero spirals in with a corkscrew of small orange blasts, then the whole spiral detonates in a mushroom of fire, sparks and black smoke.",
  tags: ["signature", "explosion", "spiral", "impact", "one-shot"], size: [200, 140], origin: [100, 78], duration: 0.85, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 79 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.75, 1);
  if (u < 0.62) {
    const k = Math.min(1, u / 0.5);
    for (let i = 0; i < 18; i++) {
      const s = i / 18, an = s * 14 + t * 20, d = 4 + 52 * s * (0.4 + 0.6 * k), x = Math.cos(an) * d, y = -2 + Math.sin(an) * d * 0.6, r = 3 + 5 * (1 - s) * 0.4 + (u > 0.3 ? 2 : 0);
      if (s > k + 0.15) continue;
      p.glow(x, y, r * 2.6, C[3], 0.45); p.disc(x, y, r, C[2], 1); p.disc(x, y, r * 0.6, C[3], 1); p.dot(x, y, WHITE, 1);
    }
  }
  const b = (u - 0.55) / 0.45;
  if (b > 0) {
    const e = ease(b);
    p.glow(0, -4, 30 + 56 * e, C[3], 0.9 * (1 - b)); p.disc(0, -4, 28 * e + 4, C[2], 1 - b); p.disc(0, -4, 18 * e + 2, C[3], 1 - b); p.disc(0, -4, 8 * e, WHITE, 1 - b);
    for (let i = 0; i < 7; i++) { const an = -3.14 + i * 0.52, d = 22 + 30 * e, r = 8 + 10 * e * (0.6 + h(i)); p.disc(Math.cos(an) * d, -4 + Math.sin(an) * d * 0.9 - 10 * e, r, i % 2 ? C[2] : C[1], 0.8 * (1 - b)); }
    p.disc(0, -30 * e, 10 + 14 * e, C[0], 0.75 * fa); p.ellipse(0, -24 * e - 8, 22 + 22 * e, 9 + 8 * e, C[0], 0.65 * fa);
    rays(p, 0, -4, 12, 10, 16 + 54 * e, 0.12, 0.3, C[3], (1 - b) * fa);
    for (let i = 0; i < 20; i++) { const an = h(i) * 6.28, d = 12 + 62 * e * (0.4 + h(i + 5)); p.dot(Math.cos(an) * d, -4 + Math.sin(an) * d * 0.85, i % 2 ? C[4] : C[3], (1 - b) * fa); }
  }
}
