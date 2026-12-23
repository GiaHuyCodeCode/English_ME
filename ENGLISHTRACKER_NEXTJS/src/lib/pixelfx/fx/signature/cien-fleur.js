// Hand-drawn: Nico Robin's Cien Fleur unfolds twin giant violet-rose petal wings and crushes the target in a blooming clutch.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Cien fleur", desc: "A storm of violet-rose petals unfolds into twin blooming wings before snapping shut in a clutch burst.", tags: ["signature", "petal", "wings", "nature", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 418 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.4));
  bladeStroke(p, [0, 16], [-56, -54], [-94, 8], k, 0, 22, C[0], C[1], C[2], fa);
  bladeStroke(p, [0, 16], [56, -54], [94, 8], k, 0, 22, C[0], C[1], C[2], fa);
  bladeStroke(p, [0, 16], [-44, -26], [-78, 32], k, 0, 14, C[1], C[2], WHITE, fa);
  bladeStroke(p, [0, 16], [44, -26], [78, 32], k, 0, 14, C[1], C[2], WHITE, fa);
  for (let i = 0; i < 10; i++) {
    const an = (i / 10) * 6.2832 + u * 2.4, d = 18 + 52 * ease(u);
    p.ellipse(Math.cos(an) * d, Math.sin(an) * d * 0.65, 6, 3.5, i % 2 ? C[1] : C[2], fa);
  }
  if (u > 0.36) {
    const e = ease((u - 0.36) / 0.64);
    shockRing(p, 0, 4, 16 + 64 * e, 10 + 34 * e, 5.5, C[1], fa);
    burst(p, 0, 4, e, C, fa, h, 1.25);
  }
}
