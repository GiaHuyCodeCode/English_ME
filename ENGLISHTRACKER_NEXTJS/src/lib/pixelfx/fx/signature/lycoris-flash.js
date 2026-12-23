// Hand-drawn: Chisato Nishikigi's Lycoris Flash weaves crimson spider-lily dodge arcs and triple non-lethal flash-muzzle bursts.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Lycoris flash", desc: "Lightning-fast crimson dodge ribbons frame triple non-lethal golden-red muzzle flash bursts.", tags: ["signature", "gun", "speed", "flash", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.88, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 430 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.76, 1);
  bladeStroke(p, [-88, 36], [-24, -46], [56, 26], ease(u * 1.45), Math.max(0, u - 0.4), 16, C[0], C[1], C[2], fa);
  const shots = [[-48, -22], [-12, 18], [32, -8]];
  for (let i = 0; i < shots.length; i++) {
    if (u > 0.14 + i * 0.12) {
      const [sx, sy] = shots[i], e = ease(Math.min(1, (u - 0.14 - i * 0.12) / 0.45));
      p.beam(sx, sy, sx + 74 * e, sy, 14 * (1 - e * 0.3), C[0], 0.85 * fa);
      p.beam(sx, sy, sx + 74 * e, sy, 8 * (1 - e * 0.3), C[1], fa);
      p.beam(sx, sy, sx + 74 * e, sy, 3.5, WHITE, fa);
      shockRing(p, sx + 56 * e, sy, 10 + 22 * e, 10 + 22 * e, 4.5, C[2], fa);
    }
  }
  if (u > 0.4) burst(p, 52, -4, (u - 0.4) / 0.6, C, fa, h, 1.25);
}
