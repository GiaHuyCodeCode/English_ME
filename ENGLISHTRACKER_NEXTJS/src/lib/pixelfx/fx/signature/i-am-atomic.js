// Cid Kagenou (Shadow): I AM ATOMIC — concentric violet-cyan magic rings expand, collapse to a black singularity, then detonate an atomic pillar.
import { WHITE, hex } from "../../core/index.js";
import { rnd, ease, fade, shockRing, rays } from "./_sig.js";

export const meta = {
  name: "I am atomic",
  desc: "Concentric violet runes sweep outward, collapse into a silent core, and erupt into an atomic pillar of light.",
  tags: ["signature", "arcane", "void", "ultimate", "one-shot"],
  size: [260, 150],
  origin: [130, 96],
  duration: 1.15,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { seed: 203 },
};

const C = [hex("#1e1038"), hex("#6d28d9"), hex("#a855f7"), hex("#67e8f9"), WHITE];

export function draw(p, t, o) {
  const h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1);

  // 0..0.42: Expanding magic circles & inward charge
  if (u < 0.48) {
    const k = ease(u / 0.45);
    shockRing(p, 0, 6, 18 + 68 * k, 6 + 20 * k, 2.2, C[2], (1 - k * 0.4) * 0.9);
    shockRing(p, 0, 6, 10 + 42 * k, 4 + 12 * k, 1.6, C[3], (1 - k * 0.3));
    const r = 28 * (1 - k);
    p.glow(0, -14, 16 + 18 * k, C[2], 0.6);
    p.disc(0, -14, 4 + 5 * (1 - k), C[0], 1);
    p.ring(0, -14, Math.max(2, r), 2, C[3], 0.9);
  }

  // 0.48..1.0: Atomic pillar & shockwave
  if (u >= 0.46) {
    const e = ease((u - 0.46) / 0.54);
    const w = 32 * (1 - e * 0.25);
    p.glow(0, -30, 68 * (1 - e * 0.25), C[2], 0.7 * fa);
    p.beam(0, 16, 0, -96, w * 1.5, C[1], 0.65 * fa);
    p.beam(0, 16, 0, -96, w, C[2], 0.9 * fa);
    p.beam(0, 16, 0, -96, w * 0.42, C[3], fa);
    p.beam(0, 16, 0, -96, w * 0.2, WHITE, fa);
    shockRing(p, 0, 12, 16 + 96 * e, 5 + 26 * e, 3.5, C[3], fa);
    rays(p, 0, -14, 12, 8, 52 * e, 0.16, u * 1.5, C[4], fa * 0.85);
    for (let i = 0; i < 18; i++) {
      const an = h(i) * 6.28, d = (12 + 74 * e * (0.4 + h(i + 4)));
      p.dot(Math.cos(an) * d, -14 + Math.sin(an) * d * 0.7, i % 2 ? C[3] : WHITE, fa);
    }
  }
}
