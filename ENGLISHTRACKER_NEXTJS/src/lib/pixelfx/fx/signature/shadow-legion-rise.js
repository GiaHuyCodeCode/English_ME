// Procedural: Shadow Legion Rise — dark shadow pool on the floor with glowing-eyed shadow knights emerging upward.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";

export const meta = {
  name: "Shadow legion rise",
  desc: "A shadow domain spreads across the floor and armored shadow soldiers with glowing eyes rise from beneath.",
  tags: ["signature", "shadow", "summon", "manhwa", "one-shot"],
  size: [240, 150],
  origin: [120, 112],
  duration: 1.1,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 419 },
};

export function draw(p, t, o) {
  const C = ramp(o);
  const h = rnd(o.seed);
  const u = t / meta.duration;
  const fa = fade(u, 0.84, 1);
  const pool = ease(Math.min(1, u / 0.25));

  p.ellipse(0, 6, 68 * pool, 11 * pool, C[0], 0.88 * fa);
  shockRing(p, 0, 6, 68 * pool, 11 * pool, 1.5, C[3], 0.85 * fa);

  const knights = 6;
  for (let i = 0; i < knights; i++) {
    const k = ease(Math.min(1, Math.max(0, (u - 0.14 - i * 0.06) / 0.28)));
    if (k <= 0) continue;
    const x = (i - (knights - 1) / 2) * 24 + (i % 2 ? 4 : -4);
    const y = i % 2 ? 4 : -2;
    const H = 20 * k;
    p.glow(x, y - H * 0.5, 14, C[2], 0.32 * fa);
    p.rect(x - 4, y - H, 8, H, C[1], fa);
    p.disc(x, y - H - 3, 4.2, C[1], fa);
    p.tri(x - 4, y - H - 5, x, y - H - 11, x + 4, y - H - 5, C[2], fa);
    if (k > 0.45) {
      p.rect(x - 2.5, y - H - 4, 2, 1.4, WHITE, fa);
      p.rect(x + 0.8, y - H - 4, 2, 1.4, WHITE, fa);
    }
  }

  for (let i = 0; i < 16; i++) {
    const ph = (u * 1.4 + h(i)) % 1;
    p.dot((h(i + 5) - 0.5) * 110, 6 - ph * 56, i % 2 ? C[3] : C[4], (1 - ph) * 0.75 * fa);
  }
}
