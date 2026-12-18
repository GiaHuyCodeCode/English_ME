// Hand-drawn: a still pond and a single waveless line; the water holds its breath and cuts clean through the strike (Water Breathing: Eleventh Form: Dead Calm).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Dead calm", desc: "Concentric ripples fade into a dead-flat mirror, a thin ring of stillness closes in and a silent horizontal cut goes through.", tags: ["signature", "water", "ripple", "slash", "one-shot"], size: [220, 120], origin: [110, 66], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 135 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  for (let i = 0; i < 5; i++) { const ph = ((u * 1.4 + i * 0.2) % 1), a = (1 - ph) * (1 - ease(Math.max(0, (u - 0.35) / 0.2))); shockRing(p, 0, 8, 8 + ph * 70, 3 + ph * 16, 1.4, i % 2 ? C[3] : C[2], a * fa); }
  const cl = ease(Math.min(1, Math.max(0, (u - 0.35) / 0.25)));
  if (cl > 0) { shockRing(p, 0, 0, 56 * (1 - cl) + 6, 30 * (1 - cl) + 3, 2, C[4], cl * fa); }
  const a = ease(Math.min(1, Math.max(0, (u - 0.55) / 0.12)));
  if (a > 0) { bladeStroke(p, [-80, 0], [0, 0], [80, 0], a, Math.max(0, (u - 0.7) / 0.25), 6, C[2], C[3], WHITE, fa); p.glow(0, 0, 22 * a, C[3], 0.35 * (1 - ease(Math.max(0, (u - 0.7) / 0.3)))); }
  for (let i = 0; i < 12; i++) p.dot((h(i) - 0.5) * 110, 14 + 12 * h(i + 3), C[4], 0.4 * fa);
}
