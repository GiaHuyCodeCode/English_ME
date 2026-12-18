// Hand-drawn: a firebird unfolds enormous flame wings from the hero's back, then dives in a spiral of feathers (Hoyoku Tensho / Phoenix Genma).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Phoenix wings", desc: "Two layered flame wings with feather tips open wide, a firebird head peaks between them, and feathers burn away.", tags: ["signature", "fire", "phoenix", "wings", "one-shot"], size: [220, 150], origin: [110, 86], duration: 1.15, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 109 } };
function wing(p, s, k, C, a, t) { for (let j = 0; j < 7; j++) { const an = (-2.2 + j * 0.34) * k - 0.2, L = (22 + j * 8) * (0.55 + 0.45 * k), x = s * Math.cos(an + 1.57 * 0) * L, y = Math.sin(an) * L - 8; p.tri(s * 4, -4, s * (L * 0.9), y - 4, s * (L * 0.9), y + 6, j % 2 ? C[2] : C[3], a); p.beam(s * 4, -4, s * L, y + Math.sin(t * 9 + j) * 2, 3, C[1], a * 0.8); } }
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), k = ease(Math.min(1, u / 0.4));
  p.glow(0, -14, 56 * k, C[3], 0.3 * fa);
  wing(p, -1, k, C, fa, t); wing(p, 1, k, C, fa, t);
  p.ellipse(0, -8, 7, 14, C[2], fa); p.ellipse(0, -8, 4, 11, C[3], fa); p.disc(0, -24, 6, C[3], fa); p.tri(-3, -26, 0, -30, 3, -26, C[4], fa); p.tri(-3, -30, 0, -40, 3, -30, C[3], fa); p.disc(-2, -25, 1.3, WHITE, fa); p.disc(2, -25, 1.3, WHITE, fa);
  for (let i = 0; i < 20; i++) { const ph = (u * 1.3 + h(i)) % 1, x = (h(i + 3) - 0.5) * 120 * k, y = -10 - ph * 60; p.tri(x, y, x + 3, y + 2, x, y + 6, i % 2 ? C[3] : C[4], (1 - ph) * fa); }
  if (u > 0.6) burst(p, 0, -4, ease((u - 0.6) / 0.4), C, fa, h, 1.2);
}
