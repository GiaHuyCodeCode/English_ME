// B4, group 2 (heroes 46-105): a picture of its own for every basic blow that was still sharing one.
// Drawn around the point of contact; the hero's hand is at about x = -80 and the floor is y = 25.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, P as Q, S as P, G, W, F, pictures, move, glint, star, max, sin, cos, PI, min, TAU, WHITE } from "./_kit.js";
import { contact, hush, thrown } from "./_blow.js";
import { IN, gone } from "./_lead.js";
import { d, circle, column, shock, burst } from "./std-d3-kit.js";

const fly = (t0, t1, x0, y0, x1, y1) => { const f = si(t0, t1); return [x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, f]; };
/** A forked bolt between two points. */
const bolt = (x0, y0, x1, y1, amp, seed, c, core, w = 4.4) => { let px = x0, py = y0; for (let i = 1; i <= 6; i++) { const k = i / 6, j = i < 6 ? (h(seed * 7 + i) - 0.5) * amp : 0, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k + j; B(px, py, x, y, w, c); L(px, py, x, y, core); px = x; py = y; } };
const hexagon = (x, y, r, c, k = 1) => { for (let i = 0; i < 6; i++) B(x + cos(i * PI / 3) * r, y + sin(i * PI / 3) * r, x + cos((i + 1) * PI / 3) * r, y + sin((i + 1) * PI / 3) * r, 2.2, c, k); };
/** An open hand of slime, or a gloved one. */
const palmAt = (x, y, k, body, edge = X.black) => W(x, y, k, 0, () => { B(-16, 6, -2, 1, 9, edge); D(0, 0, 7.4, edge); D(0, 0, 5.8, body); for (let i = 0; i < 4; i++) { B(2, -4 + i * 2.8, 13 - (i === 0 || i === 3 ? 3 : 0), -7 + i * 4.6, 3.6, edge); B(2, -4 + i * 2.8, 12 - (i === 0 || i === 3 ? 3 : 0), -7 + i * 4.6, 2, body); } });

// ---- Rimuru
/** The round blue slime, squashed by `sq`, with its two eyes. */
const slime = (x, y, r, sq = 0) => { if (r < 2) return; E(x, y, r * (1 + sq) + 1.6, r * (0.82 - sq) + 1.6, X.black); E(x, y, r * (1 + sq), r * (0.82 - sq), X.blue); E(x - r * 0.1, y - r * 0.12, r * 0.72 * (1 + sq), r * 0.5 * (1 - sq), X.ice); for (const q of [-1, 1]) L(x + q * r * 0.34 - 2, y - 1, x + q * r * 0.34 + 2, y + q, X.black); D(x - r * 0.42, y - r * 0.42, r * 0.13, WHITE); };
const sage = d(
  // Great Sage: hexagonal reading panels lock on one after another and a scan bar sweeps the target.
  () => { gone(0.5, 0.7, () => slime(-84, 8, 13)); const g = so(0.04, IN); gone(0.66, 0.9, () => { [[-24, -30], [24, -34], [30, 4], [-28, 8]].forEach(([x, y], i) => { const f = so(0.05 + i * 0.04, 0.13 + i * 0.04); if (f <= 0) return; hexagon(x, y, 12 * f, i % 2 ? X.ice : X.purple); for (let j = 0; j < 3; j++) L(x - 6, y - 4 + j * 4, x - 6 + 12 * ((h(i * 5 + j) * 0.6 + 0.4) * f), y - 4 + j * 4, WHITE); L(x * 0.66, y * 0.66 - 3, 0, -8, X.ice, 0.6); }); O(0, -8, 30 - 14 * g, 1.6, X.ice); for (let q = 0; q < 4; q++) { const an = q * PI / 2 + PI / 4 + u * 2; B(cos(an) * 14, -8 + sin(an) * 14, cos(an) * 24, -8 + sin(an) * 24, 2.6, WHITE); } const y = -34 + 52 * s(0.08, IN + 0.14); if (u < IN + 0.14) B(-22, y, 22, y, 3, X.ice); }); contact(IN, 0, -8, 9); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); const g = so(0, IN); gone(0.7, 0.92, () => { for (let i = -3; i <= 3; i++) L(i * 16, 26, i * 10, 26 - 6 * g, X.blue); E(0, 25, 46 * g, 7 * g, X.blue, 0.6); }); },
);
const blackFlame = d(
  // Black flame: a ring of black fire with violet hearts closes on the target from the hand.
  () => { gone(0.3, 0.46, () => palmAt(-76, -2, 1.2, X.skin)); const [x, y, f] = fly(0.04, IN, -66, -4, 0, -8); if (f < 1) for (let i = 4; i >= 0; i--) { const bx = x - i * 8 * f, r = 10 - i * 1.5; D(bx, y - 1.5 * i * sin(u * 40 + i), r, X.black); D(bx, y, r * 0.5, X.purple); } contact(IN, 0, -8, 10); if (u > IN - 0.02) gone(0.64, 0.9, () => { const g = so(IN - 0.02, IN + 0.14); for (let i = 0; i < 9; i++) { const x = -32 + i * 8, ht = (18 + 30 * h(i + 3) * g + 8 * sin(u * 26 + i * 2)) * g * (Math.abs(x) < 14 ? 0.55 : 1); P([[x - 6, 26], [x - 3 + 3 * sin(u * 31 + i), 26 - ht], [x + 6, 26]], X.black); P([[x - 2.5, 26], [x, 26 - ht * 0.5], [x + 2.5, 26]], X.purple); } }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); if (u > IN) gone(0.66, 0.9, () => column(0, 20 * so(IN, IN + 0.12), 66 * so(IN, IN + 0.16), [X.black, X.purple, X.black])); },
);
const blackBolt = d(
  // Black lightning: a horned crown of black bolts leaps from the slime to the target and forks down.
  () => { gone(0.4, 0.6, () => { slime(-84, 6, 13, 0.1 * sin(u * 40)); bolt(-84, -6, -90, -30, 14, 3, X.black, X.purple, 3.4); bolt(-84, -6, -68, -30, 14, 5, X.black, X.purple, 3.4); }); const g = so(0.06, IN); if (g > 0 && u < 0.6) { const n = (u * 18) | 0; bolt(-72, -14, -72 + 72 * g, -14 + 6 * g, 26, n + 1, X.black, X.purple, 6); if (u > IN) for (const q of [-1, 1]) bolt(q * 22, -52, 0, -8, 18, n + q + 9, X.black, X.purple, 5); } contact(IN, 0, -8, 12); thrown(IN, 10, 0, TAU, 62, (x, y, i) => bolt(x, y, x + 8, y - 6, 9, i, X.purple, WHITE, 2), { y: -8 }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 88); shock(IN, 0, 14, 54, X.purple, 4); },
);
const gluttony = d(
  // Gluttony: the slime leaps, swells over the target and opens a maw that comes down on it.
  () => { const [x, y] = fly(0, IN, -78, 6, 0, -44), up2 = sin(min(1, s(0, IN)) * PI) * 16; if (u < IN) slime(x, y - up2, 12 + 6 * s(0, IN), -0.1); else gone(0.66, 0.9, () => { const g = so(IN, IN + 0.2), r = 34, top = -42 + 16 * g; E(0, top, r + 2, 18, X.black); E(0, top, r, 16, X.blue); E(-6, top - 5, r * 0.6, 7, X.ice); for (const q of [-1, 1]) { P([[q * r, top], [q * (r + 4), top + 34 * g], [q * (r - 9), top + 46 * g], [q * (r - 12), top + 8]], X.blue); B(q * r, top, q * (r + 3), top + 34 * g, 2.6, X.black); L(q * 8, top - 8, q * 18, top - 4, X.black); } for (let i = -2; i <= 2; i++) P([[i * 12 - 4, top + 12], [i * 12, top + 24], [i * 12 + 4, top + 12]], WHITE); }); contact(IN, 0, -8, 10); thrown(IN, 12, -PI / 2, 4, 60, (X0, Y0, i, k) => D(X0, Y0, 4.4 * (1 - k) + 0.6, i % 2 ? X.blue : X.ice), { fall: 70, y: 6 }); },
  () => { hush(up(0, 0.06, 0.6, 0.88), 88); const g = so(IN, IN + 0.18); gone(0.7, 0.92, () => { E(0, 25, 52 * g, 8 * g, X.blue); E(0, 24, 30 * g, 4 * g, X.ice); }); },
);

// ---- Mustang
const ignitionGlove = (x, y, k, snapped) => W(x, y, k, 0, () => { B(-18, 6, -3, 2, 10, X.black); B(-18, 6, -4, 2, 7, X.blue); D(0, 0, 8, X.black); D(0, 0, 6.6, WHITE); O(0, 0, 4, 1.2, X.red); L(-3, -2, 3, 2, X.red); L(-3, 2, 3, -2, X.red); if (snapped) { B(3, -3, 13, -5, 3.4, WHITE); B(2, 3, 7, 6, 3.4, WHITE); glint(14, -9, 8, X.gold); } else { B(2, -4, 9, -10, 3.4, WHITE); B(3, 2, 11, -8, 3.4, WHITE); } });
const snap = d(
  // Spark Snap: the gloved fingers click, one spark races along the air and the target bursts from inside.
  () => { gone(0.45, 0.62, () => ignitionGlove(-70, -8, 1.5, u > 0.08)); const g = s(0.08, IN); if (g > 0 && u < 0.4) { for (let i = 0; i < 10; i++) { const k = i / 10; if (k < g) L(-54 + 54 * k, -13 + 5 * k + 3 * sin(i * 2.6), -54 + 54 * (k + 0.07), -13 + 5 * (k + 0.07) + 3 * sin((i + 1) * 2.6), X.gold); } glint(-54 + 54 * g, -13 + 5 * g, 9, X.orange); } contact(IN, 0, -8, 13); burst(IN, 0, -8, 46, 11, X.gold, 3); if (u > IN) gone(0.56, 0.82, () => { const r = so(IN, IN + 0.14); for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.5; D(cos(an) * 20 * r, -8 + sin(an) * 15 * r, 9 * (1 - 0.4 * r), X.orange); D(cos(an) * 20 * r, -8 + sin(an) * 15 * r, 4 * (1 - 0.4 * r), X.gold); } }); },
  () => { hush(up(0, 0.06, 0.5, 0.8), 74); shock(IN, 0, -8, 40, X.red, 3); },
);
const emberRain = d(
  // Spark Rain: a glove raised high scatters embers that fall one by one and pop where they land.
  () => { gone(0.5, 0.66, () => ignitionGlove(-70, -34, 1.3, u > 0.07)); for (let i = 0; i < 9; i++) { const t = 0.07 + i * 0.025, x = -34 + ((i * 29) % 68), [ex, ey, f] = fly(t, t + 0.14, x - 26, -62, x, -10 + 30 * h(i)); if (f > 0 && f < 1) { B(ex - 6, ey - 12, ex, ey, 2.6, X.orange); D(ex, ey, 3.4, X.gold); } const b = s(t + 0.14, t + 0.3); if (b > 0 && b < 1) { D(ex, ey, 9 * (1 - b) + 1, X.red, 1 - b); D(ex, ey, 5 * (1 - b), X.gold); O(ex, ey, 4 + 10 * b, 1.6, X.orange, 1 - b); } } },
  () => { hush(up(0, 0.06, 0.66, 0.9), 84); gone(0.6, 0.9, () => { for (let i = 0; i < 7; i++) { const k = s(0.2 + i * 0.03, 0.4 + i * 0.03); if (k > 0) E(-36 + i * 12, 25, 6 * k, 2.4, i % 2 ? X.orange : X.red); } }); },
);
const incinerate = d(
  // Incineration: the salamander circle of the glove is drawn under the target and its ring of fire shuts.
  () => { gone(0.4, 0.55, () => ignitionGlove(-76, 6, 1.1, u > 0.1)); contact(IN, 0, -8, 11); const g = so(IN - 0.06, IN + 0.1); if (g > 0) gone(0.66, 0.9, () => { const r = 46 - 24 * so(IN, 0.55); for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + u * 5, x = cos(an) * r, y = 18 + sin(an) * r * 0.3, ht = 20 * g + 6 * sin(u * 30 + i * 3); if (sin(an) < 0 && Math.abs(x) < 16) continue; P([[x - 5, y], [x, y - ht], [x + 5, y]], X.red); P([[x - 2.6, y], [x, y - ht * 0.6], [x + 2.6, y]], X.gold); } }); },
  () => { hush(up(0, 0.06, 0.66, 0.9), 90); gone(0.72, 0.94, () => { circle(0, 24, 52 * so(0, IN), u * 4, X.red, 3, 1); circle(0, 24, 34 * so(0, IN), -u * 4, X.gold, 3, 1); }); },
);

// ---- Senku
const zap = (x, y) => { for (let i = 0; i < 4; i++) B(x - 9 + 1.4 * i, y + 9 - i * 7, x + 9 - 1.4 * i, y + 9 - i * 7, 3, X.gold); B(x, y + 20, x, y - 17, 5, X.black); D(x, y - 20, 8, X.black); D(x, y - 20, 6.4, X.steel); D(x - 2, y - 22, 2, WHITE); };
const tesla = d(
  // Electric Tesla Spark: a copper coil charges with rings and throws its arc across to the target.
  () => { gone(0.56, 0.74, () => { zap(-74, 2); for (let i = 0; i < 3; i++) O(-74, -18, ((u * 80 + i * 9) % 26) + 6, 1.4, X.leaf, 0.7); }); const g = so(0.1, IN), n = (u * 22) | 0; if (g > 0 && u < 0.58) { bolt(-74, -18, -74 + 74 * g, -18 + 10 * g, 24, n, X.green, WHITE); bolt(-74, -18, -74 + 74 * g, -18 + 10 * g, 34, n + 4, X.leaf, WHITE, 2); } contact(IN, 0, -8, 12); if (u > IN && u < 0.6) for (let i = 0; i < 5; i++) { const an = i * TAU / 5 + n; bolt(0, -8, cos(an) * 24, -8 + sin(an) * 22, 9, n + i, X.leaf, WHITE, 2); } },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); E(-74, 25, 16 * up(0, 0.1, 0.6, 0.8), 3, X.black); shock(IN, 0, 14, 44, X.leaf, 3); },
);
const barrel = (x, y, k, rot) => W(x, y, k, rot, () => { E(0, 0, 11, 14, X.black); E(0, 0, 9, 12.4, X.brown); for (const dy of [-6, 6]) B(-9, dy, 9, dy, 2.6, X.iron); B(0, -13, 5, -21, 2, X.bone); });
const powder = d(
  // Gunpowder Blast: a powder keg with a lit fuse is lobbed in and goes off in soot and shrapnel.
  () => { const k = s(0, IN), x = -76 + 76 * k, y = -4 - 34 * sin(k * PI) - 4 * k; if (u < IN) { barrel(x, y, 1.15, k * 5); glint(x + 6 * cos(k * 5), y - 22, 7, X.gold); } contact(IN, 0, -8, 14); burst(IN, 0, -8, 52, 12, X.orange, 4); if (u > IN) gone(0.56, 0.88, () => { const g = so(IN, IN + 0.2); for (let i = 0; i < 8; i++) { const an = i * TAU / 8; D(cos(an) * 28 * g, -14 + sin(an) * 22 * g - 8 * g, 10 - 3 * g + 3 * h(i), i % 3 ? X.iron : X.black); } D(0, -10, 12 * (1 - g), X.orange); }); thrown(IN, 9, -PI / 2, 4.6, 74, (X0, Y0, i, k2) => W(X0, Y0, 1 - k2 * 0.5, i + k2 * 9, () => Q([[-4, -3], [5, -1], [-1, 4]], i % 2 ? X.brown : X.black)), { fall: 70, y: -8 }); },
  () => { hush(up(0, 0.06, 0.55, 0.84), 84); gone(0.6, 0.9, () => E(0, 25, 40 * so(IN, IN + 0.1), 6, X.black)); },
);
const stoneRay = d(
  // Petrification Ray: the metal bird flares green, a flat wave washes over and stone cracks spread over the target.
  () => { gone(0.5, 0.7, () => W(-76, -14, 1.1, sin(u * 20) * 0.08, () => { for (const q of [-1, 1]) { P([[q * 7, -2], [q * 28, -13], [q * 22, -1], [q * 27, 5], [q * 8, 7]], X.black); L(q * 9, 0, q * 24, -9, X.leaf); } D(0, 0, 11, X.black); D(0, 0, 9, X.iron); D(0, 0, 5, X.leaf); D(-2, -2, 2, WHITE); })); const g = so(0.08, IN + 0.06); if (g > 0 && u < 0.55) { const x = -64 + 84 * g; for (let i = 0; i < 3; i++) { const xx = x - i * 11; if (xx > -62) B(xx, -34 + i * 4 - 2, xx + 3, 14 - i * 4, 5 - i * 1.4, i ? X.green : X.leaf); } L(-64, -14, x, -8, WHITE); } contact(IN, 0, -8, 9); if (u > IN) gone(0.72, 0.94, () => { const r = so(IN, IN + 0.18); for (let i = 0; i < 7; i++) { const an = i * TAU / 7 + 0.3, a1 = [cos(an) * 12 * r, -8 + sin(an) * 14 * r]; L(0, -8, ...a1, X.bone); L(...a1, cos(an + 0.35) * 24 * r, -8 + sin(an + 0.35) * 27 * r, X.steel); } for (let i = 0; i < 8; i++) { const x = -26 + ((i * 23) % 52), y = -34 + ((i * 31) % 50); if (r > h(i)) Q([[x - 3, y], [x, y - 3], [x + 3, y], [x, y + 3]], i % 2 ? X.steel : X.iron); } }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); const g = so(IN, IN + 0.14); gone(0.7, 0.92, () => { for (let i = -3; i <= 3; i++) { const x = i * 13; P([[x - 6, 26], [x + i, 26 - (10 + 9 * h(i + 7)) * g], [x + 6, 26]], i % 2 ? X.iron : X.steel); } }); },
);

// ---- Bell Cranel
/** Bell's short black knife with glowing letters on the blade. */
const hestia = (x, y, an, k = 1) => W(x, y, k, an, () => { P([[20, 0], [6, -5], [-5, -4], [-5, 4], [6, 5]], X.purple); P([[18, 0], [5, -3.4], [-4, -2.8], [-4, 2.8], [5, 3.4]], X.black); for (let i = 0; i < 4; i++) L(-1 + i * 4, -2, 1 + i * 4, 2, WHITE); B(-6, -6, -6, 6, 3, X.purple); B(-7, 0, -15, 0, 4.4, X.black); D(-17, 0, 2.6, X.gold); });
const chime = (x, y, r, sw) => W(x, y, r / 12, sw, () => { Q([[-4, -12], [4, -12], [9, 6], [13, 9], [-13, 9], [-9, 6]], X.gold); Q([[-3, -10], [3, -10], [7, 6], [-7, 6]], WHITE); D(0, 12, 3, X.gold); O(0, -14, 3, 1.6, X.gold); });
const liaris = d(
  // Liaris Freese: three red-hot afterimages of the knife stab in ever faster, sparks streaming behind.
  () => { [0, 1, 2].forEach((i) => { const t = 0.03 + i * 0.055, [x, y, f] = fly(t, t + 0.1, -84, -30 + i * 22, -2 + i * 5, -16 + i * 8); if (f <= 0 || u > t + 0.34) return; for (let j = 0; j < 4; j++) B(x - 16 - j * 11 * f, y - (-30 + i * 22 + 8) * 0.03 * j, x - 24 - j * 11 * f, y, 4 - j * 0.8, j % 2 ? X.orange : X.red); hestia(x, y, 0.12 * (1 - i), 1.15); contact(t + 0.1, 4, -16 + i * 8, 7); }); thrown(IN, 10, 0.1, 1.6, 66, (X0, Y0) => B(X0, Y0, X0 + 7, Y0, 2.4, X.orange), { y: -8, fall: 10 }); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 78); const g = so(0, IN); gone(0.55, 0.8, () => { for (let i = 0; i < 5; i++) L(-96 + i * 8, 24 - i * 2, -96 + 90 * g, 24 - i * 2, i % 2 ? X.red : X.orange); }); },
);
const argonaut = d(
  // Argonaut: the bell tolls while white light gathers on the blade, then one great rising cut.
  () => { gone(0.3, 0.46, () => { chime(-64, -38, 12, sin(u * 34) * 0.4); hestia(-72, 10, -0.5, 1.3); for (let i = 0; i < 10; i++) { const f = 1 - ((u * 5 + h(i)) % 1), an = i * 2.4; D(-60 + cos(an) * 24 * f, -2 + sin(an) * 20 * f, 2.2, i % 2 ? WHITE : X.gold); } }); const g = so(0.12, IN + 0.06); if (g > 0) gone(0.6, 0.84, () => { const path = (k) => [-58 + 84 * k, 24 - 66 * k * k]; for (let j = 0; j < 14; j++) { const k0 = j / 14, k1 = (j + 1) / 14; if (k0 >= g) break; B(...path(k0), ...path(k1), 3 + 11 * sin(k0 * PI), X.gold); B(...path(k0), ...path(k1), 1.4 + 7 * sin(k0 * PI), WHITE); } hestia(...path(g), -0.9, 1.35); }); contact(IN, 0, -10, 13); thrown(IN, 12, -PI / 3, 2.4, 80, (X0, Y0, i) => glint(X0, Y0, 5, i % 2 ? X.gold : WHITE), { y: -10 }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); shock(IN, 0, -8, 58, X.gold, 4); if (u > IN) gone(0.56, 0.82, () => column(6, 12 * so(IN, IN + 0.1), 70 * so(IN, IN + 0.14), [X.gold, WHITE, WHITE])); },
);
const volley = d(
  // Firebolt Barrage: an open hand fires jagged red bolts one after another, each on its own line.
  () => { gone(0.6, 0.76, () => palmAt(-78, 0, 1.3, X.skin)); [-34, 14, -10, 2, -24].forEach((y1, i) => { const t = 0.04 + i * 0.05, g = so(t, t + 0.1); if (g <= 0 || u > t + 0.2) return; const x = -66 + 68 * g, y = y1 * g; bolt(x - 34, y - y1 * 0.4, x, y - 4, 16, i + 3, X.red, X.gold, 5.4); D(x, y - 4, 4.4, X.orange); contact(t + 0.1, 2, y1 - 4, 8); }); burst(IN + 0.14, 0, -10, 40, 10, X.orange, 3); },
  () => { hush(up(0, 0.06, 0.62, 0.86), 80); shock(IN, 0, -8, 40, X.red, 3); },
);
const descent = d(
  // Hero's Descent: he drops from high above, knife first, and the floor splits under the landing.
  () => { const f = si(0.02, IN), x = -46 + 46 * f, y = -78 + 70 * f; gone(0.56, 0.8, () => { for (let i = 0; i < 4; i++) B(x - 22 - i * 7, y - 34 - i * 10, x - 8 - i * 3, y - 13 - i * 4, 4 - i * 0.7, i % 2 ? X.purple : WHITE); hestia(x, y, 1.0, 1.7); }); contact(IN, 0, -6, 14); thrown(IN, 12, -PI / 2, 3.4, 70, (X0, Y0, i, k) => Q([[X0 - 4, Y0], [X0, Y0 - 5 * (1 - k)], [X0 + 4, Y0]], i % 2 ? X.brown : X.black), { fall: 70, y: 20 }); },
  () => { hush(up(0, 0.06, 0.55, 0.84), 82); const g = so(IN, IN + 0.1); if (g > 0) gone(0.7, 0.94, () => { E(0, 25, 34 * g, 5 * g, X.black); for (const q of [-1, 1]) { L(0, 25, q * 30 * g, 21, X.black); L(q * 30 * g, 21, q * 58 * g, 27, X.black); L(q * 16 * g, 23, q * 38 * g, 31, X.brown); } }); },
);

// ---- Kenshiro: what closes his higher-star combos
const DIPPER = [[-20, -30], [-8, -22], [3, -18], [10, -6], [6, 8], [20, 12], [24, -4]];
const knuckles = (x, y, k, rot = 0) => W(x, y, k, rot, () => { B(-26, 2, -6, 1, 12, X.black); B(-26, 2, -8, 1, 8, X.skin); E(2, 0, 11, 10, X.black); E(2, 0, 9.4, 8.4, X.skin); for (let i = 0; i < 4; i++) { B(6, -6 + i * 4, 12, -6 + i * 4, 4.6, X.black); B(6, -6 + i * 4, 11, -6 + i * 4, 2.6, X.skin); } });
const sevenStars = d(
  // The seven points of the Dipper light one after another on the target and are joined, then all flare at once.
  () => { gone(0.3, 0.45, () => knuckles(-70, -10, 1.2)); DIPPER.forEach(([x, y], i) => { const t = 0.06 + i * 0.035; if (u > t) gone(0.72, 0.94, () => { if (i) L(...DIPPER[i - 1], x, y, X.gold); D(x, y, 4, X.red); glint(x, y, 7 + 5 * (1 - s(t, t + 0.12)), X.gold); }); }); if (u > 0.36) { DIPPER.forEach(([x, y]) => burst(0.36, x, y, 16, 6, X.red, 2.6)); contact(0.36, 0, -8, 12); } },
  () => { hush(up(0, 0.06, 0.66, 0.9), 88); shock(0.36, 0, -8, 56, X.red, 4); },
);
const palmStrike = d(
  // One open palm lands; a ring of pressure comes out of the far side, late.
  () => { const [x, y, f] = fly(0.02, IN, -84, -6, -16, -8); gone(0.5, 0.7, () => { for (let i = 3; i >= 1; i--) F(0.3, () => knuckles(x - i * 11 * f, y, 1.5)); knuckles(x, y, 1.8); }); contact(IN, 0, -8, 13); if (u > 0.4) gone(0.7, 0.92, () => { const g = so(0.4, 0.6); for (let i = 0; i < 3; i++) E(18 + 20 * g + i * 9, -8, 4 + 3 * g, 14 + 14 * g - i * 4, i ? X.red : X.gold, 0.8); for (let i = -2; i <= 2; i++) B(14, -8 + i * 7, 22 + 46 * g, -8 + i * 13, 3.4 - Math.abs(i) * 0.6, WHITE); }); },
  () => { hush(up(0, 0.06, 0.66, 0.9), 84); gone(0.6, 0.85, () => E(0, 25, 46 * so(IN, IN + 0.14), 6, X.black)); },
);
const heavenFist = d(
  // The fist that pierces heaven: one rising blow with the column of his fighting spirit.
  () => { const f = si(0.02, IN), x = -34 + 34 * f, y = 40 - 52 * so(0.02, IN + 0.12); gone(0.62, 0.86, () => knuckles(x, y, 1.9, -1.25)); contact(IN, 0, -8, 14); thrown(IN, 14, -PI / 2, 2.6, 84, (X0, Y0, i) => glint(X0, Y0, 5, i % 2 ? X.gold : WHITE), { y: -8 }); },
  () => { hush(up(0, 0.06, 0.66, 0.9), 96); gone(0.66, 0.9, () => column(0, 30 * so(0.1, IN), 110 * so(0.1, IN + 0.1), [X.red, X.gold, WHITE])); shock(IN, 0, 18, 60, X.gold, 5); },
);

// ---- Desir Arman: what closes his higher-star combos
const sigil = (x, y, r, rot, c, n = 6) => { if (r < 3) return; O(x, y, r, 2.2, c); O(x, y, r * 0.72, 1.2, c); for (let i = 0; i < n; i++) { const a0 = rot + i * TAU / n, a1 = rot + (i + 2) * TAU / n; L(x + cos(a0) * r * 0.72, y + sin(a0) * r * 0.72, x + cos(a1) * r * 0.72, y + sin(a1) * r * 0.72, c); } };
const manaBlade = (x, y, an, k) => W(x, y, k, an, () => { P([[30, 0], [20, -4], [-6, -4], [-6, 4], [20, 4]], X.blue); P([[27, 0], [19, -2], [-5, -2], [-5, 2], [19, 2]], X.ice); B(-7, -9, -7, 9, 3.4, X.purple); B(-8, 0, -18, 0, 4, X.black); });
const shatter = d(
  // The enemy's own circle: caught in a net of lines, turned backwards, then broken to pieces.
  () => { const turn = u < IN + 0.1 ? -u * 9 : -(IN + 0.1) * 9; if (u < 0.4) { sigil(0, -8, 34 * so(0, 0.14), turn, X.purple); for (let i = -2; i <= 2; i++) { L(i * 13, -40, i * 13, -40 + 64 * so(0.08, IN), X.ice); L(-32, -8 + i * 13, -32 + 64 * so(0.08, IN), -8 + i * 13, X.ice); } } contact(0.4, 0, -8, 14); thrown(0.4, 18, 0, TAU, 66, (x, y, i, k) => W(x, y, 1 - k * 0.5, i + k * 7, () => { Q([[-6, -2], [6, -3], [1, 5]], i % 2 ? X.purple : X.ice); }), { y: -8, fall: 60 }); },
  () => { hush(up(0, 0.06, 0.66, 0.9), 90); shock(0.4, 0, -8, 62, X.purple, 4); },
);
const tower = d(
  // Five concentric circles stack above the target and drop on it one by one.
  () => { for (let i = 0; i < 5; i++) { const t = 0.04 + i * 0.03, g = so(t, t + 0.08), f = si(IN + i * 0.04, IN + 0.14 + i * 0.04), y = -58 + i * 9 + (20 - (-58 + i * 9)) * f, r = (30 - i * 3) * g; if (g > 0) gone(0.72, 0.94, () => { E(0, y, r + 2, r * 0.3 + 2, i % 2 ? X.purple : X.blue, 0.25); for (let j = 0; j < 20; j++) { const a0 = j * TAU / 20 + u * (i % 2 ? 4 : -4); if (j % 5) B(cos(a0) * r, y + sin(a0) * r * 0.3, cos(a0 + 0.3) * r, y + sin(a0 + 0.3) * r * 0.3, 2.4, i % 2 ? X.purple : X.ice); } }); } burst(IN + 0.3, 0, 14, 52, 12, X.purple, 4); contact(IN + 0.3, 0, 8, 13); },
  () => { hush(up(0, 0.06, 0.7, 0.92), 90); shock(IN + 0.3, 0, 22, 60, X.ice, 5); },
);
const swords = d(
  // Mana swords ring the target and run in together.
  () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.5, g = so(0.02 + i * 0.02, 0.1 + i * 0.02), f = si(IN + 0.06, IN + 0.18), r = 56 - 40 * f; if (g > 0) gone(0.68, 0.9, () => manaBlade(cos(an) * r, -8 + sin(an) * r * 0.8, an + PI, g)); } contact(IN + 0.18, 0, -8, 16); burst(IN + 0.18, 0, -8, 50, 12, X.ice, 4); },
  () => { hush(up(0, 0.06, 0.66, 0.9), 86); gone(0.6, 0.88, () => sigil(0, -8, 62 * so(0, IN), u * 3, X.blue, 8)); },
);

// ---- Rukia's first ultimate: the white moon. A circle cut with the sword, the pillar to the sky, the ice that breaks.
const whiteSword = (x, y, an, k) => W(x, y, k, an, () => { for (let i = 0; i < 16; i++) B(-18 - i * 3.4, 9 * sin(i * 0.55 - u * 20) * (i / 16), -21.4 - i * 3.4, 9 * sin((i + 1) * 0.55 - u * 20) * ((i + 1) / 16), 4.4 - i * 0.2, WHITE); Q([[42, -4], [30, -3], [-4, -3], [-4, 3], [34, 3]], X.ice); L(-3, -1, 34, -1, WHITE); O(-7, 0, 4.4, 2.6, WHITE); B(-11, 0, -19, 0, 4, X.bone); });
export const snowDancerStar1 = move('snow_dancer star 1', {
  is: 'Tsukishiro: the white sword draws a circle, a pillar of ice stands to the sky and shatters.', d: 1.15,
  front: () => {
    const turn = so(0.02, 0.26), an = PI * 0.75 + turn * TAU;
    gone(0.34, 0.46, () => { whiteSword(cos(an) * 56, 20 + sin(an) * 12, an + PI / 2, 1.1); });
    contact(0.4, 0, -8, 18);
    if (u > 0.4) gone(0.66, 0.74, () => { const g = so(0.4, 0.5); for (const [x, w, top] of [[-24, 9, -30], [24, 9, -38], [-36, 7, -6], [36, 7, -12]]) { P([[x - w, 25], [x, 25 + (top - 25) * g], [x + w, 25]], X.blue); P([[x - w * 0.3, 25], [x, 30 + (top - 25) * g], [x + w * 0.5, 25]], X.ice); L(x, 23, x, 28 + (top - 25) * g, WHITE); } });
    thrown(0.7, 20, 0, TAU, 80, (x, y, i, k) => W(x, y, 1 - k * 0.5, i + k * 6, () => P([[-5, 0], [0, -8], [5, 0], [0, 5]], i % 2 ? X.ice : WHITE)), { y: -16, fall: 60 });
    for (let i = 0; i < 9; i++) { const k = (u * 0.9 + h(i)) % 1; gone(0.82, 0.96, () => star(-52 + i * 13 + 4 * sin(u * 7 + i), -62 + 86 * k, 3.4, i + u * 3, WHITE, 6, 0.2)); }
  },
  back: () => {
    hush(up(0, 0.08, 0.82, 0.98), 108);
    const c = s(0.02, 0.26), rise = so(0.28, 0.42);
    gone(0.82, 0.96, () => { for (let i = 0; i < 30; i++) { if (i / 30 >= c) break; const a0 = PI * 0.75 + i * TAU / 30, a1 = a0 + TAU / 30; B(cos(a0) * 54, 20 + sin(a0) * 12, cos(a1) * 54, 20 + sin(a1) * 12, 4.4, WHITE); } });
    // The white moon that names the dance.
    gone(0.7, 0.9, () => { const g = so(0.14, 0.3); D(-46, -46, 13 * g, WHITE); D(-41, -49, 12 * g, C[0]); });
    if (rise > 0) gone(0.68, 0.78, () => { const H = 130 * rise; P([[-22, 22], [-18, 22 - H], [18, 22 - H], [22, 22]], X.blue, 0.7); P([[-13, 22], [-10, 22 - H], [10, 22 - H], [13, 22]], X.ice, 0.8); L(-6, 20, -5, 24 - H, WHITE); L(7, 20, 5, 30 - H, WHITE); });
    shock(0.7, 0, -8, 76, X.ice, 6);
  },
}, 7711);

// ---- Khun's first and second star: the floating lighthouses do the work
const lighthouse = (x, y, k) => W(x, y, k, 0, () => { Q([[0, -12], [12, -6], [0, 0], [-12, -6]], X.ice); Q([[-12, -6], [0, 0], [0, 14], [-12, 8]], X.blue); Q([[12, -6], [0, 0], [0, 14], [12, 8]], X.iron); L(0, 0, 0, 14, WHITE); L(-12, -6, 0, 0, WHITE); L(12, -6, 0, 0, WHITE); D(6, 4, 3, X.black); D(6, 4, 1.8, WHITE); G(6, 4, 8, X.ice, 0.7); });
const POSTS = [[-52, -36], [52, -36], [-56, 8], [56, 8]];
const khunLattice = {
  front: () => {
    POSTS.forEach(([x, y], i) => { const f = so(i * 0.04, 0.16 + i * 0.04); gone(0.86, 0.97, () => lighthouse(-86 + (x + 86) * f, -6 + (y + 6) * f, 1.1)); });
    const n = (u * 20) | 0;
    if (u > 0.26 && u < 0.62) POSTS.forEach(([x, y], i) => { const [bx, by] = POSTS[[1, 3, 0, 2][i]]; if (i < s(0.26, 0.4) * 4) bolt(x, y, bx, by, 10, n + i, X.blue, WHITE, 3.4); });
    if (u > 0.5) POSTS.forEach(([x, y], i) => { if (u < 0.74) bolt(x, y, 0, -8, 14, n + i + 7, X.blue, WHITE, 5); });
    contact(0.56, 0, -8, 18);
    if (u > 0.56) gone(0.78, 0.95, () => { const g = so(0.56, 0.72); for (let i = 0; i < 7; i++) { const an = -PI / 2 + i * TAU / 7, x = cos(an) * 40 * g, y = -8 + sin(an) * 34 * g; bolt(0, -8, x, y, 9, i + 2, X.blue, WHITE, 3); Q([[x + cos(an) * 10, y + sin(an) * 10], [x + cos(an + 1.9) * 6, y + sin(an + 1.9) * 6], [x + cos(an - 1.9) * 6, y + sin(an - 1.9) * 6]], X.ice); } });
  },
  back: () => { hush(up(0, 0.08, 0.8, 0.97), 104); if (u > 0.2) gone(0.7, 0.9, () => POSTS.forEach(([x, y], i) => { const [bx, by] = POSTS[[1, 3, 0, 2][i]]; L(x, y, bx, by, X.ice); })); shock(0.56, 0, -8, 70, X.blue, 5); },
};
const khunWinds = {
  front: () => {
    // Three lighthouses circle him like a gale and each lets its ice blades go from where it is.
    for (let i = 0; i < 3; i++) { const an = u * 7 + i * TAU / 3, x = -66 + cos(an) * 20, y = -12 + sin(an) * 30; gone(0.78, 0.94, () => lighthouse(x, y, 1)); }
    for (let i = 0; i < 9; i++) { const t = 0.2 + i * 0.05, an = t * 7 + i * TAU / 3, [x, y, f] = fly(t, t + 0.14, -66 + cos(an) * 20, -12 + sin(an) * 30, 0, -26 + (i % 4) * 12); if (f > 0 && f < 1) W(x, y - 14 * sin(f * PI) * (i % 2 ? 1 : -1), 1.1, 0, () => { Q([[16, 0], [-6, -5], [-10, 0], [-6, 5]], X.ice); L(-6, 0, 12, 0, WHITE); L(-22, 0, -10, 0, X.blue); }); contact(t + 0.14, 2, -26 + (i % 4) * 12, 8); }
    burst(0.74, 0, -8, 56, 14, X.ice, 4);
  },
  back: () => { hush(up(0, 0.08, 0.8, 0.97), 96); for (let i = 0; i < 3; i++) gone(0.76, 0.94, () => { const k = (u * 2.4 + i / 3) % 1; E(-66, -12, 14 + 16 * k, 24 + 14 * k, X.ice, 0.25 * (1 - k)); }); shock(0.74, 0, -8, 60, X.blue, 4); },
};

// ---- Subaru: the unseen hands rise behind the last scene of "Big Brother"
const shadowHands = () => { hush(up(0, 0.1, 0.8, 0.97), 100); const g = so(0.1, 0.5); gone(0.82, 0.97, () => { for (let i = 0; i < 6; i++) { const q = i % 2 ? 1 : -1, x0 = q * (58 - (i >> 1) * 13), x1 = q * (30 - (i >> 1) * 8) + 5 * sin(u * 11 + i), y1 = 26 - (44 + (i >> 1) * 11) * g; B(x0, 28, (x0 + x1) / 2 + q * 12, (28 + y1) / 2, 7, X.black); B((x0 + x1) / 2 + q * 12, (28 + y1) / 2, x1, y1, 5.4, X.black); L(x0, 26, (x0 + x1) / 2 + q * 12, (28 + y1) / 2, X.purple); D(x1, y1, 5, X.black); for (let j = -2; j <= 1; j++) { B(x1, y1, x1 - q * 8 + j * 1.5, y1 + j * 4.4 - 4, 2.6, X.black); L(x1 - q * 8 + j * 1.5, y1 + j * 4.4 - 4, x1 - q * 11, y1 + j * 4.4 - 3, X.purple); } } }); };

export const F2 = {
  slime_king: { sage, blackFlame, blackBolt, gluttony },
  alchemist_flame: { snap, emberRain, incinerate },
  stone_scientist: { tesla, powder, stoneRay },
  dungeon_farmer: { liaris, argonaut, volley, descent },
  murim_log: { sevenStars, palmStrike, heavenFist },
  returner_magic: { shatter, tower, swords },
};
/** Adds the pictures to the strikes of the heroes named. */
export const redrawF2 = (all, first) => {
  for (const [effect, pic, seed] of [[first.tower_khun.star1, khunLattice, 7712], [all.tower_khun.ultis[2], khunWinds, 7713]]) {
    const drawn = move(effect.meta.name, { is: effect.meta.desc, d: effect.meta.duration, front: pic.front, back: pic.back }, seed);
    Object.assign(effect.meta, { size: [240, 180], origin: [120, 112] });
    // The wind-up asked for with { tell } stays the one the hero had.
    const old = effect.draw, under = effect.drawBack;
    effect.draw = (pp, t, o) => (o.tell ? old : drawn.draw)(pp, t, o);
    effect.drawBack = (pp, t, o) => (o.tell ? under : drawn.drawBack)?.(pp, t, o);
  }
  const big = all.time_leaper.ultis[3], under = big.drawBack, hands = move(big.meta.name, { is: big.meta.desc, d: big.meta.duration, front: () => {}, back: shadowHands }, 7714);
  big.drawBack = (pp, t, o) => { under?.(pp, t, o); hands.drawBack(pp, t, o); };
  for (const [id, list] of Object.entries(F2)) { const strike = all[id].strike, behind = strike.drawBack; pictures(strike, list); const mine = strike.drawBack; strike.drawBack = (pp, t, o) => (list[o.dance] ? mine : behind)?.(pp, t, o); }
};
