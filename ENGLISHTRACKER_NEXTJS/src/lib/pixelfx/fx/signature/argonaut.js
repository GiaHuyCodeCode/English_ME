// Hand-drawn: a bell chimes, charge builds in a glowing white-gold ring, then one blade of light cleaves down at the speed of sound (Argonaut: Hestia Knife).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Argonaut", desc: "A bell ring and charge gauge fill, then one bright knife of light drops with a bell-shaped shock wave.", tags: ["signature", "knife", "charge", "slash", "one-shot"], size: [200, 150], origin: [100, 86], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 177 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.82, 1), ch = Math.min(1, u / 0.5);
  if (u < 0.55) { p.ring(0, -6, 14, 2, C[2], 0.8); p.arc(0, -6, 14, 3, -1.57, -1.57 + 6.28 * ch, C[3], 1); p.arc(0, -6, 10, 1.5, -1.57, -1.57 + 6.28 * ch, WHITE, 0.9); p.glow(0, -6, 10 + 14 * ch, C[3], 0.4 + 0.4 * ch); const bk = Math.sin(u * 60) * 2 * (1 - ch); p.poly([[-5 + bk, 0], [-3 + bk, -12], [3 + bk, -12], [5 + bk, 0]], C[3], 0.9); p.disc(bk, 1, 1.6, C[4], 0.9); }
  const a = ease(Math.min(1, Math.max(0, (u - 0.52) / 0.12)));
  if (a > 0) { bladeStroke(p, [-16, -76], [0, -30], [4, 28], a, Math.max(0, (u - 0.68) / 0.25), 15, C[2], C[3], WHITE, fa); }
  if (u > 0.62) { const e = ease((u - 0.62) / 0.38); shockRing(p, 4, 26, 6 + 56 * e, 2 + 10 * e, 3, C[3], (1 - e) * fa); p.beam(4, -80, 4, 30, 4 * (1 - e) + 1, WHITE, (1 - e) * 0.8 * fa); burst(p, 4, 26, e, C, fa, h, 1); }
}
