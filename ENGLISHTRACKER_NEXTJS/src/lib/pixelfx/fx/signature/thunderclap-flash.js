// Hand-drawn: one stride too fast to see: a jagged bolt tears from the hero to the target, an afterimage left at each bend, and the cut lands as a white flash (Thunderclap and Flash).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bolt, PAL5 } from "./_sig.js";

export const meta = {
  name: "Thunderclap flash", desc: "A zig-zag lightning path draws itself from the hero to the target in a blink; ghost silhouettes flash along it, then a vertical flash and a slash mark detonate on the target.",
  tags: ["signature", "lightning", "dash", "directional", "one-shot"], size: [260, 100], origin: [14, 50], duration: 0.6, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 47, reach: 150 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.62, 1), reach = o.reach;
  const k = ease(Math.min(1, u / 0.3)), flick = u < 0.55 ? 1 : fa;
  const tip = bolt(p, 0, 0, reach - 6, 0, k, 30, h, 3, C[3], WHITE, flick); bolt(p, 0, 2, reach - 6, 2, k, 24, h, 11, C[2], C[4], 0.7 * flick);
  if (u > 0.08 && u < 0.5) { const b = bolt(p, reach * 0.4, 0, reach * 0.7, -30, Math.min(1, (u - 0.08) * 6), 14, h, 20, C[2], C[4], 0.7 * flick); }
  for (let i = 0; i < 3; i++) { const x = (reach - 6) * (0.2 + i * 0.28) * k; if (u > 0.05 + i * 0.05 && u < 0.45) { const g = fade(u, 0.1 + i * 0.05, 0.45); p.ellipse(x, -13, 4, 4, C[2], 0.7 * g); p.rect(x - 4, -9, 8, 18, C[2], 0.65 * g); p.rect(x - 2, -9, 3, 18, C[4], 0.8 * g); p.glow(x, 0, 16, C[3], 0.35 * g); } }
  p.glow(tip[0], tip[1], 14, WHITE, 0.6 * flick);
  const s = (u - 0.3) / 0.7;
  if (s > 0) {
    const X = reach - 6, e = ease(s);
    p.beam(X, -46 * (1 - s * 0.3), X, 46 * (1 - s * 0.3), 6 * (1 - s) + 1, WHITE, (1 - s)); p.glow(X, 0, 16 + 30 * e, C[3], 0.7 * (1 - s));
    p.beam(X - 22 * e, 14 * e, X + 22 * e, -14 * e, 4 * (1 - s) + 1, C[3], (1 - s) * fa);
    for (let i = 0; i < 12; i++) { const an = h(i + 6) * 6.28, d = 6 + 38 * e * (0.4 + h(i + 2)); p.line(X + Math.cos(an) * d * 0.5, Math.sin(an) * d * 0.5, X + Math.cos(an) * d, Math.sin(an) * d, i % 2 ? C[4] : C[3], (1 - s) * fa); }
  }
}
