// Procedural: Plum Blossom Vortex Qi — logarithmic spiral of 5-petal plum blossoms + sharp sword qi arcs.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, PAL5 } from "./_sig.js";

export const meta = {
  name: "Plum vortex qi",
  desc: "Swirling plum blossom petals spiral outward along twin sword-qi arcs.",
  tags: ["signature", "petal", "murim", "sword", "one-shot"],
  size: [220, 140],
  origin: [110, 72],
  duration: 0.95,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 523 },
};

function blossom(p, x, y, r, rot, C, a) {
  for (let i = 0; i < 5; i++) {
    const an = rot + i * 1.2566;
    p.disc(x + Math.cos(an) * r * 0.6, y + Math.sin(an) * r * 0.6, r * 0.48, C[3], a);
    p.disc(x + Math.cos(an) * r * 0.65, y + Math.sin(an) * r * 0.65, r * 0.3, C[4], a);
  }
  p.dot(x, y, WHITE, a);
}

export function draw(p, t, o) {
  const C = ramp(o);
  const h = rnd(o.seed);
  const u = t / meta.duration;
  const fa = fade(u, 0.8, 1);

  const head = ease(Math.min(1, u / 0.35));
  const tail = Math.max(0, (u - 0.35) / 0.45);
  bladeStroke(p, [-88, 22], [0, -28], [88, 12], head, tail, 4.5, C[2], C[3], WHITE, fa);
  bladeStroke(p, [-76, -18], [8, 22], [84, -14], head, tail, 3.2, C[1], C[4], WHITE, 0.8 * fa);

  for (let i = 0; i < 10; i++) {
    const ph = Math.max(0, Math.min(1, (u - i * 0.04) / 0.55));
    if (ph <= 0) continue;
    const ang = ph * 5.2 + i * 0.62;
    const rad = 8 + ph * 64;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad * 0.62;
    blossom(p, px, py, 3.2 + (i % 3) * 1.6, ang + t * 2, C, (1 - ph * 0.4) * fa);
  }

  for (let i = 0; i < 14; i++) {
    const ph = (u * 1.5 + h(i)) % 1;
    p.dot((h(i + 3) - 0.5) * 120, (h(i + 9) - 0.5) * 70 + ph * 12, C[4], (1 - ph) * fa);
  }
}
