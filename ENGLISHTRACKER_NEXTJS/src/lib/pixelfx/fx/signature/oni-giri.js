// Hand-drawn: three blades in one cut, crossing on the target while a demon's face glares out of the air (Santoryu: Oni Giri, Rengoku Oni Giri).
import { WHITE } from "../../core/index.js";
import { ramp, ease, fade, bladeStroke, oniFace, PAL5 } from "./_sig.js";

export const meta = {
  name: "Oni Giri", desc: "Three tapered blade strokes sweep in from three sides and cross on one point; an oni mask flares behind the cut, then a ring bursts and the strokes burn out.",
  tags: ["signature", "slash", "demon", "triple", "impact", "one-shot"], size: [180, 130], origin: [90, 66], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 5 },
};

const CUTS = [[[-56, 32], [-6, -3], [52, -36]], [[-50, -34], [5, 3], [56, 30]], [[-27, 46], [8, -5], [29, -50]]];

export function draw(p, t, o) {
  const C = ramp(o), fa = fade(t, 0.55, 0.8);
  const face = Math.min(1, Math.max(0, (t - 0.18) / 0.12)) * Math.min(1, fa * 1.6);
  if (face > 0) {
    p.glow(0, -4, 46, C[2], 0.28 * face);
    oniFace(p, 0, -4, 19 + 5 * ease((t - 0.18) / 0.5), C[1], C[0], C[4], 0.8 * face);
  }
  CUTS.forEach(([a, b, c], i) => {
    const age = t - i * 0.06, head = Math.min(1, Math.max(0, age / 0.13)), tail = Math.min(0.92, Math.max(0, (age - 0.2) / 0.3));
    bladeStroke(p, a, b, c, head, tail, 7 - i * 0.6, C[3], C[2], WHITE, fa);
  });
  const hit = t - 0.19;
  if (hit > 0 && hit < 0.3) {
    const s = ease(hit / 0.3);
    p.ring(0, -4, 6 + 40 * s, 3, C[3], (1 - s) * 0.9);
    p.glow(0, -4, 22 + 18 * s, WHITE, 0.55 * (1 - s));
    for (let i = 0; i < 10; i++) { const an = i * 0.628 + 0.3, d = 10 + 44 * s; p.dot(Math.cos(an) * d, -4 + Math.sin(an) * d * 0.8, i % 2 ? C[4] : C[3], 1 - s); }
  }
}
