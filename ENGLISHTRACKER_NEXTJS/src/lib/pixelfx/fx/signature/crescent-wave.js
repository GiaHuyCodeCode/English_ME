// Hand-drawn: a tall crescent of energy sweeping forward off the blade (Getsuga Tensho, Moon Breathing, Zangetsu).
import { clamp, WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, PAL5 } from "./_sig.js";

export const meta = {
  name: "Crescent wave", desc: "A tall crescent of energy flies forward, edge white-hot, echoes trailing behind and sparks peeling off.",
  tags: ["signature", "slash", "wave", "directional", "one-shot"], size: [210, 120], origin: [14, 60], duration: 0.75, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 3 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.7, 1);
  const cx = 8 + ease(u * 1.15) * 128, R = 32 + 10 * u, k = 1.4;
  for (let e = 2; e >= 0; e--) {
    const x0 = cx - e * 13, a = (e === 0 ? 1 : 0.38 / e) * fa;
    if (a <= 0.02) continue;
    for (let y = -R * k; y <= R * k; y++) for (let x = x0 - R; x <= x0 + R; x++) {
      const dy = y / k, dO = Math.hypot(x - x0, dy), dI = Math.hypot(x - x0 + 10, dy * 0.97);
      if (dO > R || dI <= R) continue;
      const edge = R - dO, thick = dI - R;
      const c = e > 0 ? C[2] : edge < 1.6 ? WHITE : edge < 3.4 ? C[3] : thick > 9 ? C[1] : C[2];
      if (a >= 1) p.px(x, y, c); else p.dot(x, y, c, a);
    }
  }
  p.glow(cx, 0, R * 1.25, C[3], 0.3 * fa);
  for (let i = 0; i < 12; i++) {
    const ph = (u * 2 + h(i)) % 1, a = h(i + 9) * 6.28;
    p.dot(cx - 10 - ph * 40 + Math.cos(a) * 5, Math.sin(a) * R * 0.9 * (1 - ph * 0.3), i % 2 ? C[4] : C[3], (1 - ph) * fa);
  }
}
