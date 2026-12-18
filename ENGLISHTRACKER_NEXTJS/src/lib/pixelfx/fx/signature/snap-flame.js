// Hand-drawn: two fingers snap, and a line of sparks ignites the air into one long flare (Flame Alchemy: Snap Ignition, Flame Lance).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, PAL5 } from "./_sig.js";

export const meta = {
  name: "Snap flame", desc: "A spark flickers at the hero's glove, a thin line of glowing points runs to the target and the air along it goes off in a chain of flame bursts ending in a tall pillar.",
  tags: ["signature", "fire", "alchemy", "directional", "impact", "one-shot"], size: [260, 130], origin: [14, 68], duration: 0.85, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 93, reach: 150 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), X = o.reach - 8;
  if (u < 0.2) { const k = u / 0.2; p.glow(0, 0, 8 + 8 * k, C[3], 0.8); rays(p, 0, 0, 8, 2, 4 + 9 * k, 0.2, 0.4, WHITE, 1 - k * 0.3); }
  const run = ease(Math.min(1, Math.max(0, (u - 0.12) / 0.16)));
  if (run > 0) for (let i = 0; i < 26; i++) { const s = i / 26; if (s > run) break; p.dot(s * X, Math.sin(s * 14) * 1.4, i % 3 ? C[3] : WHITE, u < 0.5 ? 1 : fa); }
  for (let i = 0; i < 6; i++) {
    const st = 0.26 + i * 0.045; if (u < st) continue; const k = (u - st) / 0.3; if (k > 1) continue;
    const bx = X * (0.12 + i * 0.16), e = ease(k), r = 6 + 12 * e;
    p.glow(bx, 0, r * 2.4, C[3], 0.6 * (1 - k)); p.disc(bx, 0, r, C[2], 1 - k * 0.6); p.disc(bx, 0, r * 0.6, C[3], 1 - k * 0.5); p.disc(bx, 0, r * 0.28, WHITE, 1 - k);
    for (let j = 0; j < 4; j++) { const an = -2.6 + j * 0.55; p.tri(bx + Math.cos(an) * r * 0.7 - 2, Math.sin(an) * r * 0.7, bx + Math.cos(an) * r * 0.7 + 2, Math.sin(an) * r * 0.7, bx + Math.cos(an) * (r + 8 + 6 * h(i + j)), Math.sin(an) * (r + 8 + 6 * h(i + j)), C[2], (1 - k) * fa); }
  }
  const pl = (u - 0.52) / 0.48;
  if (pl > 0) { const e = ease(Math.min(1, pl * 1.5)), Hh = 56 * e, W = 13 * (1 - pl * 0.4); p.poly([[X - W, 18], [X + W, 18], [X + 4 * Math.sin(t * 20), 18 - Hh]], C[1], (1 - pl * 0.6) * fa); p.poly([[X - W * 0.6, 18], [X + W * 0.6, 18], [X, 18 - Hh * 0.8]], C[2], (1 - pl * 0.6) * fa); p.poly([[X - 3, 18], [X + 3, 18], [X, 18 - Hh * 0.55]], C[3], (1 - pl * 0.5) * fa); p.glow(X, 4, 26 * e, C[3], 0.5 * (1 - pl)); }
}
