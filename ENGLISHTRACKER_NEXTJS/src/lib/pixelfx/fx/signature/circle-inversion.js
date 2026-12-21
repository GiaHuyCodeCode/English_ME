// Desir Arman: Magic Circle Inversion — dual counter-rotating emerald-cyan spell circles invert and shatter outward.
import { WHITE, hex } from "../../core/index.js";
import { rnd, ease, fade, shockRing, rays } from "./_sig.js";

export const meta = {
  name: "Circle inversion",
  desc: "Two counter-rotating spell circles lock onto the target, invert polarity, and shatter into arcane shards.",
  tags: ["signature", "arcane", "ice", "one-shot"],
  size: [220, 140],
  origin: [110, 76],
  duration: 0.85,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { seed: 208 },
};

const C = [hex("#042f2e"), hex("#0d9488"), hex("#2dd4bf"), hex("#99f6e4"), WHITE];

export function draw(p, t, o) {
  const h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  const k = ease(Math.min(1, u / 0.45));

  // Dual counter-rotating rings
  p.glow(0, -6, 36 * k, C[2], 0.5 * fa);
  shockRing(p, 0, -6, 34 * k, 34 * k, 2.2, C[2], fa);
  shockRing(p, 0, -6, 22 * k, 22 * k, 1.8, C[3], fa);
  for (let i = 0; i < 6; i++) {
    const a1 = u * 5 + (i * Math.PI) / 3;
    const a2 = -u * 6 + (i * Math.PI) / 3;
    p.dot(Math.cos(a1) * 34 * k, -6 + Math.sin(a1) * 34 * k, WHITE, fa);
    p.dot(Math.cos(a2) * 22 * k, -6 + Math.sin(a2) * 22 * k, C[3], fa);
  }

  // Polarity inversion burst at 0.45
  if (u > 0.45) {
    const e = ease((u - 0.45) / 0.55);
    rays(p, 0, -6, 8, 6, 44 * e, 0.18, u * 2, C[3], fa);
    for (let i = 0; i < 12; i++) {
      const an = h(i) * 6.28, d = 8 + 40 * e;
      p.tri(Math.cos(an) * d, -6 + Math.sin(an) * d, Math.cos(an) * (d + 6), -6 + Math.sin(an) * (d + 6), Math.cos(an + 0.15) * (d + 2), -6 + Math.sin(an + 0.15) * (d + 2), WHITE, fa);
    }
  }
}
