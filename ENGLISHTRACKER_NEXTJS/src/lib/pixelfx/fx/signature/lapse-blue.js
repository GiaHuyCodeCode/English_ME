// Hand-drawn: a blue singularity that drags the arena into itself (Cursed Technique Lapse: Blue).
import { WHITE, hex } from "../../core/index.js";
import { rnd, ease, fade } from "./_sig.js";

export const meta = {
  name: "Lapse blue", desc: "A dark sphere with a bright blue rim sits on the target while streaks of debris and tightening rings are pulled into it, then it pops.",
  tags: ["signature", "orb", "gravity", "impact", "one-shot"], size: [150, 130], origin: [75, 65], duration: 0.8, loop: false, fps: 30, bg: "dark",
  options: { seed: 23 },
};

const B = [hex("#041437"), hex("#1f5cff"), hex("#7fc4ff"), hex("#e8f6ff")];

export function draw(p, t, o) {
  const h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.8, 1), grow = ease(Math.min(1, u / 0.3));
  const R = 12 * grow * (u > 0.7 ? 1 + (u - 0.7) * 3 : 1);
  if (u < 0.74) {
    for (let k = 0; k < 4; k++) { const ph = (u * 2.2 + k * 0.25) % 1, rr = R + 6 + (1 - ph) * 50; p.ring(0, 0, rr, 1.5, B[1], ph * 0.7 * Math.min(1, u * 5)); }
    for (let i = 0; i < 30; i++) {
      const ph = (u * 2.6 + h(i)) % 1, an = h(i + 11) * 6.28 + ph * 2.2, d0 = R + 4 + (1 - ph) * (22 + 46 * h(i + 5)), d1 = d0 + 7 + 8 * (1 - ph), an1 = an - 0.18;
      p.line(Math.cos(an) * d0, Math.sin(an) * d0 * 0.9, Math.cos(an1) * d1, Math.sin(an1) * d1 * 0.9, i % 3 ? B[2] : WHITE, Math.min(1, u * 6) * (0.4 + 0.6 * ph));
    }
  }
  p.glow(0, 0, R * 2.6, B[1], 0.55 * fa);
  p.disc(0, 0, R + 2, B[2], fa); p.disc(0, 0, R, B[0], fa);
  p.arc(0, 0, R + 1, 2, t * 10, t * 10 + 2.2, WHITE, fa);
  if (u > 0.72) {
    const s = ease((u - 0.72) / 0.28);
    p.ring(0, 0, 8 + 58 * s, 4, B[2], 1 - s); p.glow(0, 0, 20 + 40 * s, B[3], 0.7 * (1 - s));
    for (let i = 0; i < 14; i++) { const an = i * 0.449 + h(i) * 0.3, d = 10 + 56 * s; p.line(Math.cos(an) * d, Math.sin(an) * d * 0.9, Math.cos(an) * (d + 9), Math.sin(an) * (d + 9) * 0.9, i % 2 ? B[3] : B[2], 1 - s); }
  }
}
