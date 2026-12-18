// Hand-drawn: all the aura squeezed into one hand, a fist as tall as the target, and "Rock!" comes down (Jajanken: Rock, Paper, Scissors).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Jajanken", desc: "Aura streams into a point, swells into a giant glowing fist with four finger lobes and a thumb, and slams down; shock rings and speed lines spread from the blow.",
  tags: ["signature", "fist", "aura", "impact", "ultimate", "one-shot"], size: [200, 140], origin: [100, 74], duration: 1.0, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 63 },
};

function fist(p, x, y, s, C, a, edge) {
  p.rect(x - 11 * s, y - 6 * s, 22 * s, 20 * s, edge, a); p.rect(x - 9 * s, y - 4 * s, 18 * s, 16 * s, C[2], a);
  for (let i = 0; i < 4; i++) { const fx = x - 8.2 * s + i * 5.5 * s; p.disc(fx, y - 7 * s, 3.5 * s, edge, a); p.disc(fx, y - 7 * s, 2.7 * s, C[3], a); }
  p.ellipse(x - 12 * s, y + 4 * s, 4 * s, 2.6 * s, edge, a); p.ellipse(x - 12 * s, y + 4 * s, 3.1 * s, 2 * s, C[3], a);
  p.rect(x - 8 * s, y - 2 * s, 16 * s, 2 * s, C[1], a * 0.6); p.rect(x - 8 * s, y + 3 * s, 16 * s, 1.4 * s, C[1], a * 0.6);
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  if (u < 0.35) { const k = u / 0.35; for (let i = 0; i < 14; i++) { const an = h(i) * 6.28, d = 64 * (1 - k) + 6, dd = d + 12; p.line(Math.cos(an) * d, -50 + Math.sin(an) * d * 0.6, Math.cos(an) * dd, -50 + Math.sin(an) * dd * 0.6, C[3], 0.3 + 0.7 * k); } p.glow(0, -50, 8 + 14 * k, WHITE, 0.6 * k); }
  const grow = ease(Math.min(1, Math.max(0, (u - 0.18) / 0.22))), fall = ease(Math.min(1, Math.max(0, (u - 0.4) / 0.14)));
  if (u > 0.18 && u < 0.78) {
    const y = -50 + fall * 56, S = 0.4 + 2.1 * grow;
    for (let k = 1; k < 4; k++) fist(p, 0, y - k * 7 * fall, S, C, 0.15 * (4 - k) * fa, C[0]);
    p.glow(0, y, 40 * S, C[3], 0.35 * fa); fist(p, 0, y, S, C, fa, C[1]);
  }
  const s = (u - 0.52) / 0.48;
  if (s > 0) {
    const e = ease(s); p.glow(0, 12, 30 + 50 * (1 - s), WHITE, 0.8 * (1 - s));
    shockRing(p, 0, 22, 10 + 84 * e, 4 + 12 * e, 3, C[3], (1 - s) * fa); shockRing(p, 0, 22, 6 + 54 * e, 3 + 8 * e, 2, WHITE, (1 - s) * fa);
    for (let i = 0; i < 12; i++) { const an = -3.14 + (i / 11) * 3.14, d0 = 20 + 20 * e; p.line(Math.cos(an) * d0, 12 + Math.sin(an) * d0 * 0.8, Math.cos(an) * (d0 + 20), 12 + Math.sin(an) * (d0 + 20) * 0.8, C[3], (1 - s) * fa); }
  }
}
