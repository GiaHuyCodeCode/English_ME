// Hand-drawn: a silent flurry of needles and rose petals; her stiletto finds three points (Thorn Princess: Stiletto Rush).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Thorn needles", desc: "Eight long needles streak across the target at different angles, crimson petals blown behind each, and three hit flashes.", tags: ["signature", "needle", "petal", "flurry", "one-shot"], size: [220, 130], origin: [110, 68], duration: 0.8, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 155 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.75, 1);
  for (let i = 0; i < 8; i++) { const st = 0.04 + i * 0.07, k = (u - st) / 0.16; if (k < 0 || k > 1.3) continue; const an = -0.9 + i * 0.45 + 3.14 * (i % 2), e = Math.min(1, k), L = 70, cx = (h(i) - 0.5) * 20, cy = (h(i + 4) - 0.5) * 16, x = cx - Math.cos(an) * L * (1 - e), y = cy - Math.sin(an) * L * (1 - e);
    p.beam(x - Math.cos(an) * 30, y - Math.sin(an) * 30, x, y, 3, C[2], 0.5 * fa); p.beam(x - Math.cos(an) * 20, y - Math.sin(an) * 20, x, y, 1.4, WHITE, fa); p.disc(x, y, 1.8, WHITE, fa);
    if (k > 0.9) { burst(p, cx, cy, ease((k - 0.9) * 3), C, fa * 0.6, h, 0.55); for (let j = 0; j < 3; j++) p.tri(cx + (h(i + j) - 0.5) * 20, cy - 4 * j - k * 6, cx + 3 + (h(i + j) - 0.5) * 20, cy - 4 * j - k * 6 + 2, cx + (h(i + j) - 0.5) * 20, cy - 4 * j - k * 6 + 5, C[3], (1.3 - k) * fa); } }
}
