// Hand-drawn: a spinning sphere with spiral arms thrown forward (Rasengan, chakra ball, Rasenshuriken).
import { WHITE } from "../../core/index.js";
import { ramp, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Spiral orb", desc: "A sphere of whirling chakra: spiral arms turn round a white core, small specks orbit, and it bursts on the target.",
  tags: ["signature", "orb", "spiral", "directional", "one-shot"], size: [210, 80], origin: [12, 40], duration: 0.9, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 4 },
};

export function draw(p, t, o) {
  const C = ramp(o), u = t / meta.duration, fa = fade(u, 0.8, 1);
  const hold = Math.min(1, u / 0.3), cx = u < 0.3 ? 4 + 6 * hold : 10 + ease((u - 0.3) / 0.45) * 150, R = u < 0.3 ? 7 + 9 * hold : 17;
  p.glow(cx, 0, R * 2.4, C[3], 0.4 * fa);
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    const d = Math.hypot(x, y) / R;
    if (d > 1) continue;
    const a = Math.atan2(y, x) - d * 6 + t * 26, arm = Math.sin(a * 2) > 0.1;
    p.px(cx + x, y, d > 0.88 ? C[4] : d < 0.28 ? WHITE : arm ? C[3] : C[2]);
  }
  for (let i = 0; i < 6; i++) {
    const a = t * 14 + i * 1.05;
    p.px(cx + Math.cos(a) * (R + 5), Math.sin(a) * (R + 5) * 0.6, C[4]);
  }
  if (u > 0.75) {
    const s = ease((u - 0.75) / 0.25);
    p.ring(cx, 0, 8 + 32 * s, 3, C[3], (1 - s) * fa);
    p.glow(cx, 0, 20 + 24 * s, C[3], 0.5 * (1 - s));
  }
}
