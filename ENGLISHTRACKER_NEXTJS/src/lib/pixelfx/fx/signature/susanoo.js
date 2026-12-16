// Hand-drawn: the perfected Susanoo, a winged ribbed giant with a drawn bow and a long blade (Susanoo, Indra's Arrow, Perfect Susanoo).
import { drawGiant } from "./giant-spirit.js";
import { PAL5 } from "./_sig.js";

export const meta = {
  name: "Susanoo", desc: "A horned, winged spirit giant rises behind the hero with a drawn bow beside its blade, ribs glowing through its chest.",
  tags: ["signature", "spirit", "giant", "wings", "floor", "one-shot"], size: [190, 150], origin: [64, 144], duration: 1.5, loop: false, fps: 30, bg: "dark",
  options: { palette: PAL5, seed: 15 },
};
export const draw = (p, t, o) => drawGiant(p, t, o, "susanoo");
