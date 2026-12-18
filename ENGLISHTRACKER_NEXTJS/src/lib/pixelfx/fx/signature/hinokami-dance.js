// Hand-drawn: one unbroken circle of flame cut by the blade, tongues of fire licking off it, a sun rising in the ring (Hinokami Kagura: Dance, Clear Blue Sky, Fire Wheel).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Hinokami dance", desc: "A flame blade draws a full circle around the target, fire tongues flicker off the arc, a second ring chases it, and a small sun lights in the middle.",
  tags: ["signature", "slash", "fire", "circle", "impact", "one-shot"], size: [150, 120], origin: [75, 62], duration: 0.85, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 12 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.72, 1);
  const sweep = ease(Math.min(1, u / 0.42)), a0 = -2.2, span = 6.28 * sweep, R = 34;
  if (sweep > 0.02) {
    p.arc(0, -4, R + 3, 9, a0, a0 + span, (uu, v) => (v > 0.78 ? C[3] : C[2]), (uu) => (0.15 + 0.85 * uu) * fa * 0.6);
    p.arc(0, -4, R, (uu) => 2 + 7 * Math.pow(uu, 0.7), a0, a0 + span, (uu, v) => (v > 0.82 ? WHITE : v > 0.45 ? C[3] : C[2]), (uu) => (0.2 + 0.8 * uu) * fa);
    for (let i = 0; i < 26; i++) {
      const f = i / 26;
      if (f > sweep) break;
      const an = a0 + f * 6.28, fl = 4 + 6 * h(i) * (0.5 + 0.5 * Math.sin(t * 26 + i * 2)), bx = Math.cos(an) * (R + 1), by = -4 + Math.sin(an) * (R + 1);
      p.tri(bx - Math.sin(an) * 3, by + Math.cos(an) * 3, bx + Math.sin(an) * 3, by - Math.cos(an) * 3, bx + Math.cos(an) * fl, by + Math.sin(an) * fl, i % 3 ? C[2] : C[3], (0.3 + 0.7 * f) * fa);
    }
    const hx = Math.cos(a0 + span) * R, hy = -4 + Math.sin(a0 + span) * R;
    if (u < 0.5) p.glow(hx, hy, 15, WHITE, 0.6);
  }
  const b = Math.min(1, Math.max(0, (u - 0.28) / 0.3));
  if (b > 0) {
    const r = ease(b) * 15;
    p.arc(0, -4, R - 8, 3, 3.5 - u * 5, 3.5 - u * 5 + 3.8, C[3], 0.7 * fa);
    p.glow(0, -4, r * 2.1, C[3], 0.5 * fa);
    p.disc(0, -4, r * 0.62, C[3], fa); p.disc(0, -4, r * 0.34, WHITE, fa);
    for (let i = 0; i < 8; i++) { const an = i * 0.785 + u * 3; p.tri(Math.cos(an) * r * 0.7, -4 + Math.sin(an) * r * 0.7, Math.cos(an + 0.2) * r * 1.4, -4 + Math.sin(an + 0.2) * r * 1.4, Math.cos(an - 0.2) * r * 1.4, -4 + Math.sin(an - 0.2) * r * 1.4, C[2], 0.8 * fa); }
  }
  for (let i = 0; i < 14; i++) { const ph = (u * 1.6 + h(i + 20)) % 1, an = h(i + 40) * 6.28; p.dot(Math.cos(an) * (R * 0.7 + ph * 20), -4 + Math.sin(an) * (R * 0.7 + ph * 20) - ph * 8, i % 2 ? C[4] : C[3], (1 - ph) * fa); }
}
