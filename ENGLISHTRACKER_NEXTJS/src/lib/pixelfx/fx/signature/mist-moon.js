// Hand-drawn: the Seventh Form: a drifting mist that slashes in thin crescents from inside the fog (Mist Breathing: Obscuring Clouds / Shifting Flow Slash).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Mist moon", desc: "A soft grey fog rolls in, pale crescents flicker at different angles within it, and a final cut breaks the fog.", tags: ["signature", "mist", "slash", "flurry", "one-shot"], size: [220, 140], origin: [110, 76], duration: 1.05, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 141 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.85, 1), fog = ease(Math.min(1, u / 0.3)) * (1 - ease(Math.max(0, (u - 0.75) / 0.25)));
  for (let i = 0; i < 16; i++) { const x = -80 + i * 11 + Math.sin(t * 3 + i) * 5, y = 14 + Math.sin(i * 2 + t * 2) * 14; p.disc(x, y, (14 + 8 * h(i)) * fog, i % 2 ? C[1] : C[2], 0.28 * fog * fa); }
  const ang = [-0.5, 0.35, -0.15, 0.6, -0.8];
  for (let i = 0; i < 5; i++) { const st = 0.25 + i * 0.1, k = (u - st) / 0.18; if (k < 0 || k > 1) continue; const a = ang[i], cx = (h(i) - 0.5) * 50, cy = (h(i + 4) - 0.5) * 30, c = Math.cos(a), s = Math.sin(a); bladeStroke(p, [cx - 40 * c, cy - 40 * s], [cx + 10 * s, cy - 10 * c], [cx + 40 * c, cy + 40 * s], Math.min(1, k * 1.6), Math.max(0, (k - 0.4) * 1.6), 8, C[2], C[3], WHITE, (1 - k * 0.5) * fa); }
  if (u > 0.72) { const e = ease((u - 0.72) / 0.28); p.beam(-60, 0, 60, 0, 4 * (1 - e) + 1, WHITE, (1 - e) * fa); burst(p, 0, 0, e, C, fa * 0.7, h, 0.9); }
}
