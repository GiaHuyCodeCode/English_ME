// Hand-drawn 2-act signature (Miroku — Kazaana: Wind Tunnel):
// Act 1 (u < 0.72): A black void vortex opens and drags spiral wind arms and paper charms inward.
// Act 2 (u >= 0.72): The vortex collapses and seals in a radiant prayer-bead shockwave with rays & shockRing.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Wind tunnel",
  desc: "A black pit opens with spiral wind arms and paper charms dragged inward, then seals in a glowing shockwave.",
  tags: ["signature", "vortex", "suction", "charm", "one-shot"],
  size: [220, 140],
  origin: [110, 74],
  duration: 1.1,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 165 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.85, 1);
  if (u < 0.72) {
    const op = ease(Math.min(1, u / 0.24));
    p.glow(0, 0, 26 * op, C[3], 0.45 * op * fa);
    for (let j = 0; j < 5; j++) {
      let px = 0, py = 0;
      for (let i = 1; i <= 26; i++) {
        const an = i * 0.28 + j * 1.26 - t * 5.5, d = (3 + i * 1.9) * op;
        const x = Math.cos(an) * d, y = Math.sin(an) * d * 0.75;
        p.beam(px, py, x, y, 3.2 - i * 0.08, C[2], (1 - i / 30) * 0.75 * fa);
        px = x; py = y;
      }
    }
    p.disc(0, 0, 12 * op, C[0], fa);
    p.ring(0, 0, 13 * op, 2.5, C[3], fa);
    p.ring(0, 0, 16 * op, 1, C[4], 0.75 * fa);
    for (let i = 0; i < 9; i++) {
      const ph = (u * 1.4 + h(i)) % 1, an = h(i + 3) * 6.28 + ph * 5, d = 58 * (1 - ph) * op + 6;
      const x = Math.cos(an) * d, y = Math.sin(an) * d * 0.75;
      p.rect(x - 2, y - 3, 4, 6, i % 2 ? C[4] : WHITE, (1 - ph * 0.4) * fa);
    }
  } else {
    const s = ease((u - 0.72) / 0.28);
    p.glow(0, 0, 28 + 46 * s, C[3], 0.85 * (1 - s * 0.75) * fa);
    p.disc(0, 0, 18 * (1 - s) + 3, WHITE, (1 - s * 0.6) * fa);
    rays(p, 0, 0, 10, 5, 14 + 52 * s, 0.14, 0.2, C[4], (1 - s * 0.5) * fa);
    shockRing(p, 0, 10, 12 + 64 * s, 5 + 8 * s, 2.5, C[3], (1 - s * 0.45) * fa);
    for (let i = 0; i < 12; i++) {
      const an = i * 0.523;
      p.disc(Math.cos(an) * (12 + 44 * s), Math.sin(an) * (12 + 44 * s) * 0.75, 2.4, C[3], (1 - s) * fa);
    }
  }
}
