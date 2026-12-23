// Hand-drawn: the eight-spoked wheel turns one notch above a horned shadow, and its blade comes down (Divine General Mahoraga).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Mahoraga", desc: "A tall shadow rises over the target under an eight-spoked wheel; the wheel clicks round once, light runs along the rim, and a single huge blade falls.",
  tags: ["signature", "shadow", "summon", "slash", "ultimate", "one-shot"], size: [140, 100], origin: [70, 50], duration: 1.2, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 304 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1), rise = ease(u / 0.22);
  const turn = ease((u - 0.3) / 0.1) * (Math.PI / 4), wy = -30, a0 = rise * fade(u, 0.72, 0.9);
  p.ellipse(0, 24, 30 * rise, 4 * rise, C[0], 0.9 * fa);
  p.poly([[-20, 24], [-24 * rise, -4 * rise], [-13, -17 * rise], [0, -21 * rise], [13, -17 * rise], [24 * rise, -4 * rise], [20, 24]], C[0], a0);
  for (const s of [-1, 1]) { p.beam(s * 22, -3 * rise, s * 30 * rise, 14 * rise, 6, C[0], a0); p.line(s * 25, -3 * rise, s * 33 * rise, 14 * rise, C[3], a0); for (let i = 0; i < 3; i++) p.arc(s * 7, -2 + i * 7, 8, 1.2, s > 0 ? -0.6 : 2.2, s > 0 ? 0.9 : 3.7, C[1], a0); }
  p.line(0, -14 * rise, 0, 20, C[1], a0);
  p.line(-24 * rise, -4 * rise, -13, -17 * rise, C[3], a0); p.line(24 * rise, -4 * rise, 13, -17 * rise, C[3], a0); p.line(-13, -17 * rise, 0, -21 * rise, C[3], a0); p.line(13, -17 * rise, 0, -21 * rise, C[3], a0);
  for (const s of [-1, 1]) { p.tri(s * 4, -17 * rise, s * 10, -15 * rise, s * 14, -25 * rise, C[1], a0); p.rect(s * 5 - 1.5, -12 * rise, 3, 1.4, WHITE, a0); }
  p.glow(0, wy, 24, C[3], (0.25 + (u > 0.3 && u < 0.44 ? 0.6 : 0)) * a0); p.ring(0, wy, 14 * rise, 2.4, C[3], a0); p.ring(0, wy, 8 * rise, 1.4, C[2], a0); p.disc(0, wy, 2.6, WHITE, a0);
  for (let i = 0; i < 8; i++) { const an = turn + (i * Math.PI) / 4, r = 14 * rise; p.line(Math.cos(an) * 3, wy + Math.sin(an) * 3, Math.cos(an) * r, wy + Math.sin(an) * r, C[3], a0); p.disc(Math.cos(an) * (r + 2.5), wy + Math.sin(an) * (r + 2.5), 2, C[4], a0); }
  const cut = easeIn((u - 0.48) / 0.1);
  if (cut > 0) {
    const k = fade(u, 0.6, 0.86), x0 = 24, y0 = -40, x1 = 24 - 48 * cut, y1 = -40 + 64 * cut;
    p.beam(x0, y0, x1, y1, 15 * k + 1, C[1], 0.85 * k); p.beam(x0, y0, x1, y1, 9 * k + 1, C[3], k); p.beam(x0, y0, x1, y1, 4 * k + 1, WHITE, k); p.glowLine(x0, y0, x1, y1, 20, C[3], 0.6 * k);
    const e = ease((u - 0.58) / 0.3); if (e > 0) { p.ring(0, -6, 6 + 32 * e, 2.5, C[4], (1 - e) * fa); for (let i = 0; i < 14; i++) { const an = h(i) * 6.28, d = 6 + 34 * e * (0.4 + h(i + 5)); p.rect(Math.cos(an) * d, -6 + Math.sin(an) * d * 0.8, 2, 2, i % 3 ? C[3] : C[0], (1 - e) * fa); } }
  }
}
