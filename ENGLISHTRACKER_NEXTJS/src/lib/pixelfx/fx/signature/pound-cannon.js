// Hand-drawn: a spinning three-bladed wheel of cutting wind that flies at the target and tears on impact (Hyakuhachi Pound Ho, 108 Pound Phoenix).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Pound cannon", desc: "A three-bladed pinwheel of wind spins forward with flat shock rings stacked behind it, then shreds apart on the target.",
  tags: ["signature", "slash", "projectile", "directional", "one-shot"], size: [250, 90], origin: [12, 45], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 9, reach: 160 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), reach = o.reach;
  const fly = Math.min(1, u / 0.62), cx = 8 + ease(fly) * (reach - 12), R = 9 + 17 * Math.min(1, u / 0.35);
  if (u < 0.66) {
    for (let i = 1; i <= 5; i++) {
      const x = cx - i * 11, k = (1 - i / 6) * 0.8;
      p.ring(x, 0, R * 0.9 + i, 2, C[2], k * 0.6); p.ellipse(x, 0, 3, R * (1.05 - i * 0.05), C[1], k * 0.25);
    }
    const spin = t * 22;
    p.glow(cx, 0, R * 2, C[3], 0.35);
    for (let b = 0; b < 3; b++) {
      const a0 = spin + b * 2.094;
      p.arc(cx, 0, R, (uu) => 9 * Math.sin(Math.PI * uu) + 0.5, a0, a0 + 1.95, (uu, v) => (v > 0.8 ? WHITE : v > 0.45 ? C[3] : C[2]), 1);
    }
    p.disc(cx, 0, 3, WHITE, 1);
    for (let i = 0; i < 8; i++) { const ph = (u * 3 + h(i)) % 1; p.dot(cx - 8 - ph * 36, (h(i + 4) - 0.5) * R * 2, i % 2 ? C[4] : C[3], 1 - ph); }
  } else {
    const s = ease((u - 0.62) / 0.38), X = reach - 4;
    for (let i = 0; i < 12; i++) {
      const an = i * 0.5236 + h(i) * 0.3, d = 6 + (22 + h(i + 3) * 26) * s, L = 8 + 10 * (1 - s);
      p.beam(X + Math.cos(an) * d, Math.sin(an) * d * 0.9, X + Math.cos(an) * (d + L), Math.sin(an) * (d + L) * 0.9, 2.5, i % 3 ? C[3] : C[4], (1 - s) * fa);
    }
    p.ring(X, 0, 8 + 34 * s, 3, C[3], (1 - s)); p.glow(X, 0, 14 + 24 * s, WHITE, 0.55 * (1 - s));
  }
}
