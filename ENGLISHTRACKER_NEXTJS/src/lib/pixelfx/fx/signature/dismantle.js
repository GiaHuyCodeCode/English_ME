// Hand-drawn: no flourish, just space itself sliced into hundreds of hair-thin cuts in a lattice, and then one final cleave through it (Dismantle / Cleave / Malevolent Shrine).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Dismantle", desc: "Thin white cuts flash across the target at many angles in a rapid spray, then one huge slash splits them, with a shrine-red flash behind.", tags: ["signature", "slash", "flurry", "curse", "one-shot"], size: [220, 140], origin: [110, 74], duration: 0.9, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 161 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  p.glow(0, 0, 50 * ease(Math.min(1, u / 0.3)), C[1], 0.4 * fa);
  for (let i = 0; i < 26; i++) { const st = 0.02 + i * 0.015, k = (u - st) / 0.1; if (k < 0 || k > 1) continue; const an = h(i) * 3.14, cx = (h(i + 3) - 0.5) * 44, cy = (h(i + 7) - 0.5) * 30, L = 22 + 24 * h(i + 9), x = Math.cos(an) * L, y = Math.sin(an) * L, e = Math.min(1, k * 2.4); p.beam(cx - x, cy - y, cx - x + 2 * x * e, cy - y + 2 * y * e, 1.6, i % 3 ? WHITE : C[3], (1 - k) * fa); }
  if (u > 0.5) { const a = ease(Math.min(1, (u - 0.5) / 0.15)); bladeStroke(p, [-70, -46], [10, -4], [64, 50], a, Math.max(0, (u - 0.68) / 0.25), 14, C[1], C[2], WHITE, fa); burst(p, 0, 0, ease((u - 0.58) / 0.42), C, fa * 0.8, h, 1.2); }
}
