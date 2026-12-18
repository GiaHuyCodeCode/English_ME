// Hand-drawn: a pair of shadow hounds, black and white, rise from the floor in a ripple and lunge at the target (Ten Shadows: Divine Dogs).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Divine dogs", desc: "A dark pool opens, two hound silhouettes with pricked ears and glowing eyes leap out and snap down on the target.", tags: ["signature", "shadow", "beast", "summon", "one-shot"], size: [220, 140], origin: [110, 92], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 163 } };
function dog(p, x, y, s, body, edge, eye, a) { p.ellipse(x, y, 14 * s, 7 * s, body, a); p.disc(x + 14 * s, y - 5 * s, 6 * s, body, a); p.poly([[x + 17 * s, y - 6 * s], [x + 27 * s, y - 3 * s], [x + 17 * s, y - 1 * s]], body, a); p.tri(x + 10 * s, y - 9 * s, x + 12 * s, y - 17 * s, x + 16 * s, y - 9 * s, body, a); p.tri(x + 15 * s, y - 9 * s, x + 19 * s, y - 16 * s, x + 20 * s, y - 8 * s, body, a); p.polyline([[x - 13 * s, y - 2 * s], [x - 22 * s, y - 8 * s], [x - 26 * s, y - 14 * s]], body, a); for (const l of [-9, -3, 5, 11]) p.beam(x + l * s, y + 5 * s, x + l * s + 3, y + 13 * s, 3 * s, body, a); p.disc(x + 15 * s, y - 6 * s, 1.6 * s, eye, a); p.arc(x, y, 14 * s, 1.4, -2.9, -0.2, edge, a * 0.8); }
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), k = ease(Math.min(1, u / 0.3));
  p.ellipse(0, 12, 40 * k, 9 * k, C[0], 0.9 * fa); shockRing(p, 0, 12, 10 + 50 * k, 3 + 10 * k, 1.5, C[2], (1 - k) * 0.8 * fa);
  const f = ease(Math.min(1, Math.max(0, (u - 0.25) / 0.4)));
  dog(p, -50 + 56 * f, 6 - 20 * Math.sin(f * 3.14), 1, C[0], C[3], WHITE, fa); dog(p, -66 + 72 * f, 10 - 12 * Math.sin(f * 3.14), 0.9, C[1], C[4], C[3], fa);
  if (u > 0.55) burst(p, 14, -2, ease((u - 0.55) / 0.45), C, fa * 0.8, h, 1);
}
