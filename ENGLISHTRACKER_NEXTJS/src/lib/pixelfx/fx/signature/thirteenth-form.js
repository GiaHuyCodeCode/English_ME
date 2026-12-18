// Hand-drawn: twelve flame cuts land in a circle one after another, each a different form, then they close into a rising sun (Sun Breathing: Thirteenth Form).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, PAL5 } from "./_sig.js";

export const meta = {
  name: "Thirteenth form", desc: "Twelve tapered cuts strike round a ring in clockwise order, linking into a circle; the ring collapses into a sun with a corona of rays and a white core.",
  tags: ["signature", "slash", "fire", "sun", "ultimate", "one-shot"], size: [170, 120], origin: [85, 62], duration: 1.4, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 13 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), fa = fade(t, 1.15, 1.4), R = 38;
  p.glow(0, -4, 70, C[1], 0.18 * fa);
  for (let i = 0; i < 12; i++) {
    const age = t - 0.06 - i * 0.055;
    if (age < 0) continue;
    const a0 = -1.57 + i * 0.5236, a1 = a0 + 0.62, mid = (a0 + a1) / 2;
    const A = [Math.cos(a0) * R, -4 + Math.sin(a0) * R * 0.92], B = [Math.cos(mid) * (R + 7), -4 + Math.sin(mid) * (R + 7) * 0.92], Cc = [Math.cos(a1) * R, -4 + Math.sin(a1) * R * 0.92];
    const collapse = ease(Math.max(0, (t - 0.82) / 0.22));
    const sc = 1 - collapse * 0.9, mix = (q) => [q[0] * sc, -4 + (q[1] + 4) * sc];
    bladeStroke(p, mix(A), mix(B), mix(Cc), Math.min(1, age / 0.07), Math.min(0.9, Math.max(0, (age - 0.35) / 0.4)), 6, C[3], i % 2 ? C[2] : C[3], WHITE, fa * (1 - collapse * 0.5));
    if (age < 0.1) p.glow(Cc[0], Cc[1], 12, WHITE, 0.5 * (1 - age / 0.1));
  }
  const sun = Math.min(1, Math.max(0, (t - 0.8) / 0.4));
  if (sun > 0) {
    const r = ease(sun) * 18 + 2 * Math.sin(t * 18);
    p.glow(0, -4, r * 3.2, C[3], 0.55 * fa);
    for (let i = 0; i < 16; i++) {
      const an = i * 0.3927 + t * 1.6, L = r * (i % 2 ? 1.9 : 2.5);
      p.tri(Math.cos(an - 0.1) * r, -4 + Math.sin(an - 0.1) * r, Math.cos(an + 0.1) * r, -4 + Math.sin(an + 0.1) * r, Math.cos(an) * L, -4 + Math.sin(an) * L, i % 2 ? C[2] : C[3], 0.9 * fa);
    }
    p.disc(0, -4, r, C[2], fa); p.disc(0, -4, r * 0.76, C[3], fa); p.disc(0, -4, r * 0.46, WHITE, fa);
    p.ring(0, -4, r * 2.6 * ease(sun), 3, C[3], (1 - sun) * 0.9);
    for (let i = 0; i < 18; i++) { const ph = (t * 1.3 + h(i)) % 1, an = h(i + 9) * 6.28, d = r * 1.3 + ph * 34; p.dot(Math.cos(an) * d, -4 + Math.sin(an) * d, i % 2 ? C[4] : C[3], (1 - ph) * fa); }
  }
}
