// Hand-drawn: a pink band of gum as elastic as a muscle, stretched out to the target with a card suit pressed into its end (Bungee Gum, Texture Surprise).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Bungee gum", desc: "A ribbon of pink gum shoots from the hero's hand with a wobble, a heart on its end sticks to the target, then the ribbon snaps taut and pulls with a whip crack.",
  tags: ["signature", "elastic", "projectile", "directional", "one-shot"], size: [260, 100], origin: [14, 50], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 59, reach: 150 },
};

function heart(p, x, y, s, c, edge, a) { p.disc(x - s * 0.5, y - s * 0.3, s * 0.6, edge, a); p.disc(x + s * 0.5, y - s * 0.3, s * 0.6, edge, a); p.tri(x - s * 1.08, y - s * 0.05, x + s * 1.08, y - s * 0.05, x, y + s * 1.2, edge, a); p.disc(x - s * 0.48, y - s * 0.34, s * 0.42, c, a); p.disc(x + s * 0.48, y - s * 0.34, s * 0.42, c, a); p.tri(x - s * 0.8, y - s * 0.02, x + s * 0.8, y - s * 0.02, x, y + s * 0.92, c, a); }

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), X = o.reach - 8;
  const out = ease(Math.min(1, u / 0.3)), tip = 6 + out * (X - 6), taut = u > 0.45 ? ease((u - 0.45) / 0.15) : 0;
  const N = 22; let px = 6, py = 0;
  for (let i = 1; i <= N; i++) {
    const s = i / N, x = 6 + (tip - 6) * s, wob = (1 - taut) * Math.sin(s * 9 + t * 22) * 9 * (1 - out * 0.5) * Math.sin(Math.PI * s), y = wob, w = 5 * (1 - taut * 0.6) + 2 * Math.sin(s * 3);
    p.beam(px, py, x, y, w + 2, C[1], 0.8 * fa); p.beam(px, py, x, y, w, C[2], fa); p.beam(px, py, x, y - w * 0.15, w * 0.4, C[3], fa); px = x; py = y;
  }
  heart(p, tip + 2, 0, 7, C[3], C[1], fa);
  for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) p.disc(tip - 14 - i * 10, sx * (5 + i * 3), 1.6, C[3], 0.8 * fa);
  const s = (u - 0.6) / 0.4;
  if (s > 0) { const e = ease(s); p.ring(X, 0, 5 + 28 * e, 3, C[3], (1 - s) * fa); p.glow(X, 0, 12 + 22 * e, C[4], 0.55 * (1 - s)); for (let i = 0; i < 6; i++) heart(p, X + Math.cos(i * 1.05) * (8 + 34 * e), Math.sin(i * 1.05) * (8 + 34 * e) * 0.8, 2.6, C[4], C[2], (1 - s) * fa); }
}
