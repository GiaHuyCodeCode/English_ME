// Hand-drawn: a pause, one plain punch, and a wall of air that splits the arena and cracks the floor (Serious Punch, Consecutive Normal Punches).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Serious punch", desc: "The air draws in, a single white fist-line snaps forward, and a curved wall of pressure sweeps out with ground cracks and flying rubble.",
  tags: ["signature", "punch", "shockwave", "impact", "one-shot"], size: [200, 130], origin: [100, 70], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 41 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.7, 1);
  if (u < 0.3) { const k = u / 0.3; p.ring(-6, -4, 44 * (1 - k) + 4, 2, C[3], k * 0.8); p.glow(-6, -4, 16 * k, WHITE, 0.4 * k); }
  const hit = (u - 0.3) / 0.7;
  if (u > 0.22 && u < 0.5) { const g = ease(Math.min(1, (u - 0.22) / 0.08)); p.beam(-70, -4, -70 + 70 * g, -4, 9, C[3], 0.9 * (1 - hit)); p.beam(-70, -4, -70 + 70 * g, -4, 4, WHITE, 1); }
  if (hit > 0) {
    const s = ease(hit);
    p.glow(0, -4, 30 + 30 * (1 - hit), WHITE, 0.9 * (1 - hit));
    p.disc(0, -4, 12 * (1 - hit) + 2, WHITE, 1 - hit);
    for (let w = 0; w < 3; w++) { const R = 8 + s * (58 + w * 14); p.arc(-24, -4, R, 9 - w * 2, -1.15, 1.15, (uu, v) => (v > 0.7 ? WHITE : C[3 - (w > 1 ? 1 : 0)]), (1 - hit) * (0.9 - w * 0.25) * fa); }
    shockRing(p, 0, 38, 10 + 80 * s, 4 + 7 * s, 2, C[3], (1 - hit) * fa);
    for (let i = 0; i < 9; i++) { const x = (h(i) - 0.5) * 100 * s, y = 38 + Math.abs(h(i + 9)) * 4; p.line(x, y, x + (h(i + 4) - 0.5) * 16, y + 7 + 8 * h(i + 7), C[1], fa); }
    for (let i = 0; i < 16; i++) { const a = -0.3 - h(i + 20) * 2.5, d = 6 + 56 * s * (0.4 + h(i + 30)), y = 36 + Math.sin(a) * d - 20 * s * s; p.rect(Math.cos(a) * d, y, 2, 2, i % 3 ? C[2] : C[4], (1 - hit) * fa); }
  }
}
