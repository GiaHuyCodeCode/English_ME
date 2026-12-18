// Hand-drawn: a red kagune ribbon coils round a bladed scythe, then it swings in a flat spin and the ribbon whips off it (Quinque: Jason's scythe / 13th's Scythe).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Quinque scythe", desc: "Two spinning scythe sweeps in opposite curves with a trail of red ribbon, ending in a spray of blood-red droplets.", tags: ["signature", "scythe", "slash", "blood", "one-shot"], size: [220, 140], origin: [110, 76], duration: 0.85, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 153 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const a = ease(Math.min(1, u / 0.3)), b = ease(Math.min(1, Math.max(0, (u - 0.2) / 0.3)));
  bladeStroke(p, [-64, 24], [0, -52], [64, 24], a, Math.max(0, (u - 0.3) / 0.35), 12, C[1], C[2], WHITE, fa);
  bladeStroke(p, [64, -24], [0, 46], [-64, -24], b, Math.max(0, (u - 0.5) / 0.35), 9, C[1], C[3], WHITE, fa);
  for (let i = 0; i < 4; i++) { const s = ease(Math.min(1, u / 0.5)) * (1 - i * 0.12), an = -3.14 + s * 3.14, x = Math.cos(an) * 64, y = 24 + Math.sin(an) * 76; p.disc(x, y, 2, C[3], 0.7 * fa); }
  if (u > 0.4) burst(p, 0, 0, ease((u - 0.4) / 0.6), C, fa * 0.8, h, 1);
  for (let i = 0; i < 16; i++) { const ph = Math.max(0, (u - 0.45) / 0.5), an = h(i) * 6.28, d = 8 + 46 * ph * (0.4 + h(i + 3)); p.disc(Math.cos(an) * d, Math.sin(an) * d * 0.8 + 16 * ph * ph, 1.8, i % 2 ? C[2] : C[1], (1 - ph) * fa); }
}
