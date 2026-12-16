// Hand-drawn: a rapid flurry of fists landing round the target with speed lines and flashes (Hokuto, Pegasus Meteor Fist, Gear Second, Ora).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Fist rush", desc: "Ten fists land in rapid order round the target, each with speed lines and a star flash; the last is the biggest.",
  tags: ["signature", "fist", "barrage", "impact", "one-shot"], size: [170, 120], origin: [85, 70], duration: 0.95, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 11 },
};

function fist(p, x, y, s, C, a) {
  const w = Math.round(11 * s), hh = Math.round(9 * s);
  p.rect(x - 1, y - hh / 2 - 1, w + 2, hh + 2, C[0], a); p.rect(x, y - hh / 2, w, hh, C[2], a);
  for (let f = 0; f < 4; f++) p.rect(x + w - Math.round(3 * s), y - hh / 2 + Math.round(f * hh / 4), Math.round(3 * s), Math.max(1, Math.round(hh / 4) - 1), C[3], a);
  p.rect(x + 1, y - hh / 2, w - 4, 1, WHITE, a); p.rect(x - 3 * s, y - hh / 2 + 1, Math.round(4 * s), hh - 2, C[1], a);
}

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), fa = fade(t, 0.8, 0.95), N = 10;
  for (let i = 0; i < N; i++) {
    const age = t - i * 0.07;
    if (age < 0 || age > 0.2) continue;
    const big = i === N - 1, s = big ? 2.3 : 1, a = age < 0.14 ? fa : fa * 0.5;
    const x = big ? -6 : (h(i) - 0.5) * 56, y = big ? -6 : (h(i + 3) - 0.5) * 40 - 6;
    for (let l = 0; l < 3; l++) p.line(x - 54 * s, y + (l - 1) * 4 * s, x - 14 * s, y + (l - 1) * 4 * s, C[3], a);
    fist(p, x, y, s, C, a);
    if (age < 0.09) { p.line(x + 14 * s, y, x + 28 * s, y, WHITE, a); p.line(x + 21 * s, y - 8 * s, x + 21 * s, y + 8 * s, WHITE, a); p.glow(x + 21 * s, y, 20 * s, C[3], 0.6); }
    if (big) p.ring(x + 14, y, 8 + 44 * (age / 0.2), 4, C[3], a);
  }
}
