// Hand-drawn: sixteen diagonal hits in one unbroken stream, two blades, each flash drawing the next (Starburst Stream).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Starburst stream", desc: "Sixteen quick alternating slashes, left and right blades, pile at the target with sparks and a stellar-white last hit.", tags: ["signature", "slash", "flurry", "dual-blade", "one-shot"], size: [220, 140], origin: [110, 74], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 169 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  for (let i = 0; i < 16; i++) { const st = i * 0.04, k = (u - st) / 0.1; if (k < 0 || k > 1) continue; const sgn = i % 2 ? 1 : -1, an = sgn * 0.7 + (h(i) - 0.5) * 0.7, L = 50 + 10 * h(i + 2), cx = (h(i + 5) - 0.5) * 24, cy = (h(i + 7) - 0.5) * 18, x = Math.cos(an) * L, y = Math.sin(an) * L, e = Math.min(1, k * 2.2), a = (1 - k * 0.7) * fa; p.beam(cx - x, cy - y, cx - x + 2 * x * e, cy - y + 2 * y * e, 5, i % 2 ? C[2] : C[3], 0.6 * a); p.beam(cx - x, cy - y, cx - x + 2 * x * e, cy - y + 2 * y * e, 2, WHITE, a); if (k > 0.4) p.glow(cx, cy, 8, C[3], 0.5 * (1 - k)); }
  if (u > 0.68) { const e = ease((u - 0.68) / 0.32); p.beam(-70, 50, 70, -50, 7 * (1 - e) + 1, WHITE, (1 - e) * fa); burst(p, 0, 0, e, C, fa, h, 1.3); }
}
