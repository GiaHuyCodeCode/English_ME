// Hand-drawn: a single sword line that blooms: the cut leaves five-petal plum flowers pinned along its path, the last one opens into a full tree (Plum Blossom Sword Technique, Twenty-Four Plum Blossom Swords).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, PAL5 } from "./_sig.js";

export const meta = {
  name: "Plum blossom", desc: "A swift sword line is drawn across the target; at each of five points a five-petal plum flower opens, the last and biggest at the end of the cut, petals drifting off.",
  tags: ["signature", "slash", "petal", "murim", "one-shot"], size: [220, 130], origin: [110, 66], duration: 0.95, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 89 },
};

function flower(p, x, y, r, rot, C, a) {
  for (let i = 0; i < 5; i++) { const an = rot + i * 1.2566; p.disc(x + Math.cos(an) * r * 0.62, y + Math.sin(an) * r * 0.62, r * 0.52, C[3], a); p.disc(x + Math.cos(an) * r * 0.66, y + Math.sin(an) * r * 0.66, r * 0.36, C[4], a); }
  p.disc(x, y, r * 0.3, C[1], a); for (let i = 0; i < 5; i++) p.dot(x + Math.cos(rot + i * 1.2566 + 0.6) * r * 0.2, y + Math.sin(rot + i * 1.2566 + 0.6) * r * 0.2, WHITE, a);
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  const head = ease(Math.min(1, u / 0.3)), tail = Math.min(0.9, Math.max(0, (u - 0.4) / 0.35));
  bladeStroke(p, [-92, 28], [-10, -34], [92, 10], head, tail, 6, C[2], C[3], WHITE, fa);
  const pts = [[-70, 22], [-36, 0], [-2, -14], [38, -8], [80, 6]];
  pts.forEach(([x, y], i) => { const k = ease(Math.min(1, Math.max(0, (u - 0.1 - i * 0.07) / 0.18))); if (k > 0) flower(p, x, y, (i === 4 ? 17 : 8 + i * 1.4) * k, i * 0.7 + t * 1.2, C, fa); });
  const bl = ease(Math.min(1, Math.max(0, (u - 0.5) / 0.25)));
  if (bl > 0) { p.glow(80, 6, 24 * bl, C[3], 0.4 * fa); for (let i = 0; i < 12; i++) { const ph = (u * 1.4 + h(i)) % 1, an = h(i + 9) * 6.28; p.disc(80 + Math.cos(an) * (16 + ph * 36), 6 + Math.sin(an) * (16 + ph * 36) * 0.8 + ph * 14, 1.8, i % 2 ? C[4] : C[3], (1 - ph) * fa); } }
}
