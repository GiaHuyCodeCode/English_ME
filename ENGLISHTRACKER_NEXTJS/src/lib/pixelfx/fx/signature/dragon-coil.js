// Hand-drawn: a serpent dragon of energy coiling forward, scaled body, horned head and whiskers (water dragon, fire dragon, Hokuto dragon).
import { WHITE } from "../../core/index.js";
import { ramp, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Dragon coil", desc: "A long sinuous dragon of light swims forward and bites, its belly pale, its back scaled, its head horned.",
  tags: ["signature", "dragon", "serpent", "directional", "one-shot"], size: [250, 110], origin: [12, 55], duration: 1.0, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 2 },
};

export function draw(p, t, o) {
  const C = ramp(o), u = t / meta.duration, fa = fade(u, 0.82, 1);
  const hx = 26 + ease(u * 1.1) * 170, N = 30;
  for (let i = N; i >= 0; i--) {
    const x = hx - i * 6, a = i * 0.45 - t * 12, y = Math.sin(a) * (18 - i * 0.3), r = Math.max(2.4, 9 - i * 0.2);
    if (x < -6) continue;
    p.disc(x, y, r + 1, C[0], fa);
    p.disc(x, y, r, i % 4 < 2 ? C[2] : C[1], fa);
    p.disc(x, y + r * 0.35, r * 0.55, C[3], fa);
    if (i % 3 === 0) p.dot(x, y - r - 1.5, C[3], fa);
    if (i === 12 || i === 20) p.glow(x, y, r * 3, C[3], 0.25 * fa);
  }
  const y0 = Math.sin(-t * 12) * 18;
  p.disc(hx + 8, y0 - 1, 10, C[0], fa); p.disc(hx + 8, y0 - 1, 9, C[2], fa); p.disc(hx + 8, y0 + 3, 5, C[3], fa);
  p.rect(hx + 13, y0 + 1, 14, 7, C[0], fa); p.rect(hx + 13, y0 + 2, 13, 5, C[2], fa); p.rect(hx + 14, y0 + 6, 12, 2, C[3], fa);
  for (const s of [-1, 1]) p.beam(hx + 4, y0 - 7, hx - 6 + s * 2, y0 - 19 + s * 2, 3, C[4], fa);
  p.line(hx + 24, y0 + 4, hx + 42, y0 - 6 + Math.sin(t * 20) * 3, C[3], fa); p.line(hx + 24, y0 + 6, hx + 40, y0 + 8 + Math.sin(t * 20) * 3, C[3], fa);
  p.rect(hx + 11, y0 - 4, 4, 3, WHITE, fa); p.rect(hx + 21, y0 + 2, 1, 2, C[0], fa);
  p.glow(hx + 8, y0, 30, C[3], 0.4 * fa);
}
