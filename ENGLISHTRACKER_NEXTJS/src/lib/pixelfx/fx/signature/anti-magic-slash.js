// Hand-drawn: five black-iron swords with no magic in them, a rough X-cut that eats the spell in its path (Black Asta: Anti-Magic Black Slash).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Anti-magic slash", desc: "A black-and-white X cut with a ragged, magic-eating edge, white sparks flying and a demon-sword shock to finish.", tags: ["signature", "slash", "x-cut", "anti-magic", "one-shot"], size: [220, 140], origin: [110, 74], duration: 0.8, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 181 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.74, 1), a = ease(Math.min(1, u / 0.2)), b = ease(Math.min(1, Math.max(0, (u - 0.18) / 0.2))), r = Math.max(0, (u - 0.4) / 0.4);
  p.glow(0, 0, 44 * a, C[0], 0.6 * fa);
  bladeStroke(p, [-64, -50], [0, 0], [64, 52], a, r, 16, C[0], C[0], C[4], fa); bladeStroke(p, [64, -50], [4, -2], [-62, 52], b, r, 16, C[0], C[0], WHITE, fa);
  for (let i = 0; i < 22; i++) { const s = (i + 1) / 23, side = i % 2 ? 1 : -1, x = side * (-64 + 128 * s) * (side > 0 ? 1 : -1) * 1, y = -50 + 102 * s, j = (h(i) - 0.5) * 8; if (s < a) p.tri(side * (-64 + 128 * s) + j, y, side * (-64 + 128 * s) + j + 5, y + 3, side * (-64 + 128 * s) + j, y + 7, C[0], 0.9 * fa); }
  if (u > 0.28) { const e = ease((u - 0.28) / 0.72); burst(p, 0, 0, e, C, fa, h, 1.1); for (let i = 0; i < 18; i++) { const an = h(i) * 6.28, d = 6 + 50 * e; p.dot(Math.cos(an) * d, Math.sin(an) * d * 0.8, WHITE, (1 - e) * fa); } }
}
