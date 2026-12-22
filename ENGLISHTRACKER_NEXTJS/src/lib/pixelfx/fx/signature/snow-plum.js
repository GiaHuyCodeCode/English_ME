// Hand-drawn: snow falls, one plum petal touches the target, and frost leaps out of the spot (Plum Blossom under Snow).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Snow plum", desc: "A single five-petalled blossom drifts down through slow snow; where it lands a six-armed frost flower cracks open and white petals scatter.",
  tags: ["signature", "ice", "flower", "sword", "ultimate", "one-shot"], size: [150, 100], origin: [75, 50], duration: 1.3, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 309 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.86, 1), land = Math.min(1, u / 0.36), x = Math.sin(land * 7) * 13 * (1 - land), y = -44 * (1 - land);
  for (let i = 0; i < 22; i++) { const k = (u * 0.5 + h(i)) % 1; p.disc((h(i + 30) - 0.5) * 104 + Math.sin(t * 2 + i) * 3, -46 + 72 * k, i % 4 ? 0.4 : 1.2, i % 3 ? WHITE : C[3], fa * 0.9); }
  const bloom = (bx, by, r, rot, a) => { for (let i = 0; i < 5; i++) { const an = rot + i * 1.2566; p.disc(bx + Math.cos(an) * r * 0.62, by + Math.sin(an) * r * 0.62, r * 0.5, C[3], a); p.disc(bx + Math.cos(an) * r * 0.72, by + Math.sin(an) * r * 0.72, r * 0.3, WHITE, a); } p.disc(bx, by, r * 0.26, C[2], a); };
  const crack = (u - 0.42) / 0.16;
  if (crack > 0) {
    const e = ease(crack), a = fa * fade(u, 0.74, 0.98); p.glow(0, 0, 48, C[3], 0.7 * (1 - ease((u - 0.42) / 0.4)) + 0.15 * a);
    for (let i = 0; i < 6; i++) { const an = (i * Math.PI) / 3 - 1.5708, L = 37 * e, cx = Math.cos(an), sy = Math.sin(an) * 0.92; p.tri(-sy * 4.5, cx * 4.5, sy * 4.5, -cx * 4.5, cx * L, sy * L, C[2], a); p.beam(0, 0, cx * L * 0.92, sy * L * 0.92, 2.4, C[3], a); p.line(0, 0, cx * L, sy * L, WHITE, a); for (const q of [0.45, 0.7]) for (const s of [-1, 1]) { const bx = cx * L * q, by = sy * L * q, bn = an + s * 0.95, bl = L * (0.34 - q * 0.22); p.beam(bx, by, bx + Math.cos(bn) * bl, by + Math.sin(bn) * bl, 2, C[3], a); p.line(bx, by, bx + Math.cos(bn) * bl, by + Math.sin(bn) * bl, WHITE, a); } }
    p.ring(0, 0, 8 + 34 * ease((u - 0.42) / 0.36), 2, WHITE, 1 - ease((u - 0.42) / 0.36));
    for (let i = 0; i < 16; i++) { const k = ease((u - 0.44) / 0.5), an = h(i) * 6.28, d = 8 + 38 * k * (0.4 + h(i + 3)); p.disc(Math.cos(an + k) * d, Math.sin(an + k) * d * 0.75 + 8 * k * k, 1.5, i % 3 ? WHITE : C[3], fa * (1 - k * 0.6)); }
  }
  bloom(x, y, u < 0.36 ? 6 : 6 + 6 * ease((u - 0.36) / 0.12), t * (u < 0.36 ? 2.4 : 0.3), fa);
}
