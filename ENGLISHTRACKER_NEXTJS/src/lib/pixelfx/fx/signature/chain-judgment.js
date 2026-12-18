// Hand-drawn: nine chains shoot out of a nail-like hand and bind the target in a lattice, a heart-shaped pendant lowered on them (Judgment Chain, Chain Jail, Emperor Time).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Chain judgment", desc: "Nine beaded chains whip in from every side and lock into a diamond lattice around the target, a gold pendant swings to the centre and a ring of light seals it.",
  tags: ["signature", "chain", "bind", "impact", "one-shot"], size: [220, 140], origin: [110, 72], duration: 1.0, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 91 },
};

function chain(p, x0, y0, x1, y1, k, C, a, wob) {
  const N = 12;
  for (let i = 0; i < N * k; i++) { const s = i / N, x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s + Math.sin(s * 6 + wob) * 3 * (1 - k * 0.8); p.ring(x, y, i % 2 ? 2.4 : 1.8, 1, i % 2 ? C[3] : C[2], a); }
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  for (let i = 0; i < 9; i++) {
    const an = -3.14 + i * 0.785 - 0.4, x0 = Math.cos(an) * 104, y0 = Math.sin(an) * 62, k = ease(Math.min(1, Math.max(0, (u - 0.04 - i * 0.03) / 0.3))), tx = Math.cos(an + 0.5) * 30, ty = Math.sin(an + 0.5) * 22;
    chain(p, x0, y0, tx, ty, k, C, fa, t * 14 + i);
    if (k >= 1) p.disc(tx, ty, 2, C[4], fa);
  }
  const lat = ease(Math.min(1, Math.max(0, (u - 0.35) / 0.25)));
  if (lat > 0) for (const s of [-1, 1]) for (let j = -2; j <= 2; j++) { const y = j * 14; p.line(-34 * lat, y - 8 * s * lat, 34 * lat, y + 8 * s * lat, C[3], 0.55 * fa); }
  const pen = ease(Math.min(1, Math.max(0, (u - 0.5) / 0.2)));
  if (pen > 0) { const y = -52 + 52 * pen; p.line(0, -62, 0, y, C[3], fa); p.disc(-3, y, 5, C[4], fa); p.disc(3, y, 5, C[4], fa); p.tri(-8, y + 1, 8, y + 1, 0, y + 12, C[4], fa); p.disc(0, y + 1, 2, C[1], fa); p.glow(0, y + 3, 16, C[3], 0.5 * fa); }
  const s = (u - 0.68) / 0.32;
  if (s > 0) { const e = ease(s); p.ring(0, 0, 8 + 56 * e, 3, WHITE, (1 - s) * fa); shockRing(p, 0, 0, 14 + 70 * e, 8 + 36 * e, 2, C[3], (1 - s) * fa); p.glow(0, 0, 30 + 30 * e, C[3], 0.6 * (1 - s)); }
}
