// Hand-drawn: a chipped, brutal slab of a sword swung with no technique at all, and a red wave of killing pressure behind it (Zaraki Kenpachi's raw cut).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Zaraki cleave", desc: "One huge diagonal chop with jagged chips, a heavy red pressure wave and rubble flung from the impact.", tags: ["signature", "slash", "heavy", "impact", "one-shot"], size: [220, 140], origin: [110, 76], duration: 0.85, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 119 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1), a = ease(Math.min(1, u / 0.22)), r = Math.min(0.85, Math.max(0, (u - 0.36) / 0.3));
  bladeStroke(p, [-70, -52], [14, -10], [64, 52], a, r, 17, C[1], C[2], WHITE, fa);
  bladeStroke(p, [-64, -58], [10, -18], [58, 46], a, Math.min(0.9, r + 0.1), 6, C[2], C[4], WHITE, fa * 0.8);
  for (let i = 0; i < 9; i++) { const s = 0.1 + i * 0.1, x = -70 + 134 * s * a + (h(i) - 0.5) * 8, y = -52 + 104 * s * a; if (s < a) p.tri(x, y, x + 5, y - 7 * h(i + 2), x + 7, y + 3, C[3], 0.8 * fa); }
  if (u > 0.22) { const e = ease((u - 0.22) / 0.78); shockRing(p, 40, 24, 6 + 56 * e, 3 + 14 * e, 3, C[2], (1 - e) * fa); burst(p, 40, 22, e, C, fa, h, 1.1); for (let i = 0; i < 8; i++) p.rect(40 + (h(i) - 0.5) * 70 * e, 40 - 40 * e * h(i + 3) + 30 * e * e, 3, 3, C[1], (1 - e) * fa); }
}
