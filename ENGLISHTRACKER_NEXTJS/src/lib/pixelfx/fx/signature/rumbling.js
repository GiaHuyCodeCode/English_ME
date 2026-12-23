// Hand-drawn: a rank of colossal titans walks out of the steam and one foot comes down (The Rumbling).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Rumbling", desc: "Tall skinless shapes loom in the steam behind the target, then a leg as wide as a tower stamps on it; the floor jumps, dust rolls out and heat rises.",
  tags: ["signature", "earth", "giant", "titan", "ultimate", "one-shot"], size: [180, 130], origin: [90, 104], duration: 1.35, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 311, height: 24 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.88, 1), H = Math.max(18, Math.min(40, o.height)), top = -H - 48, come = ease(u / 0.26);
  for (let i = 0; i < 4; i++) { const x = -60 + i * 40 + 4 * Math.sin(t * 5 + i), sway = 2 * Math.abs(Math.sin(t * 7 + i * 1.6)), a = 0.75 * come * fade(u, 0.74, 0.94), y = top + 16 + (1 - come) * 24 - sway; p.poly([[x - 13, 0], [x - 14, y + 16], [x - 6, y + 9], [x + 6, y + 9], [x + 14, y + 16], [x + 13, 0]], C[0], a); p.disc(x, y + 4, 6.5, C[0], a); p.line(x - 14, y + 16, x - 6, y + 9, C[2], a); p.line(x + 14, y + 16, x + 6, y + 9, C[2], a); p.arc(x, y + 4, 6.5, 1.2, 3.4, 6, C[2], a); p.rect(x - 3.5, y + 3, 2, 1.4, C[4], a); p.rect(x + 1.5, y + 3, 2, 1.4, C[4], a); }
  const fall = easeIn((u - 0.3) / 0.13), hit = u >= 0.43, y = top - 34 + (34 - top - 2) * fall, a = u > 0.28 ? fa * fade(u, 0.8, 0.96) : 0;
  if (a > 0) {
    p.poly([[-15, y - 96], [15, y - 96], [13, y - 12], [-13, y - 12]], C[1], a); for (let i = 0; i < 5; i++) p.beam(-10 + i * 5, y - 96, -9 + i * 4.6, y - 10, 2.6, i % 2 ? C[2] : C[3], a); p.line(-15, y - 96, -13, y - 12, C[4], a);
    for (let k = 0; k < 4; k++) p.arc(0, y - 76 + k * 18, 14, 1.4, 0.3, 2.84, C[0], a);
    p.ellipse(-3, y - 7, 24, 9, C[1], a); p.ellipse(-4, y - 9, 21, 6.5, C[2], a); for (let i = 0; i < 4; i++) { p.disc(-23 + i * 8, y - 3, 4.2, C[2], a); p.disc(-24 + i * 8, y - 4.4, 2, C[4], a); }
  }
  if (hit) { const e = (u - 0.43) / 0.5, q = ease(e); p.glow(0, -4, 64, C[3], 0.9 * Math.max(0, 1 - e * 2)); shockRing(p, 0, 0, 18 + 64 * q, 3 + 5 * q, 2.6, C[4], (1 - q) * fa); for (let i = 0; i < 7; i++) { const s = i % 2 ? 1 : -1, x0 = s * (10 + i * 3), L = 26 * ease(e * 2); p.line(x0, 0, x0 + s * L, 2 + (i % 3) * 1.5, C[4], (1 - e) * fa); } for (let i = 0; i < 22; i++) { const s = i % 2 ? 1 : -1, d = 16 + 56 * q * (0.3 + h(i)), up = 30 * h(i + 7) * Math.sin(Math.min(1, e * 1.2) * 3.14); if (i < 12) p.disc(s * d, -3 - up * 0.4, (5 + 5 * h(i + 3)) * (1 - e * 0.5), i % 2 ? C[1] : C[2], 0.55 * (1 - e) * fa); else p.rect(s * d * 0.8, -4 - up, 3, 2.4, i % 3 ? C[2] : C[3], (1 - e) * fa); } }
  for (let i = 0; i < 9; i++) { const k = (u * 1.1 + h(i + 50)) % 1; p.disc((h(i + 60) - 0.5) * 110, -4 - k * 60, 3 + 5 * k, C[4], 0.2 * (1 - k) * come * fa); }
}
