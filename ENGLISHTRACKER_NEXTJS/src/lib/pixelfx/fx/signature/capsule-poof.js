// Hand-drawn: a capsule is clicked and thrown; a big round cloud pops open and a machine unfolds out of the smoke (Capsule Corp).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Capsule poof", desc: "A small capsule arcs through the air, pops into a fat puff of cloud and a cannon unfolds in the smoke, firing a bolt.", tags: ["signature", "gadget", "smoke", "cannon", "impact", "one-shot"], size: [220, 140], origin: [110, 76], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 203 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), th = ease(Math.min(1, u / 0.25)), pop = ease(Math.min(1, Math.max(0, (u - 0.22) / 0.2)));
  if (u < 0.26) { const x = -50 + 50 * th, y = -30 * Math.sin(th * 3.14); p.ellipse(x, y, 5, 3, C[3], 1); p.rect(x - 1, y - 3, 3, 6, C[1], 1); p.rect(x - 5, y - 1, 5, 2, C[4], 1); for (let i = 1; i < 6; i++) p.dot(x - i * 5, y + (i * 1.5), C[3], 0.5); }
  if (u > 0.22) { for (let i = 0; i < 14; i++) { const an = h(i) * 6.28, d = (8 + 22 * h(i + 3)) * pop, r = (8 + 9 * h(i + 5)) * pop * (1 - 0.5 * ease(Math.max(0, (u - 0.6) / 0.4))); p.disc(Math.cos(an) * d, -4 + Math.sin(an) * d * 0.7, r, i % 2 ? C[3] : C[4], 0.9 * fa); }
    const un = ease(Math.min(1, Math.max(0, (u - 0.38) / 0.25))); p.rect(-14 * un, -2, 28 * un, 10 * un, C[1], fa); p.rect(-14 * un, -2, 28 * un, 3 * un, C[2], fa); p.beam(8 * un, 2, 30 * un, 0, 6 * un, C[2], fa); p.disc(-8 * un, 10 * un, 3.5 * un, C[0], fa); p.disc(8 * un, 10 * un, 3.5 * un, C[0], fa); }
  if (u > 0.62) { const e = ease((u - 0.62) / 0.38), x = 30 + 70 * e; p.beam(30, 0, x, 0, 6 * (1 - e) + 2, C[2], (1 - e * 0.5) * fa); p.beam(30, 0, x, 0, 2, WHITE, fa); burst(p, x, 0, e, C, fa, h, 0.9); }
}
