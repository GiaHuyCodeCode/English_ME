// Hand-drawn: a little sun is pressed into the target and bursts from the inside out (Dai Enkai: Entei).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Entei", desc: "Flames spiral into a blazing sphere that sinks onto the target, its skin cracks with white light, then it erupts in tongues of fire and drifting fireflies.",
  tags: ["signature", "fire", "orb", "explosion", "ultimate", "one-shot"], size: [150, 100], origin: [75, 50], duration: 1.25, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 308 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.86, 1), grow = ease(u / 0.34), y = -26 * (1 - ease((u - 0.26) / 0.18)) - 2, blow = (u - 0.52) / 0.42;
  const R = 6 + 18 * grow, tick = Math.floor(t * 15);
  if (blow < 0.12) {
    p.glow(0, y, R + 26, C[3], 0.55); for (let i = 0; i < 16; i++) { const an = (i / 16) * 6.28 + t * 3, L = R + 4 + 9 * h(i + tick); p.tri(Math.cos(an - 0.2) * R, y + Math.sin(an - 0.2) * R, Math.cos(an + 0.2) * R, y + Math.sin(an + 0.2) * R, Math.cos(an + 0.16) * L, y + Math.sin(an + 0.16) * L, i % 2 ? C[2] : C[3], 1); }
    p.disc(0, y, R, C[2], 1); p.disc(-1, y - 1, R * 0.84, C[3], 1); p.disc(-2, y - 2, R * 0.5, WHITE, 1);
    for (let i = 0; i < 5; i++) { const an = i * 1.26 + 0.4 + t; p.arc(Math.cos(an) * R * 0.45, y + Math.sin(an) * R * 0.45, R * 0.42, 1.6, an, an + 2.2, C[1], 1); }
    if (u < 0.34) for (let i = 0; i < 14; i++) { const k = (u * 3.2 + h(i)) % 1, an = h(i + 8) * 6.28 + k * 3, d = 46 * (1 - k) + R; p.disc(Math.cos(an) * d, y + Math.sin(an) * d * 0.7, 1 + k * 1.4, i % 2 ? C[3] : C[2], k); }
    if (u > 0.4) for (let i = 0; i < 7; i++) { const an = i * 0.9 + 0.2; p.line(0, y, Math.cos(an) * R, y + Math.sin(an) * R, WHITE, ease((u - 0.4) / 0.1)); }
  }
  if (blow > 0) {
    const e = ease(blow), b = fa * fade(blow, 0.35, 1);
    p.glow(0, -2, 74, C[3], 0.9 * (1 - e)); p.disc(0, -2, 26 * (1 - e) + 2, WHITE, b);
    for (let i = 0; i < 14; i++) { const an = (i / 14) * 6.28 + 0.2, L = 18 + 30 * e * (0.6 + 0.6 * h(i)), w = 7 * (1 - 0.7 * e), bx = Math.cos(an), by = Math.sin(an) * 0.8; p.tri(bx * 8 - by * w, by * 8 + bx * w - 2, bx * 8 + by * w, by * 8 - bx * w - 2, bx * L, by * L - 2 - 8 * e, i % 2 ? C[2] : C[3], b); p.tri(bx * 6 - by * w * 0.5, by * 6 + bx * w * 0.5 - 2, bx * 6 + by * w * 0.5, by * 6 - bx * w * 0.5 - 2, bx * L * 0.66, by * L * 0.66 - 2 - 6 * e, C[4], b); }
    p.ring(0, -2, 10 + 40 * e, 3, C[3], b);
    for (let i = 0; i < 20; i++) { const an = h(i + 40) * 6.28, d = 8 + 40 * e * h(i + 60); p.dot(Math.cos(an) * d + 2 * Math.sin(t * 6 + i), Math.sin(an) * d * 0.7 - 22 * blow * h(i + 9), i % 2 ? C[4] : C[3], fa * (0.5 + 0.5 * Math.sin(t * 14 + i))); }
  }
}
