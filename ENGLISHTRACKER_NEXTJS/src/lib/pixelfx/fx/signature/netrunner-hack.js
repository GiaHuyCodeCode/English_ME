// Hand-drawn: a glitching hex terminal, a stream of green code falling, and a crescent of moon-light flashes as the target's systems fry (Netrunner: Sandevistan hack).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Netrunner hack", desc: "Binary rain streams down over the target and a white-out clears.", tags: ["signature", "cyber", "glitch", "hack", "one-shot"], size: [200, 150], origin: [100, 80], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 205 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), k = ease(Math.min(1, u / 0.25)), W = 36 * k, H = 26 * k;
  // No box: the corner brackets, scan lines and offset slices drew a hard green rectangle around the target, and on a
  // phone that many full-rectangle fills stalled the frame. The code rain now fades out toward its edges instead.
  for (let c = 0; c < 10; c++) for (let r = 0; r < 4; r++) { const x = -W + 4 + c * 7.2, y = -H + ((t * 50 * (0.6 + h(c)) + r * 10 + c * 5) % (2 * H)); const edge = 1 - Math.min(1, Math.hypot(x / W, y / H)) ** 2; if (u > 0.2 && edge > 0.05) p.rect(x, y, 3, 4, (c + r) % 3 ? C[3] : C[4], (1 - r / 4) * 0.7 * fa * edge); }
  if (u > 0.7) { const e = ease((u - 0.7) / 0.3); p.disc(0, 0, 40 * e, WHITE, (1 - e) * 0.5); p.arc(0, 0, 30 * e + 4, 4, -2.2, -0.9, WHITE, (1 - e)); shockRing(p, 0, 0, 10 + 60 * e, 6 + 40 * e, 2, C[3], (1 - e) * fa); }
}
