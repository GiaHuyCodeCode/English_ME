// Hand-drawn: Makima's crimson control chains criss-cross the arena, a golden ringed eye flares, and a blazing "BANG!" beam blasts through.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Control chains",
  desc: "Thick crimson chains snap in from four corners around a glowing ringed eye, then a blinding invisible shot explodes across the target.",
  tags: ["signature", "chains", "dark", "impact", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 1.0,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 301 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const lock = ease(Math.min(1, u / 0.32));
  const corners = [[-96, -58], [96, -56], [-92, 54], [94, 52]];
  for (let i = 0; i < corners.length; i++) {
    const [cx, cy] = corners[i];
    const ex = cx + (0 - cx) * lock, ey = cy + (0 - cy) * lock;
    p.beam(cx, cy, ex, ey, 7, C[1], 0.55 * fa);
    p.beam(cx, cy, ex, ey, 4, C[2], fa);
    const links = Math.max(3, Math.floor(8 * lock));
    for (let j = 1; j < links; j++) {
      const s = j / links, lx = cx + (ex - cx) * s, ly = cy + (ey - cy) * s;
      p.ellipse(lx, ly, 4.5, 2.5, j % 2 ? C[3] : C[4], fa);
      p.dot(lx, ly, C[0], fa);
    }
  }
  if (u > 0.12) {
    const er = ease(Math.min(1, (u - 0.12) / 0.25));
    p.glow(0, -4, 34 * er, C[2], 0.65 * fa);
    p.disc(0, -4, 15 * er, C[3], fa);
    p.ring(0, -4, 15 * er, 2.5, C[0], fa);
    p.ring(0, -4, 10 * er, 2, C[1], fa);
    p.ring(0, -4, 5.5 * er, 1.5, C[0], fa);
    p.disc(0, -4, 3 * er, WHITE, fa);
  }
  if (u > 0.42) {
    const e = ease((u - 0.42) / 0.58);
    p.beam(-72, -4, 72 * e, -4, 18 * (1 - e * 0.45), C[2], 0.65 * fa);
    p.beam(-72, -4, 72 * e, -4, 8 * (1 - e * 0.4), C[3], fa);
    p.beam(-72, -4, 72 * e, -4, 3.5, WHITE, fa);
    shockRing(p, 0, -4, 14 + 54 * e, 10 + 36 * e, 3.5, C[3], fa);
    rays(p, 0, -4, 10, 8, 22 + 44 * e, 0.22, u * 3, C[2], 0.85 * fa);
    burst(p, 16 * e, -4, e, C, fa, h, 1.15);
  }
}
