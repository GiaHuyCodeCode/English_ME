// Hand-drawn: a four-bladed wind shuriken sails in, stalls for one beat, and blooms into a dome of a thousand tiny cuts (Wind Style: Rasenshuriken).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Rasenshuriken", desc: "A spinning star with four long wind blades flies in, hangs on the target, then opens into a round storm filled with needle-thin cuts.",
  tags: ["signature", "wind", "orb", "ultimate", "one-shot"], size: [170, 100], origin: [100, 50], duration: 1.15, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 301 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  const fly = ease(Math.min(1, u / 0.26)), bloom = ease((u - 0.38) / 0.2);
  if (u < 0.46) {
    const x = -62 * (1 - fly), k = u < 0.26 ? 1 : 1 - 0.35 * Math.sin(((u - 0.26) / 0.12) * Math.PI), a = fade(u, 0.4, 0.46);
    p.glow(x, 0, 30, C[3], 0.55 * a);
    for (let i = 0; i < 4; i++) {
      const an = u * 46 + (i * Math.PI) / 2, tip = 24 * k, bx = Math.cos(an + 0.5) * 7, by = Math.sin(an + 0.5) * 7;
      p.tri(x + bx, by, x + Math.cos(an - 0.5) * 7, Math.sin(an - 0.5) * 7, x + Math.cos(an + 0.35) * tip, Math.sin(an + 0.35) * tip, C[3], a);
      p.line(x + bx, by, x + Math.cos(an + 0.35) * tip, Math.sin(an + 0.35) * tip, WHITE, a);
    }
    p.ring(x, 0, 13 * k, 1.5, C[3], 0.8 * a); p.disc(x, 0, 8 * k, C[2], a); p.disc(x, 0, 5 * k, C[3], a); p.disc(x, 0, 2.6, WHITE, a);
  }
  if (bloom > 0) {
    const R = 8 + 28 * bloom;
    p.glow(0, 0, R + 16, C[3], 0.5 * fa); p.disc(0, 0, R, C[1], 0.55 * fa); p.ring(0, 0, R, 3, (v) => (v > 0.6 ? WHITE : C[3]), fa); p.ring(0, 0, R * 0.7, 1.4, C[2], 0.8 * fa);
    const tick = Math.floor(t * 20);
    for (let i = 0; i < 26; i++) { const an = h(i + tick * 3) * 6.28, d = R * Math.sqrt(h(i + tick * 5 + 9)) * 0.9, L = 4 + 7 * h(i + tick), dir = h(i + tick * 7) * 3.14, x = Math.cos(an) * d, y = Math.sin(an) * d; p.line(x - Math.cos(dir) * L, y - Math.sin(dir) * L, x + Math.cos(dir) * L, y + Math.sin(dir) * L, i % 3 ? C[4] : C[3], fa); }
    for (let i = 0; i < 10; i++) { const an = t * 9 + i * 0.628, d = R + 3 + 9 * h(i); p.line(Math.cos(an) * d, Math.sin(an) * d, Math.cos(an + 0.22) * d, Math.sin(an + 0.22) * d, C[3], fa); }
  }
}
