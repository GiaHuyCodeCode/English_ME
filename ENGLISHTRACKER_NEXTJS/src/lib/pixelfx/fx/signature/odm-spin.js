// Hand-drawn: two grapple wires snap taut and a body corkscrews through the target on a whirl of blade cuts (Spinning Slash, ODM Gear).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "ODM spin", desc: "Two thin wires fire in from the upper corners and pull taut; twin blade arcs whirl round the target faster and faster, then a ring of cuts bursts outward.",
  tags: ["signature", "slash", "spin", "wire", "impact", "one-shot"], size: [200, 140], origin: [100, 72], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 51 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.72, 1);
  const wire = ease(Math.min(1, u / 0.16));
  for (const s of [-1, 1]) {
    const ax = s * 92, ay = -64, tx = ax + (0 - ax) * wire, ty = ay + (0 - ay) * wire;
    p.line(ax, ay, tx, ty, C[3], 0.9 * fa); p.line(ax + s, ay, tx + s, ty, C[1], 0.6 * fa);
    if (wire < 1) p.disc(tx, ty, 2, WHITE, 1);
  }
  const spin = u > 0.1 && u < 0.7, k = Math.min(1, Math.max(0, (u - 0.1) / 0.5)), rot = 9 * k * k * 6.28 * 0.4 + t * 18;
  if (spin) {
    for (let b = 0; b < 2; b++) {
      const a0 = rot + b * 3.14, R = 20 + 22 * ease(k);
      for (let tr = 3; tr >= 0; tr--) p.arc(0, -2, R, (uu) => (7 - tr) * Math.sin(Math.PI * uu) * 0.9 + 0.3, a0 - tr * 0.28, a0 + 1.3 - tr * 0.28, (uu, v) => (tr === 0 ? (v > 0.78 ? WHITE : C[3]) : C[2]), tr === 0 ? 1 : 0.22 * fa);
    }
    p.glow(0, -2, 24 + 16 * k, C[3], 0.35);
  }
  const s = (u - 0.62) / 0.38;
  if (s > 0) {
    const e = ease(s);
    for (let i = 0; i < 10; i++) { const an = i * 0.628 + 0.2, d0 = 10 + 22 * e, d1 = d0 + 16; p.beam(Math.cos(an) * d0, -2 + Math.sin(an) * d0 * 0.8, Math.cos(an) * d1, -2 + Math.sin(an) * d1 * 0.8, 2.4, i % 2 ? C[3] : C[4], (1 - s) * fa); }
    shockRing(p, 0, -2, 14 + 48 * e, 8 + 24 * e, 1.5, C[3], (1 - s) * fa); p.glow(0, -2, 16 + 20 * e, WHITE, 0.55 * (1 - s));
  }
}
