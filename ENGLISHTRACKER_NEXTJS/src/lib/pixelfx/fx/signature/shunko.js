// Hand-drawn: lightning wraps the body like armour, and she vanishes down a streak of white, leaving a line of ghost steps (Shunko / Shunpo).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bolt, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Shunko", desc: "Jagged lightning swirls round the hero, a flat streak shoots to the target with glowing ghost steps, and a thunder-claw lands.", tags: ["signature", "lightning", "dash", "directional", "one-shot"], size: [260, 110], origin: [14, 55], duration: 0.65, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 117, reach: 150 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.7, 1), X = o.reach - 8;
  if (u < 0.28) for (let i = 0; i < 6; i++) { const an = i * 1.05 + t * 14; bolt(p, Math.cos(an) * 6, Math.sin(an) * 10, Math.cos(an + 0.8) * 16, Math.sin(an + 0.8) * 22, 1, 8, h, i * 5 + Math.floor(t * 30), C[3], WHITE, 1 - u * 2); }
  const f = ease(Math.min(1, Math.max(0, (u - 0.2) / 0.22)));
  if (f > 0) { p.beam(0, 0, X * f, 0, 6, C[2], 0.6 * fa); p.beam(0, 0, X * f, 0, 2.5, WHITE, fa); for (let i = 0; i < 4; i++) { const x = X * f * (0.2 + i * 0.22); p.rect(x - 2, -9, 4, 18, C[3], 0.4 * fa); p.dot(x, -12, WHITE, 0.8 * fa); } bolt(p, 0, 0, X * f, 0, 1, 12, h, 70, C[3], WHITE, fa); }
  if (u > 0.4) { const e = ease((u - 0.4) / 0.6); for (let j = 0; j < 3; j++) p.beam(X - 8 + j * 6, -14 * e, X + 10 + j * 6, 16 * e, 2.2, WHITE, (1 - e) * fa); burst(p, X, 0, e, C, fa, h, 1.1); }
}
