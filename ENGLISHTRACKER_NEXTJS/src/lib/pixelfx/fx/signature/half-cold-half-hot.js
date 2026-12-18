// Hand-drawn: ice climbs up one side and fire pours down the other, and where they meet the air blows out in steam (Half-Cold Half-Hot, Flashfreeze Heatwave).
import { WHITE, hex } from "../../core/index.js";
import { rnd, ease, fade } from "./_sig.js";

export const meta = {
  name: "Half cold half hot", desc: "Tall ice crystals grow on the left, flames lick up on the right, the seam between glows white and the clash bursts into steam. Its two colour sets are fixed.",
  tags: ["signature", "ice", "fire", "dual", "impact", "one-shot"], size: [200, 130], origin: [100, 78], duration: 0.9, loop: false, fps: 30, bg: "dark",
  options: { seed: 73 },
};

const ICE = [hex("#16355c"), hex("#4d9fe0"), hex("#9fd8ff"), hex("#e9f8ff")], FIRE = [hex("#6a1408"), hex("#ee5a14"), hex("#ffb23a"), hex("#fff2b0")];

export function draw(p, t, o) {
  const h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), g = ease(Math.min(1, u / 0.42));
  for (let i = 0; i < 6; i++) {
    const x = -8 - i * 10, Hh = (18 + 30 * h(i)) * g * (1 - i * 0.07), W = 5 + 3 * h(i + 3);
    p.poly([[x - W, 14], [x + W, 14], [x + 1, 14 - Hh]], ICE[1], fa); p.poly([[x - W * 0.1, 14], [x + W, 14], [x + 1, 14 - Hh]], ICE[2], fa); p.line(x - W * 0.1, 14, x + 1, 14 - Hh, ICE[3], fa);
  }
  p.ellipse(-30, 15, 36 * g, 4, ICE[2], 0.35 * fa);
  for (let i = 0; i < 8; i++) {
    const x = 8 + i * 8, fl = (14 + 30 * h(i + 9)) * g * (0.75 + 0.25 * Math.sin(t * 26 + i * 1.7)), W = 5;
    p.poly([[x - W, 14], [x + W, 14], [x + 2 * Math.sin(t * 20 + i), 14 - fl]], FIRE[1], fa); p.poly([[x - W * 0.5, 14], [x + W * 0.5, 14], [x, 14 - fl * 0.7]], FIRE[2], fa); p.poly([[x - 1, 14], [x + 1, 14], [x, 14 - fl * 0.4]], FIRE[3], fa);
  }
  p.ellipse(32, 15, 36 * g, 4, FIRE[2], 0.35 * fa);
  const seam = Math.min(1, u / 0.3);
  p.beam(0, 14, 0, 14 - 56 * seam, 2.4, WHITE, fa); p.glow(0, -10, 30 * seam, WHITE, 0.4 * fa);
  const s = (u - 0.45) / 0.55;
  if (s > 0) {
    const e = ease(s); p.glow(0, -6, 26 + 34 * e, WHITE, 0.8 * (1 - s));
    for (let i = 0; i < 10; i++) { const an = -3.14 + (i / 9) * 3.14, d = 8 + 40 * e * (0.5 + h(i + 6)); p.disc(Math.cos(an) * d, -4 + Math.sin(an) * d * 0.9, 4 + 5 * e, i % 2 ? ICE[3] : FIRE[3], 0.5 * (1 - s) * fa); }
    p.ring(0, -6, 6 + 48 * e, 3, WHITE, (1 - s) * fa);
  }
}
