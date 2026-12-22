// Hand-drawn 2-act signature (Denji — Chainsaw Man: Chainsaw Arm):
// Act 1 (u < 0.54): Toothed chainsaw blade revs up and chews diagonally through the target spraying sparks.
// Act 2 (u >= 0.54): Ripping cross-tear explosion with glow, shockRing, rays & crimson mist spray.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Chainsaw rev",
  desc: "A toothed blade revs up, chews through the target spraying sparks, and rips open a crimson shockwave.",
  tags: ["signature", "chainsaw", "slash", "blood", "one-shot"],
  size: [220, 140],
  origin: [110, 76],
  duration: 0.9,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 157 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  if (u < 0.56) {
    const k = ease(Math.min(1, u / 0.22)), sw = ease(Math.min(1, Math.max(0, (u - 0.16) / 0.4))), an = -1.05 + sw * 1.45;
    const L = 58 * k, ex = Math.cos(an) * L, ey = Math.sin(an) * L, nx = -Math.sin(an) * 7, ny = Math.cos(an) * 7;
    p.glow(ex * 0.6, ey * 0.6, 18, C[3], 0.5 * fa);
    p.poly([[-nx, -ny], [ex - nx, ey - ny], [ex + nx, ey + ny], [nx, ny]], C[1], fa);
    p.poly([[-nx * 0.6, -ny * 0.6], [ex - nx * 0.6, ey - ny * 0.6], [ex + nx * 0.6, ey + ny * 0.6], [nx * 0.6, ny * 0.6]], C[2], fa);
    for (let i = 0; i < 14; i++) {
      const s = ((i / 14 + t * 3.2) % 1), x = ex * s, y = ey * s;
      p.tri(x + nx, y + ny, x + nx * 1.7 + Math.cos(an) * 2, y + ny * 1.7 + Math.sin(an) * 2, x + nx + Math.cos(an) * 4, y + ny + Math.sin(an) * 4, WHITE, fa);
      p.tri(x - nx, y - ny, x - nx * 1.7 + Math.cos(an) * 2, y - ny * 1.7 + Math.sin(an) * 2, x - nx + Math.cos(an) * 4, y - ny + Math.sin(an) * 4, C[4], fa);
    }
    p.disc(ex, ey, 5, C[3], fa);
  } else {
    const e = ease((u - 0.56) / 0.44);
    p.glow(24, 4, 30 + 48 * e, C[3], 0.85 * (1 - e * 0.8) * fa);
    p.beam(-52, -36, 72, 36, 7 * (1 - e) + 1.5, C[2], (1 - e * 0.5) * fa);
    p.beam(-52, -36, 72, 36, 3 * (1 - e) + 1, WHITE, (1 - e * 0.6) * fa);
    rays(p, 24, 4, 12, 5, 14 + 54 * e, 0.14, 0.25, C[4], (1 - e * 0.6) * fa);
    shockRing(p, 24, 14, 10 + 66 * e, 4 + 8 * e, 2.5, C[2], (1 - e * 0.5) * fa);
    burst(p, 24, 4, e, C, fa * 0.9, h, 1.05);
    for (let i = 0; i < 20; i++) {
      const sp = 20 + 56 * h(i), an2 = -2.1 + 1.5 * h(i + 5);
      p.disc(24 + Math.cos(an2) * sp * e, 4 + Math.sin(an2) * sp * e + 60 * e * e * 0.4, 2, i % 2 ? C[2] : C[3], (1 - e) * fa);
    }
  }
}
