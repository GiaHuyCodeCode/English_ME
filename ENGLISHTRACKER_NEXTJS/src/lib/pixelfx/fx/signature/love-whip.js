// Hand-drawn 2-act signature (Kanroji Mitsuri — Love Breathing: Shivers of First Love):
// Act 1 (u < 0.56): Dual ribbon-blades lash and coil around the target in glowing pink-green loops.
// Act 2 (u >= 0.56): Radiant heart-shaped shockwave detonation with rays, double shockRing & rising hearts.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Love whip",
  desc: "A flexible blade ribbon lashes out in a glowing spiral, coils around the target, and erupts in a heart-shaped shockwave.",
  tags: ["signature", "whip", "ribbon", "heart", "one-shot"],
  size: [220, 140],
  origin: [110, 76],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 145 },
};

function heart(p, x, y, s, c, a) {
  p.disc(x - s * 0.5, y, s * 0.55, c, a);
  p.disc(x + s * 0.5, y, s * 0.55, c, a);
  p.tri(x - s, y + s * 0.2, x + s, y + s * 0.2, x, y + s * 1.3, c, a);
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  if (u < 0.56) {
    const k = ease(u / 0.56);
    p.glow(0, 0, 26 * k, C[3], 0.45 * k);
    for (let j = 0; j < 2; j++) {
      let px = -84, py = 38 - 12 * j;
      for (let i = 1; i <= 54 * k; i++) {
        const s = i / 54, an = s * 18 + j * 0.9, R = 8 + 26 * (1 - s) * (1 - s);
        const x = -84 + s * 84 + Math.cos(an) * R * 0.5, y = 38 - 38 * s + Math.sin(an) * R - 12 * j;
        const w = 4.6 * (1 - s * 0.55);
        p.beam(px, py, x, y, w + 2, C[1], 0.6 * fa);
        p.beam(px, py, x, y, w, j ? C[2] : C[3], fa);
        p.beam(px, py, x, y, 1.3, WHITE, 0.85 * fa);
        px = x; py = y;
      }
    }
  } else {
    const e = ease((u - 0.56) / 0.44);
    p.glow(0, 0, 30 + 48 * e, C[3], 0.85 * (1 - e * 0.8) * fa);
    heart(p, 0, -6, (10 + 18 * (1 - e * 0.5)), C[3], (1 - e * 0.7) * fa);
    heart(p, 0, -4, (6 + 10 * (1 - e * 0.6)), WHITE, (1 - e * 0.8) * fa);
    rays(p, 0, 0, 12, 6, 16 + 56 * e, 0.14, 0.3 + t * 1.5, C[4], (1 - e * 0.6) * fa);
    shockRing(p, 0, 12, 10 + 68 * e, 4 + 8 * e, 2.5, C[3], (1 - e * 0.5) * fa);
    burst(p, 0, 0, e, C, fa * 0.85, h, 1.0);
    for (let i = 0; i < 9; i++) {
      const ph = (e * 1.15 + h(i)) % 1;
      heart(p, (h(i + 3) - 0.5) * 68, 8 - ph * 58, 3 + 3.2 * h(i + 6), i % 2 ? C[3] : C[4], (1 - ph) * fa);
    }
  }
}
