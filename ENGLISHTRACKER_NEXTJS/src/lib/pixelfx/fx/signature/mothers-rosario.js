// Hand-drawn: eleven thrusts write a cross of light, the last one through its heart (Mother's Rosario).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Mother's rosario", desc: "Ten needle thrusts light up star points in the shape of a cross; the eleventh runs through the centre and the cross blooms into rose petals.",
  tags: ["signature", "rapier", "barrage", "holy", "ultimate", "one-shot"], size: [170, 100], origin: [100, 50], duration: 1.2, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 310 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.86, 1);
  const P = [[-20, -21], [-10, -13], [0, -5], [10, 4], [20, 13], [20, -21], [10, -13], [0, -5], [-10, 4], [-20, 13]], star = (x, y, s, a) => { p.line(x - s, y, x + s, y, WHITE, a); p.line(x, y - s, x, y + s, WHITE, a); p.disc(x, y, 1.7, C[3], a); p.glow(x, y, 9, C[3], 0.5 * a); };
  const last = (u - 0.56) / 0.09;
  P.forEach(([x, y], i) => { const s = u - 0.04 - i * 0.045; if (s < 0) return; const k = easeIn(s / 0.04), a = fade(s, 0.05, 0.13); if (a > 0) { const x0 = -78, xe = x0 + (x + 4 - x0) * k; p.beam(x0, y * 0.4, xe, y * 0.4 + y * 0.6 * k, 3.4, C[2], 0.75 * a); p.line(x0, y * 0.4, xe, y * 0.4 + y * 0.6 * k, WHITE, a); } if (k >= 1) star(x, y, 3 + 5 * fade(s, 0.04, 0.12), fa * fade(u, 0.8, 0.95)); });
  if (u > 0.5) { const g = ease((u - 0.5) / 0.08) * fade(u, 0.76, 0.94); p.beam(-22, -23, 22, 15, 2.4, C[3], g); p.beam(22, -23, -22, 15, 2.4, C[3], g); }
  if (last > 0) {
    const k = easeIn(last), a = fade(u, 0.66, 0.84), e = ease((u - 0.63) / 0.32);
    p.beam(-80, -4, -80 + 100 * k, -4, 9 * a + 1, C[2], 0.8 * a); p.beam(-80, -4, -80 + 100 * k, -4, 4 * a + 1, WHITE, a); p.glowLine(-80, -4, -80 + 100 * k, -4, 16, C[3], 0.7 * a);
    if (e > 0) { p.disc(0, -4, 15 * (1 - e) + 1, WHITE, fa); p.glow(0, -4, 60, C[3], 0.9 * (1 - e)); p.ring(0, -4, 6 + 34 * e, 2.4, C[3], (1 - e) * fa); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const L = 12 + 32 * e; p.tri(dy * 4 * (1 - e), -4 + dx * 4 * (1 - e), -dy * 4 * (1 - e), -4 - dx * 4 * (1 - e), dx * L, -4 + dy * L * 0.85, WHITE, (1 - e * 0.8) * fa); }
      for (let i = 0; i < 20; i++) { const an = h(i) * 6.28 + e, d = 8 + 36 * e * (0.35 + h(i + 5)), px = Math.cos(an) * d, py = -4 + Math.sin(an) * d * 0.8 + 8 * e * e, r = 1.4 + 1.6 * h(i + 2); p.disc(px, py, r, i % 2 ? C[2] : C[3], fa); p.dot(px - 0.5, py - 1, WHITE, fa); } }
  }
}
