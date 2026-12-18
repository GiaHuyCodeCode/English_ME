// Hand-drawn: cupped hands gather a blue sphere, then a thick beam with a bright core tears out and detonates (Kamehameha).
import { ramp, rnd, beamShot, PAL5 } from "./_sig.js";
export const meta = { name: "Kamehameha", desc: "A tight sphere of ki at the palms, then a fat rippling beam with a white core and a big blast on the target.", tags: ["signature", "beam", "ki", "directional", "one-shot"], size: [260, 110], origin: [14, 55], duration: 1.0, loop: false, fps: 30, bg: "dark", options: { palette: PAL5, seed: 101, reach: 150 } };
export function draw(p, t, o) { beamShot(p, t / meta.duration, o.reach, 11, ramp(o), rnd(o.seed), 0.3); }
