// Hand-drawn: Lucy Heartfilia's Urano Metria summons a celestial zodiac sphere of 88 golden stars converging into a supernova.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, rays, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Urano metria", desc: "Orbiting golden zodiac constellations converge into a blinding celestial supernova.", tags: ["signature", "star", "zodiac", "magic", "one-shot"], size: [220, 150], origin: [110, 78], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 423 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.42));
  shockRing(p, 0, 0, 62 * k, 24 * k, 6, C[0], fa);
  shockRing(p, 0, 0, 60 * k, 22 * k, 3.5, C[1], fa);
  shockRing(p, 0, 0, 26 * k, 56 * k, 6, C[0], fa);
  shockRing(p, 0, 0, 24 * k, 54 * k, 3.5, C[2], fa);
  for (let i = 0; i < 12; i++) {
    const an = (i / 12) * 6.2832 + u * 2.5, d = (66 - 48 * ease(Math.max(0, (u - 0.25) / 0.5)));
    p.disc(Math.cos(an) * d, Math.sin(an) * d * 0.65, 5, C[1], fa);
    p.disc(Math.cos(an) * d, Math.sin(an) * d * 0.65, 2.5, WHITE, fa);
  }
  if (u > 0.36) {
    const e = ease((u - 0.36) / 0.64);
    p.glow(0, 0, 48 * e, C[1], 0.85 * fa);
    rays(p, 0, 0, 12, 7, 68 * e, 0.16, u * 1.4, C[2], fa);
    burst(p, 0, 0, e, C, fa, h, 1.35);
  }
}
