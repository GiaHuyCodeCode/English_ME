// Hand-drawn: the clock stops. A gold ring of numerals blooms, knives hang in the air all pointed at one place, and when time moves they arrive at once (The World: Time Stop, Knife Barrage).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "The World", desc: "A clock dial expands with twelve ticks and sweeping hands, a ripple of inverted light follows, then fourteen knives that had hung still streak into the target.",
  tags: ["signature", "time", "knives", "ultimate", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.2, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 57 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  const open = ease(Math.min(1, u / 0.22)), R = 50 * open, still = u < 0.55;
  p.glow(0, -4, R * 1.3, C[2], 0.25 * open * fa);
  p.ring(0, -4, R, 2.4, C[3], 0.9 * fa); p.ring(0, -4, R * 0.82, 1, C[2], 0.7 * fa);
  for (let i = 0; i < 12; i++) { const an = i * 0.5236 - 1.57, r0 = R * (i % 3 ? 0.86 : 0.76); p.line(Math.cos(an) * r0, -4 + Math.sin(an) * r0, Math.cos(an) * R * 0.97, -4 + Math.sin(an) * R * 0.97, i % 3 ? C[3] : WHITE, 0.95 * fa); }
  const hand = still ? u * 3.2 : 1.76 + (u - 0.55) * 22;
  p.beam(0, -4, Math.cos(hand - 1.57) * R * 0.72, -4 + Math.sin(hand - 1.57) * R * 0.72, 2.2, C[3], fa); p.beam(0, -4, Math.cos(hand * 0.08 - 1.57) * R * 0.45, -4 + Math.sin(hand * 0.08 - 1.57) * R * 0.45, 3, C[4], fa);
  if (u > 0.2 && u < 0.6) { const w = ease((u - 0.2) / 0.4); shockRing(p, 0, -4, 20 + 80 * w, 14 + 52 * w, 1.5, C[3], (1 - w) * 0.8 * fa); }
  for (let i = 0; i < 14; i++) {
    const an = (i / 14) * 6.28 + 0.2, d = 76 + (i % 2) * 14, move = u < 0.58 ? 0 : ease((u - 0.58) / 0.14), dd = d * (1 - move) + 4 * move, ux = Math.cos(an), uy = Math.sin(an) * 0.74;
    const ang = Math.atan2(-uy, -ux), L = 11, kx = ux * dd, ky = -4 + uy * dd, cs = Math.cos(ang), sn = Math.sin(ang);
    if (u > 0.12 && move < 1) { p.poly([[kx + cs * L, ky + sn * L], [kx - sn * 2, ky + cs * 2], [kx + sn * 2, ky - cs * 2]], C[4], 1 * fa); p.line(kx, ky, kx - cs * 8, ky - sn * 8, C[2], fa); if (move > 0) p.line(kx, ky, kx + ux * 22 * move, ky + uy * 22 * move, C[3], 0.6 * fa); }
  }
  const s = (u - 0.72) / 0.28;
  if (s > 0) { const e = ease(s); p.glow(0, -4, 30 + 50 * e, WHITE, 0.85 * (1 - s)); p.ring(0, -4, 6 + 60 * e, 3, C[3], (1 - s)); for (let i = 0; i < 16; i++) { const an = h(i) * 6.28, d = 8 + 50 * e * (0.4 + h(i + 3)); p.line(Math.cos(an) * d * 0.4, -4 + Math.sin(an) * d * 0.3, Math.cos(an) * d, -4 + Math.sin(an) * d * 0.75, C[4], (1 - s)); } }
}
