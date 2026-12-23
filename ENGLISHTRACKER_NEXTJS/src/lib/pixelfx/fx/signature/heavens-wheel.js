// Hand-drawn: Erza Scarlet's Heaven's Wheel summons a blazing ring of 12 scarlet-gold flying swords launching forward in unison.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, shockRing, burst, PAL5 } from "./_sig.js";
export const meta = { name: "Heavens wheel", desc: "A halo ring of twelve scarlet-gold flying swords materializes and launches forward in a blazing barrage.", tags: ["signature", "sword", "barrage", "fire", "one-shot"], size: [220, 150], origin: [110, 78], duration: 0.95, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 429 } };
export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const k = ease(Math.min(1, u / 0.32));
  p.ring(-46, 0, 44 * k, 7, C[0], 0.85 * fa);
  p.ring(-46, 0, 44 * k, 4, C[1], fa);
  const launch = ease(Math.max(0, (u - 0.22) / 0.78));
  for (let i = 0; i < 8; i++) {
    const an = (i / 8) * 6.2832;
    const sx = -46 + Math.cos(an) * 32 * k + 116 * launch;
    const sy = Math.sin(an) * 42 * k * (1 - launch * 0.45);
    p.beam(sx - 24, sy, sx + 16, sy, 9, C[0], 0.88 * fa);
    p.beam(sx - 22, sy, sx + 16, sy, 5, C[1], fa);
    p.beam(sx - 18, sy, sx + 14, sy, 2, WHITE, fa);
  }
  if (u > 0.36) {
    shockRing(p, 52, 0, 16 + 38 * launch, 24 + 44 * launch, 5.5, C[1], fa);
    burst(p, 52, 0, launch, C, fa, h, 1.3);
  }
}
