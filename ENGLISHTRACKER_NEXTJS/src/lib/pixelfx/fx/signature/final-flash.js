// Hand-drawn: a wide golden-white flash beam from an open palm, with crackling armour of ki and a ring of pressure (Galick Gun / Final Flash).
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, beamShot, PAL5 } from "./_sig.js";
export const meta = { name: "Final flash", desc: "Two flat palms hold a growing flare, a huge flat-edged beam bursts out with spark rails and stepped shockwaves.", tags: ["signature", "beam", "ki", "directional", "one-shot"], size: [260, 120], origin: [14, 60], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 103, reach: 150 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1);
  beamShot(p, u, o.reach, 17, C, h, 0.3, 0.06);
  if (u > 0.3) { const e = ease((u - 0.3) / 0.3); for (let i = 0; i < 5; i++) p.ring(8 + i * 16, 0, 20 * e - i, 1, C[3], 0.55 * fa * (1 - i / 5)); rays(p, 0, 0, 10, 6, 14 + 12 * e, 0.12, t * 5, C[3], 0.7 * fa); }
}
