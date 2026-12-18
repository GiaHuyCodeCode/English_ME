// Hand-drawn: a blue slime swells over the target, swallows it in a wet gulp and a ripple runs out as it is analysed (Predator, Great Sage).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Predator", desc: "A glossy slime blob drops over the target stretching up into a hood, closes with a gulp, bubbles rise, data glyphs flicker across it and a ripple spreads.",
  tags: ["signature", "slime", "devour", "drop", "impact", "one-shot"], size: [180, 140], origin: [90, 82], duration: 1.0, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 81 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  const drop = ease(Math.min(1, u / 0.3)), close = ease(Math.min(1, Math.max(0, (u - 0.28) / 0.22))), W = 34 + 10 * (1 - close) + 4 * Math.sin(t * 14) * (u > 0.5 ? 1 : 0), Hh = (62 - 26 * close) * drop, base = 14;
  const top = base - Hh * (0.4 + 0.6 * (1 - Math.max(0, 1 - drop * 1.2)));
  p.ellipse(0, base - 1, W + 6, 7, C[1], 0.6 * fa);
  p.poly([[-W, base], [-W * 0.85, base - Hh * 0.55], [-W * 0.4, base - Hh * 0.92], [0, base - Hh], [W * 0.4, base - Hh * 0.92], [W * 0.85, base - Hh * 0.55], [W, base]], C[1], 0.95 * fa);
  p.poly([[-W * 0.82, base], [-W * 0.7, base - Hh * 0.55], [-W * 0.34, base - Hh * 0.84], [0, base - Hh * 0.9], [W * 0.34, base - Hh * 0.84], [W * 0.7, base - Hh * 0.55], [W * 0.82, base]], C[2], fa);
  p.ellipse(-W * 0.3, base - Hh * 0.62, 5, 8, C[3], 0.9 * fa); p.dot(-W * 0.3 - 1, base - Hh * 0.7, WHITE, fa);
  p.ellipse(0, base, W * 0.98, 5, C[2], fa);
  for (let i = 0; i < 9; i++) { const ph = (u * 1.4 + h(i)) % 1, bx = (h(i + 3) - 0.5) * W * 1.3, by = base - ph * Hh * 0.9; if (u > 0.3) { p.ring(bx, by, 2 + 3 * h(i + 7), 1, C[4], (1 - ph) * fa); } }
  if (u > 0.5) for (let i = 0; i < 6; i++) { const gx = -W * 0.5 + (i * 7) % (W), gy = base - Hh * 0.7 + ((i * 11) % 24); if (Math.floor(t * 16 + i) % 3) p.rect(gx, gy, 3, 1, C[4], 0.8 * fa); }
  const s = (u - 0.5) / 0.5;
  if (s > 0) { const e = ease(s); shockRing(p, 0, base, 18 + 70 * e, 4 + 12 * e, 2, C[3], (1 - s) * fa); p.glow(0, base - 16, 28 + 14 * e, C[3], 0.4 * (1 - s)); }
}
