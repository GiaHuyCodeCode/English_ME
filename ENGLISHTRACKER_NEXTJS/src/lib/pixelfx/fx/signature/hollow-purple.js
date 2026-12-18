// Hand-drawn: a blue and a red sphere drift together, collide in white, and a purple void swallows the ground it crosses (Hollow Technique: Purple). Its colours are fixed: they are the technique.
import { WHITE, hex } from "../../core/index.js";
import { rnd, ease, fade } from "./_sig.js";

export const meta = {
  name: "Hollow purple", desc: "Blue and red orbs swirl in from both sides, merge in a white flash into a purple sphere with a black heart, which erases a widening band of the arena as it flies on.",
  tags: ["signature", "orb", "void", "directional", "ultimate", "one-shot"], size: [310, 110], origin: [64, 55], duration: 1.25, loop: false, fps: 30, bg: "dark",
  options: { seed: 17, reach: 150 },
};

const BLUE = [hex("#0b2a7a"), hex("#2f6bff"), hex("#8fd0ff"), hex("#e8f6ff")], RED = [hex("#6a0a14"), hex("#ff3b3b"), hex("#ff9d86"), hex("#fff0ea")], PUR = [hex("#12012b"), hex("#6a1bd6"), hex("#b36bff"), hex("#f0d8ff")];

function orb(p, x, y, r, C, t, a) {
  p.glow(x, y, r * 2.4, C[2], 0.45 * a);
  p.disc(x, y, r, C[1], a); p.disc(x, y, r * 0.72, C[2], a); p.disc(x, y, r * 0.38, C[3], a);
  for (let i = 0; i < 3; i++) { const an = t * 12 + i * 2.094; p.arc(x, y, r * 1.22, 2, an, an + 1.2, C[3], 0.9 * a); }
}

export function draw(p, t, o) {
  const h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.86, 1), reach = o.reach;
  if (u < 0.34) {
    const k = ease(u / 0.34), sep = 44 * (1 - k), r = 8 + 3 * k;
    for (let i = 0; i < 10; i++) { const ph = (u * 4 + h(i)) % 1; p.dot(6 - sep * 0.5 - ph * 10, 2 + (h(i + 3) - 0.5) * 14, BLUE[2], 1 - ph); p.dot(6 + sep * 0.5 + ph * 10, 2 + (h(i + 6) - 0.5) * 14, RED[2], 1 - ph); }
    orb(p, 6 - sep + Math.sin(u * 30) * 1.5, -sep * 0.25, r, BLUE, t, 1);
    orb(p, 6 + sep, sep * 0.25, r, RED, t, 1);
  }
  const m = (u - 0.32) / 0.1;
  if (m > 0 && m < 1) { p.glow(6, 0, 20 + 38 * ease(m), WHITE, 0.9 * (1 - m * 0.4)); p.disc(6, 0, 10 * (1 - m * 0.5), WHITE, 1); }
  if (u > 0.4) {
    const f = ease(Math.min(1, (u - 0.4) / 0.5)), cx = 6 + f * (reach - 24), R = 16 + 6 * Math.min(1, (u - 0.4) / 0.15);
    const band = (u - 0.46) / 0.54;
    if (band > 0) {
      const w = 10 + 26 * Math.min(1, band * 1.6);
      p.ellipse(cx - 34, 0, 40 + 30 * band, w, PUR[0], 0.55 * fa);
      for (let i = 0; i < 26; i++) { const ph = (u * 2.4 + h(i)) % 1, d = h(i + 7) * 90; p.dot(cx - d, (h(i + 2) - 0.5) * w * 1.9, i % 3 ? PUR[2] : PUR[3], (1 - ph) * 0.9 * fa); }
    }
    p.glow(cx, 0, R * 2.8, PUR[2], 0.5 * fa);
    p.disc(cx, 0, R + 3, PUR[2], fa); p.disc(cx, 0, R, PUR[1], fa); p.disc(cx, 0, R * 0.56, PUR[0], fa);
    for (let i = 0; i < 4; i++) { const an = t * 9 + i * 1.571; p.arc(cx, 0, R + 3, 3, an, an + 1.1, PUR[3], fa); p.arc(cx, 0, R * 0.7, 2, -an, -an + 0.9, PUR[2], fa); }
    p.ring(cx, 0, R + 9 + 6 * Math.sin(t * 14), 1.5, PUR[2], 0.55 * fa);
  }
}
