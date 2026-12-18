// Hand-drawn: a turquoise stage light, music notes bursting into a wave and a hundred glow-sticks swinging (Miku: World is Mine / concert).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, burst, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Concert wave", desc: "Spotlight beams fan out, notes and a sound-wave ring of equaliser bars rise, and confetti stars pop off the last chord.", tags: ["signature", "music", "concert", "wave", "one-shot"], size: [220, 150], origin: [110, 86], duration: 1.1, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 213 } };
function note(p, x, y, s, c, a) { p.disc(x, y, 2.4 * s, c, a); p.beam(x + 2 * s, y, x + 2 * s, y - 9 * s, 1.2 * s, c, a); p.beam(x + 2 * s, y - 9 * s, x + 6 * s, y - 6 * s, 1.4 * s, c, a); }
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.85, 1), k = ease(Math.min(1, u / 0.3));
  for (let i = 0; i < 5; i++) { const an = -1.57 + (i - 2) * 0.3 + Math.sin(t * 4 + i) * 0.08; p.poly([[0, -70], [Math.cos(an - 0.05) * 90, -70 + Math.sin(an - 0.05) * 90 + 90], [Math.cos(an + 0.05) * 90, -70 + Math.sin(an + 0.05) * 90 + 90]].map(([x, y]) => [x * 0.5 + (i - 2) * 6, y * 0.55 - 20]), C[1], 0.25 * k * fa); }
  for (let i = 0; i < 17; i++) { const x = -48 + i * 6, H = (6 + 22 * Math.abs(Math.sin(t * 9 + i * 0.8))) * k; p.rect(x, 12 - H, 4, H, i % 3 ? C[2] : C[3], fa); p.rect(x, 12 - H, 4, 2, WHITE, fa); }
  for (let i = 0; i < 7; i++) { const ph = (u * 1.2 + h(i)) % 1; note(p, (h(i + 2) - 0.5) * 80, 4 - ph * 70, 1.3, i % 2 ? C[3] : C[4], (1 - ph) * fa); }
  if (u > 0.6) { const e = ease((u - 0.6) / 0.4); shockRing(p, 0, 14, 10 + 70 * e, 4 + 16 * e, 2.5, C[3], (1 - e) * fa); burst(p, 0, -10, e, C, fa * 0.8, h, 1); for (let i = 0; i < 12; i++) { const an = h(i) * 6.28, d = 10 + 40 * e; p.beam(Math.cos(an) * d - 2, -10 + Math.sin(an) * d * 0.8, Math.cos(an) * d + 2, -10 + Math.sin(an) * d * 0.8, 1.2, i % 2 ? WHITE : C[4], (1 - e) * fa); } }
}
