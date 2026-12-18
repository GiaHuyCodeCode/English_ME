// Hand-drawn: the wind spirit Sylph rises, a green maiden in a ring of feathers, and a funnel of blades rides down with it (Spirit Dive).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Spirit dive", desc: "Three gale rings spin up into a funnel, a slim winged spirit swirls in its eye, then it dives into the target with feather blades.", tags: ["signature", "wind", "spirit", "tornado", "one-shot"], size: [200, 160], origin: [100, 100], duration: 1.05, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 183 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.84, 1), k = ease(Math.min(1, u / 0.4)), dv = ease(Math.min(1, Math.max(0, (u - 0.5) / 0.3))), cy = -40 + 40 * dv;
  for (let i = 0; i < 6; i++) { const y = cy + 36 - i * 13, w = (6 + i * 5) * k, ph = t * 12 + i; p.arc(0, y, w, 2.4, ph, ph + 4, i % 2 ? C[2] : C[3], 0.9 * fa); p.arc(0, y, w - 3, 1, ph + 1, ph + 3.6, C[4], 0.8 * fa); }
  p.ellipse(0, cy, 4, 9, C[3], fa * k); p.disc(0, cy - 10, 4, C[4], fa * k); p.polyline([[-3, cy - 12], [-10, cy - 4], [-14, cy + 10]], C[3], fa * k); p.polyline([[3, cy - 12], [10, cy - 4], [14, cy + 10]], C[3], fa * k);
  for (let s = -1; s <= 1; s += 2) for (let j = 0; j < 3; j++) p.tri(s * 5, cy - 4 + j * 4, s * (22 + j * 5), cy - 14 + j * 8, s * (14 + j * 4), cy + 2 + j * 7, C[2], 0.8 * fa * k);
  for (let i = 0; i < 12; i++) { const ph = (u * 1.5 + h(i)) % 1, an = h(i + 3) * 6.28 + ph * 6; p.tri(Math.cos(an) * (10 + ph * 30), cy + 30 - ph * 60, Math.cos(an) * (10 + ph * 30) + 3, cy + 32 - ph * 60, Math.cos(an) * (10 + ph * 30), cy + 36 - ph * 60, i % 2 ? C[3] : C[4], (1 - ph) * fa); }
  if (u > 0.78) burst(p, 0, 4, ease((u - 0.78) / 0.22), C, fa, h, 1.2);
}
