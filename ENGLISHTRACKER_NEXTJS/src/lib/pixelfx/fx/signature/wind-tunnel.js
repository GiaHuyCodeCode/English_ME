// Hand-drawn: a palm unwraps its prayer beads and a black hole opens, sucking all in with talismans swirling (Kazaana: Wind Tunnel).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, PAL5 } from "./_sig.js";
export const meta = { name: "Wind tunnel", desc: "A black pit with a bright rim opens on the palm, spiral arms of wind and paper charms are dragged inwards, then it seals with a bead ring.", tags: ["signature", "vortex", "suction", "charm", "one-shot"], size: [220, 140], origin: [110, 74], duration: 1.1, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 165 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.85, 1), op = ease(Math.min(1, u / 0.25)) * (1 - ease(Math.max(0, (u - 0.8) / 0.2)));
  for (let j = 0; j < 5; j++) { let px = 0, py = 0; for (let i = 1; i <= 30; i++) { const an = i * 0.26 + j * 1.26 - t * 5, d = (3 + i * 1.7) * op, x = Math.cos(an) * d, y = Math.sin(an) * d * 0.75; p.beam(px, py, x, y, 3.2 - i * 0.08, C[2], (1 - i / 34) * 0.7 * fa); px = x; py = y; } }
  p.disc(0, 0, 11 * op, C[0], fa); p.ring(0, 0, 12 * op, 2.5, C[3], fa); p.ring(0, 0, 15 * op, 1, C[4], 0.7 * fa);
  for (let i = 0; i < 9; i++) { const ph = (u * 1.3 + h(i)) % 1, an = h(i + 3) * 6.28 + ph * 5, d = 56 * (1 - ph) * op + 6; const x = Math.cos(an) * d, y = Math.sin(an) * d * 0.75; p.rect(x - 2, y - 3, 4, 6, i % 2 ? C[4] : WHITE, (1 - ph * 0.4) * fa); p.dot(x, y, C[1], fa); }
  if (u > 0.82) { const s = (u - 0.82) / 0.18; for (let i = 0; i < 10; i++) { const an = i * 0.628; p.disc(Math.cos(an) * (10 + 20 * s), Math.sin(an) * (10 + 20 * s) * 0.75, 2, C[3], (1 - s) * fa); } }
}
