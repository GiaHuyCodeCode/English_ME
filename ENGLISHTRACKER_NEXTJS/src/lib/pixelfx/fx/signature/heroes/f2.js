// B4, group 2 (heroes 46-105): a picture of its own for every basic blow that was still sharing one.
// Drawn around the point of contact; the hero's hand is at about x = -80 and the floor is y = 25.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, P as Q, S as P, G, W, F, pictures, glint, sin, cos, PI, min, TAU, WHITE } from "./_kit.js";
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

export const F2 = {
  slime_king: { sage, blackFlame, blackBolt, gluttony },
  alchemist_flame: { snap, emberRain, incinerate },
  stone_scientist: { tesla, powder, stoneRay },
  dungeon_farmer: { liaris, argonaut, volley, descent },
};
/** Adds the pictures to the strikes of the heroes named. */
export const redrawF2 = (all) => { for (const [id, list] of Object.entries(F2)) { const strike = all[id].strike, behind = strike.drawBack; pictures(strike, list); const mine = strike.drawBack; strike.drawBack = (pp, t, o) => (list[o.dance] ? mine : behind)?.(pp, t, o); } };
