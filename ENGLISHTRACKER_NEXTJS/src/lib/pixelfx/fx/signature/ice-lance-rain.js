// Hand-drawn: ice spears hang in the air in rows, point down, and the whole rack is released (Khun: Ice Lance Technique / Ice Rain).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Ice lance rain", desc: "A frost mist gathers, eleven crystalline lances materialise point-down in a fan, then plunge in staggered pairs and shatter on the floor.", tags: ["signature", "ice", "spears", "rain", "one-shot"], size: [200, 160], origin: [100, 108], duration: 1.1, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 225 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.86, 1), k = ease(Math.min(1, u / 0.35));
  p.ellipse(0, -70, 50 * k, 8 * k, C[1], 0.4 * fa);
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 9, hang = -64 - 6 * Math.abs(i - 5) * 0.4, fall = Math.max(0, (u - 0.42 - (i % 4) * 0.06) / 0.2), y = hang + fall * (hang * -1 + 6 - 12), L = 26, w = 3.2, a = (fall > 1 ? 0 : 1) * fa;
    if (fall > 1) { const e = ease(Math.min(1, (fall - 1) * 2.5)); if (e < 1) { burst(p, x, 6, e, C, fa * 0.7, h, 0.45); for (let j = 0; j < 4; j++) p.tri(x + (j - 1.5) * 5 * e, 6 - 8 * e + j, x + (j - 1.5) * 5 * e + 2, 6 - 8 * e + 4, x + (j - 1.5) * 5 * e - 2, 6 - 8 * e + 4, C[3], (1 - e) * fa); } continue; }
    const kk = k * (fall > 0 ? 1 : 1); p.poly([[x - w, y - L * kk], [x + w, y - L * kk], [x, y]], C[2], a); p.poly([[x - w * 0.4, y - L * kk], [x + w * 0.5, y - L * kk], [x, y]], C[3], a); p.line(x, y - L * kk, x, y - 2, WHITE, a); if (fall > 0) p.beam(x, y - L * kk, x, y - L * kk - 14, 1.5, C[4], 0.5 * a);
  }
  for (let i = 0; i < 10; i++) { const ph = (u * 1.2 + h(i)) % 1; p.dot((h(i + 3) - 0.5) * 90, -70 + ph * 70, C[4], (1 - ph) * 0.7 * fa); }
}
