// Hand-drawn: Rem/Yamato's heavy spiked frost flail arcs on a gleaming chain, smashing the ground into glacial shards and twin shock rings.
import { WHITE } from "../../core/index.js";
import { ramp, rnd, ease, fade, bladeStroke, shockRing, burst, PAL5 } from "./_sig.js";

export const meta = {
  name: "Oni flail",
  desc: "A thick frost-blue chain whips a spiked morningstar around in a heavy arc before shattering into ice shards on impact.",
  tags: ["signature", "ice", "heavy", "impact", "one-shot"],
  size: [220, 150],
  origin: [110, 78],
  duration: 0.95,
  loop: false,
  fps: 30,
  bg: "dark",
  options: { palette: PAL5, seed: 312 },
};

export function draw(p, t, o) {
  const C = ramp(o), h = rnd(o.seed), u = t / meta.duration, fa = fade(u, 0.78, 1);
  const swing = ease(Math.min(1, u / 0.45));
  const an = -2.4 + swing * 3.1;
  const bx = Math.cos(an) * 58, by = Math.sin(an) * 44;
  // Chain trail + heavy sweep
  bladeStroke(p, [-64, -34], [0, -64], [bx, by], 1, 0, 13, C[1], C[2], WHITE, fa);
  const links = 7;
  for (let i = 1; i < links; i++) {
    const s = i / links;
    p.ellipse(-56 + (bx + 56) * s, -4 + (by + 4) * s, 4, 2.5, C[3], fa);
  }
  // Spiked flail head
  p.disc(bx, by, 14, C[1], fa);
  p.disc(bx - 2, by - 2, 10, C[3], fa);
  p.disc(bx - 3, by - 3, 5, WHITE, fa);
  for (let i = 0; i < 6; i++) {
    const sa = (i / 6) * 6.2832 + u * 5;
    p.tri(bx + Math.cos(sa - 0.3) * 10, by + Math.sin(sa - 0.3) * 10, bx + Math.cos(sa + 0.3) * 10, by + Math.sin(sa + 0.3) * 10, bx + Math.cos(sa) * 20, by + Math.sin(sa) * 20, WHITE, fa);
  }
  if (u > 0.38) {
    const e = ease((u - 0.38) / 0.62);
    shockRing(p, 38, 22, 16 + 64 * e, 8 + 20 * e, 4.5, C[3], fa);
    burst(p, 38, 12, e, C, fa, h, 1.25);
  }
}
