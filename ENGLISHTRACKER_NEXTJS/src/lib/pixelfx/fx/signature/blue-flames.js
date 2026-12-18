// Hand-drawn: the sheath breaks, blue flame spills from the blade and the whole body becomes a candle (Blue Flames: Kurikara).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Blue flames", desc: "A tall flame column wraps a drawn sword, flame wisps lick outward and a fiery wide slash arcs through.", tags: ["signature", "fire", "sword", "slash", "demon", "one-shot"], size: [220, 150], origin: [110, 92], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 167 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), k = ease(Math.min(1, u / 0.35));
  for (let j = 0; j < 5; j++) { const x = (j - 2) * 8; for (let i = 0; i < 9; i++) { const s = i / 9, y = 6 - s * 62 * k, w = (8 - j * 0.4) * (1 - s * 0.9) + 1, wob = Math.sin(t * 20 + i + j) * 2.5 * s; p.ellipse(x + wob, y, w * 0.8, w, i < 3 ? C[2] : i < 6 ? C[3] : C[4], (1 - s * 0.6) * 0.85 * fa); } }
  p.beam(0, 6, 4, -52 * k, 3, C[4], fa); p.beam(0, 6, 4, -52 * k, 1.2, WHITE, fa);
  if (u > 0.4) { const a = ease(Math.min(1, (u - 0.4) / 0.2)); bladeStroke(p, [-70, 30], [0, -40], [70, 20], a, Math.max(0, (u - 0.65) / 0.3), 12, C[2], C[3], WHITE, fa); burst(p, 40, 0, ease((u - 0.55) / 0.45), C, fa * 0.7, h, 0.9); }
  for (let i = 0; i < 14; i++) { const ph = (u * 1.4 + h(i)) % 1; p.dot((h(i + 3) - 0.5) * 50, -ph * 80, i % 2 ? C[4] : C[3], (1 - ph) * fa); }
}
