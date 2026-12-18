// Hand-drawn: lungs fill, and a cone of fire with a dragon's skull in the flame booms out (Fire Dragon's Roar).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Fire dragon roar", desc: "A widening cone of flame pours from the hero's mouth, a horned dragon head shaped in the flame at its tip and heat ripples behind.", tags: ["signature", "fire", "breath", "dragon", "directional", "one-shot"], size: [260, 120], origin: [14, 60], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 179, reach: 150 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), X = o.reach - 12, e = ease(Math.min(1, u / 0.4));
  if (u < 0.2) { p.glow(0, 0, 12 + 20 * u * 5, C[3], 0.7); p.disc(0, 0, 4 + 6 * u * 5, C[2], 1); }
  const L = X * e;
  for (let i = 0; i < 22; i++) { const s = i / 22, x = L * s, w = 4 + 26 * s * s + 3 * Math.sin(t * 26 + i * 1.3), c = s < 0.35 ? C[4] : s < 0.6 ? C[3] : C[2]; p.ellipse(x, (h(i) - 0.5) * 5 * s, w * 0.55, w, i % 2 ? c : C[2], (0.5 + 0.4 * (1 - s)) * fa); }
  p.beam(0, 0, L * 0.9, 0, 5, WHITE, 0.7 * fa);
  if (u > 0.3) { const k = ease(Math.min(1, (u - 0.3) / 0.25)), hx = X - 10; p.poly([[hx - 20, -16 * k], [hx + 14, -4 * k], [hx + 22, 0], [hx + 14, 4 * k], [hx - 20, 16 * k]], C[3], 0.75 * fa); p.tri(hx - 14, -14 * k, hx - 26, -34 * k, hx - 4, -14 * k, C[2], fa); p.tri(hx - 4, -14 * k, hx - 10, -32 * k, hx + 6, -12 * k, C[2], fa); p.poly([[hx + 14, -4], [hx + 28, -1], [hx + 14, 2]], C[4], fa); p.disc(hx - 4, -7 * k, 2, WHITE, fa); }
  if (u > 0.55) burst(p, X, 0, ease((u - 0.55) / 0.45), C, fa, h, 1.2);
}
