// Hand-drawn: the body wrapped in lightning, then a blink of three streaks cutting across the target at speeds no eye keeps up with (Godspeed, Thunderbolt, Lightning Palm).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bolt, PAL5 } from "./_sig.js";

export const meta = {
  name: "Godspeed", desc: "Crackling arcs flare round the hero, three parallel lightning streaks fly out in staggered order, then three claw-like slashes of white light stripe the target.",
  tags: ["signature", "lightning", "dash", "directional", "one-shot"], size: [260, 110], origin: [14, 55], duration: 0.7, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 61, reach: 150 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.72, 1), X = o.reach - 8;
  if (u < 0.3) { p.glow(0, 0, 28, C[3], 0.4); for (let i = 0; i < 9; i++) { const an = h(i + Math.floor(t * 30)) * 6.28, a2 = an + (h(i + 3) - 0.5); p.line(Math.cos(an) * 5, Math.sin(an) * 7, Math.cos(a2) * (14 + 12 * h(i + 7)), Math.sin(a2) * (18 + 12 * h(i + 7)), i % 2 ? WHITE : C[3], 0.95); } }
  for (let l = 0; l < 3; l++) {
    const st = 0.16 + l * 0.07; if (u < st) continue;
    const k = ease(Math.min(1, (u - st) / 0.14)), y = (l - 1) * 11;
    bolt(p, 0, y, X * (0.9 + 0.1 * l * 0.3), y * 0.5, k, 22, h, 5 + l * 17, C[2 + (l % 2)], l === 1 ? WHITE : C[4], fa * (u < st + 0.3 ? 1 : fade(u, st + 0.3, 1)));
  }
  const s = (u - 0.42) / 0.58;
  if (s > 0) {
    const e = ease(Math.min(1, s * 2.5));
    for (let l = 0; l < 3; l++) { const y0 = -30 + l * 11 - 8 * (1 - e); p.beam(X - 10 * e + l * 3 - 14, y0, X + 28 * e + l * 3 - 14, y0 + 46 * e, 3.4 * (1 - s) + 0.8, l === 1 ? WHITE : C[3], (1 - s) * fa); }
    p.glow(X, 0, 20 + 20 * e, C[3], 0.6 * (1 - s));
    for (let i = 0; i < 10; i++) { const an = h(i + 9) * 6.28, d = 6 + 36 * e * (0.4 + h(i + 2)); p.line(X + Math.cos(an) * d * 0.5, Math.sin(an) * d * 0.5, X + Math.cos(an) * d, Math.sin(an) * d, i % 2 ? C[4] : C[3], (1 - s) * fa); }
  }
}
