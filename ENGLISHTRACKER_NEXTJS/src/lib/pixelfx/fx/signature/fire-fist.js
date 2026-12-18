// Hand-drawn: a fist of fire thrown forward, fingers and all, a long plume of flame behind it (Fire Fist: Hiken).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, PAL5 } from "./_sig.js";

export const meta = {
  name: "Fire fist", desc: "A blazing fist with four knuckle lobes flies out of the hero's hand trailing a thick tapering plume, and bursts on the target in a cross of flame.",
  tags: ["signature", "fire", "projectile", "fist", "directional", "one-shot"], size: [260, 110], origin: [14, 55], duration: 0.85, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 23, reach: 150 }, 
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), reach = o.reach;
  const f = Math.min(1, u / 0.6), x = 6 + ease(f) * (reach - 22), R = 6 + 12 * Math.min(1, u / 0.3);
  if (u < 0.64) {
    const L = 14 + 60 * Math.min(1, u / 0.3);
    for (let i = 0; i < 18; i++) {
      const s = i / 18, cx = x - s * L, w = R * (1 - s * 0.85) + 1, wob = Math.sin(t * 30 + i * 1.3) * 2.2 * s;
      p.ellipse(cx, wob, w * 1.15, w, s < 0.5 ? C[3] : C[2], (1 - s * 0.7) * 0.95);
      if (s > 0.2 && i % 3 === 0) p.tri(cx, wob - w, cx - 4, wob - w - 8 - 8 * h(i), cx + 4, wob - w, C[3], 0.7 * (1 - s));
    }
    p.glow(x, 0, R * 2.8, C[3], 0.5);
    p.ellipse(x, 0, R * 1.1, R, C[2], 1); p.ellipse(x, 0, R * 0.8, R * 0.74, C[3], 1);
    for (let k = 0; k < 4; k++) { const fy = (k - 1.5) * R * 0.5; p.disc(x + R * 0.8, fy, R * 0.34, C[1], 1); p.disc(x + R * 0.82, fy, R * 0.26, C[3], 1); }
    p.ellipse(x - R * 0.2, R * 0.85, R * 0.3, R * 0.2, C[3], 1);
    p.disc(x - R * 0.1, 0, R * 0.4, WHITE, 1);
  } else {
    const s = ease((u - 0.64) / 0.36), X = reach - 6;
    p.glow(X, 0, 18 + 30 * s, C[3], 0.7 * (1 - s));
    rays(p, X, 0, 4, 4, 14 + 50 * s, 0.34, 0.785, C[3], (1 - s) * fa); rays(p, X, 0, 8, 4, 10 + 30 * s, 0.16, 0.39, C[2], (1 - s) * fa);
    p.ring(X, 0, 6 + 34 * s, 4, C[2], (1 - s) * fa);
    for (let i = 0; i < 12; i++) { const an = h(i) * 6.28, d = 8 + 40 * s * (0.4 + h(i + 2)); p.dot(X + Math.cos(an) * d, Math.sin(an) * d * 0.8 - 10 * s, i % 2 ? C[4] : C[3], (1 - s) * fa); }
  }
}
