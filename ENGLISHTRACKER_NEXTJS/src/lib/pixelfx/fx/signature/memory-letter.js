// Hand-drawn: Violet Evergarden's luminous emerald-gold letters and silver feathers swirl in an elegant vortex around the target.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Memory letter",
  desc: "Luminous parchment envelopes and emerald-gold ribbon arcs swirl into a graceful storm of light.",
  tags: ["signature", "letter", "ribbon", "light", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 303 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.4));
  p.glow(0, 0, 42 * k, C[1], 0.7 * fa);
  bladeStroke(p, [-88, 28], [-12, -48], [86, 18], ease(u * 1.3), Math.max(0, u - 0.4), 16, C[0], C[1], C[2], fa);
  bladeStroke(p, [88, -26], [10, 48], [-86, -16], ease(u * 1.2), Math.max(0, u - 0.45), 14, C[1], C[2], WHITE, 0.95 * fa);
  for (let i = 0; i < 8; i++) {
    const an = (i / 8) * 6.2832 + u * 2.6, d = 16 + 48 * ease(u);
    const ex = Math.cos(an) * d, ey = Math.sin(an) * d * 0.62;
    p.rect(ex - 7, ey - 5, 14, 10, C[1], fa);
    p.rect(ex - 5, ey - 3, 10, 6, C[3], fa);
    p.disc(ex, ey, 2.2, C[2], fa);
  }
  if (u > 0.4) {
    const e = ease((u - 0.4) / 0.6);
    shockRing(p, 0, 0, 14 + 54 * e, 10 + 36 * e, 5, C[1], fa);
    burst(p, 0, 0, e, C, fa, h, 1.15);
  }
}
