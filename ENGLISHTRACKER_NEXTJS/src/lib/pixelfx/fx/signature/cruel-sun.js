// Hand-drawn: a second sun falls onto the field, flames boiling off its rim, and detonates (Cruel Sun, Sunshine).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, easeIn, fade, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Cruel sun", desc: "A ball of white-gold fire swells overhead with a corona of rays and licking flames, drops on the target in one heavy motion and blooms into a shock of light.",
  tags: ["signature", "fire", "sun", "drop", "ultimate", "one-shot"], size: [200, 170], origin: [100, 96], duration: 1.1, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 33 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1);
  const grow = ease(Math.min(1, u / 0.35)), fall = easeIn(Math.min(1, Math.max(0, (u - 0.3) / 0.28)));
  const y = -70 + fall * 70, R = (10 + 26 * grow) * (1 + 0.4 * Math.max(0, (u - 0.58) * 3));
  if (u < 0.64) {
    p.glow(0, y, R * 2.6, C[3], 0.5 * grow);
    rays(p, 0, y, 18, R * 0.9, R * 1.9, 0.09, t * 2, C[3], 0.75 * grow);
    for (let i = 0; i < 22; i++) { const an = (i / 22) * 6.28 + t * 1.2, fl = 5 + 10 * h(i) * (0.5 + 0.5 * Math.sin(t * 26 + i)); p.tri(Math.cos(an - 0.14) * R, y + Math.sin(an - 0.14) * R, Math.cos(an + 0.14) * R, y + Math.sin(an + 0.14) * R, Math.cos(an) * (R + fl), y + Math.sin(an) * (R + fl), i % 2 ? C[2] : C[3], 0.9); }
    if (fall > 0) for (let i = 1; i < 6; i++) p.ellipse(0, y - i * 8, R * (1 - i * 0.12), 4, C[2], 0.3 * (1 - i / 6));
    p.disc(0, y, R, C[2], 1); p.disc(0, y, R * 0.8, C[3], 1); p.disc(0, y, R * 0.52, C[4], 1); p.disc(0, y, R * 0.3, WHITE, 1);
  } else {
    const s = ease((u - 0.64) / 0.36);
    p.glow(0, 0, 40 + 60 * s, WHITE, 0.9 * (1 - s));
    p.disc(0, 0, 30 * (1 - s) + 4, WHITE, 1 - s);
    rays(p, 0, 0, 12, 10, 20 + 70 * s, 0.2, 0.2, C[3], (1 - s) * fa); shockRing(p, 0, 22, 14 + 90 * s, 5 + 9 * s, 3, C[3], (1 - s) * fa);
    p.ring(0, 0, 10 + 50 * s, 4, C[2], (1 - s) * fa);
    for (let i = 0; i < 22; i++) { const an = h(i + 9) * 6.28, d = 12 + 62 * s * (0.4 + h(i + 5)); p.dot(Math.cos(an) * d, Math.sin(an) * d * 0.8 - 14 * s, i % 2 ? C[4] : C[3], (1 - s) * fa); }
  }
}
