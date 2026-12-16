// Hand-drawn: a bare, hunched titan breathing steam, one fist raised (Attack Titan, Founding Titan, Rumbling).
import { drawGiant } from "./giant-spirit.js";
import { PAL5 } from "./_sig.js";

export const meta = {
  name: "Titan", desc: "A huge bare giant rises behind the hero, steam pouring off its shoulders and a fist lifted to strike.",
  tags: ["signature", "titan", "giant", "steam", "floor", "one-shot"], size: [170, 150], origin: [64, 144], duration: 1.5, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 16 },
};
export const draw = (p, t, o) => drawGiant(p, t, o, "titan");
