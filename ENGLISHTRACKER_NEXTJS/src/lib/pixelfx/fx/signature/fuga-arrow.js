// Sukuna's Fuga (Open): draws a blazing black-crimson fire arrow from the hero's hands and detonates a furnace pillar on impact.
import { WHITE, hex } from "../../core/index.js";
import { rnd, ease, fade, burst, rays } from "./_sig.js";

export const meta = {
  name: "Fuga arrow",
  desc: "Cursed flames compress into a bow and fire arrow that pierces across and erupts into a blazing furnace pillar.",
  tags: ["signature", "fire", "projectile", "curse", "one-shot"],
  size: [280, 128],
  origin: [52, 76],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { seed: 201, reach: 150 },
};

const C = [hex("#1f0509"), hex("#991b1b"), hex("#f97316"), hex("#fde047"), WHITE];

export function draw(p, t, o) {
  const h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1), reach = o.reach || 150;

  // 0..0.34: draw fire bow & compress furnace arrow
  if (u < 0.38) {
    const k = ease(u / 0.34);
    p.glow(0, -10, 14 + 18 * k, C[2], 0.65);
    p.arc(2, -10, 18, 2.5, -1.25, 1.25, C[3], k);
    p.line(-4, -27, -4, 7, C[4], 0.8 * k);
    p.beam(-4, -10, 18 * k, -10, 3.5, C[2], k);
    p.beam(-2, -10, 16 * k, -10, 1.5, C[4], k);
    for (let i = 0; i < 8; i++) {
      const an = h(i) * 6.28 + u * 8, d = (18 - 14 * k);
      p.dot(Math.cos(an) * d, -10 + Math.sin(an) * d, C[3], k);
    }
  }

  // 0.30..0.55: blazing arrow streaks to target
  if (u >= 0.3 && u < 0.56) {
    const f = ease((u - 0.3) / 0.24), ax = f * (reach - 18);
    p.beam(Math.max(0, ax - 42), -10, ax, -10, 7, C[1], 0.7);
    p.beam(Math.max(0, ax - 32), -10, ax + 4, -10, 3.5, C[3], 1);
    p.beam(Math.max(0, ax - 24), -10, ax + 6, -10, 1.5, WHITE, 1);
    p.tri(ax + 10, -10, ax, -15, ax, -5, C[4], 1);
  }

  // 0.50..1.0: furnace pillar eruption
  if (u >= 0.5) {
    const e = ease((u - 0.5) / 0.5), tx = reach - 14;
    const hgt = 78 * Math.sin(Math.min(1, e * 1.4) * Math.PI * 0.65);
    p.glow(tx, -24, 44 * (1 - e * 0.3), C[2], 0.6 * fa);
    p.beam(tx, 14, tx, 14 - hgt, 26 * (1 - e * 0.35), C[1], 0.8 * fa);
    p.beam(tx, 14, tx, 14 - hgt * 0.92, 16 * (1 - e * 0.35), C[2], 0.95 * fa);
    p.beam(tx, 14, tx, 14 - hgt * 0.82, 7 * (1 - e * 0.35), C[4], fa);
    rays(p, tx, 10, 10, 6, 36 * e, 0.22, u * 2, C[3], fa * 0.9);
    burst(p, tx, -10, e, C, fa, h, 1.15);
  }
}
