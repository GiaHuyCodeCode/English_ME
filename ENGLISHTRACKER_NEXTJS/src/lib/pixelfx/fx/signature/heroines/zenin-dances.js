// Maki Zenin (zenin_blade): a picture for every technique, four finishers and three ultimates.
// She has no curse to throw, so nothing here glows: wood, steel, bone, and the green her blows leave in the air.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, star, W, F, dances, move, sin, cos, PI, max, WHITE, clamp } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, scar, swath } from "../heroes/_blow.js";

const IN = 0.28;
/** Naginata: point at the origin, shaft back along -x. */
const naginata = (len = 96) => { B(-26, 0, -len, 0, 7, X.black); B(-26, 0, -len, 0, 3.6, X.brown); P([[4, -9], [-10, 7], [-30, 7], [-30, -5], [-14, -6]], X.black); P([[0, -7], [-11, 4], [-28, 4], [-28, -2], [-14, -3]], X.steel); L(-1, -6, -13, -3, WHITE); L(-13, -3, -28, -2, WHITE); B(-30, -7, -30, 9, 5, C[1]); P([[-34, 4], [-40, 20], [-44, 4]], X.red); };
const katana = (len = 72, w = 4.4) => { const V = (d) => [[2, -4], [-14, -w - d], [-len * 0.6, -w - d + 3], [-len, -w - d], [-len, w + d], [-len * 0.6, w + d + 3], [-12, w + d]]; P(V(2), X.black); P(V(0), X.steel); P([[2, -4], [-14, -w], [-len * 0.6, -w + 3], [-len, -w], [-len, -w * 0.1], [-len * 0.6, 3], [-14, -w * 0.2]], WHITE); P([[-len + 1, -11], [-len + 1, 11], [-len - 5, 11], [-len - 5, -11]], X.black); B(-len - 6, 0, -len - 28, 0, 7, X.black); for (let i = 0; i < 4; i++) D(-len - 9 - i * 5.4, 0, 1.8, C[2]); };
/** The dragon-bone sword: a jaw with a grip, vents along its spine breathing by v. */
const jaw = (v = 0, len = 92) => { P([[8, -2], [-12, -19], [-len, -16], [-len - 8, -6], [-len, 7], [-14, 10]], X.black); P([[4, -2], [-13, -15], [-len + 2, -12], [-len + 2, -2], [-14, -2]], X.bone); P([[4, -2], [-14, -2], [-len + 2, -2], [-len + 2, 4], [-15, 6]], C[2]); for (let i = 0; i < 7; i++) { const x = -14 - i * 10.6; P([[x, 5], [x - 8.4, 5], [x - 3, 17]], X.black); P([[x - 1.4, 5], [x - 7, 5], [x - 3.2, 13]], WHITE); if (i < 6) { P([[x - 4, -15], [x - 10, -15], [x - 9, -21], [x - 5, -21]], X.black); if (v > 0.03) { P([[x - 3, -20], [x - 11, -20], [x - 12 - 16 * v, -20 - 24 * v]], C[2]); P([[x - 5, -20], [x - 10, -20], [x - 11 - 10 * v, -20 - 15 * v]], WHITE); } } } D(-24, -8, 4, X.black); D(-24, -8, 2.2, C[2]); B(-len - 6, -3, -len - 28, -3, 9, X.black); B(-len - 8, -3, -len - 26, -3, 5, X.wine); };
/** One rod of Playful Cloud from (x0, y0) to (x1, y1). */
const rod = (x0, y0, x1, y1, w = 10) => { const n = [y0 - y1, x1 - x0], l = Math.hypot(...n) || 1; B(x0, y0, x1, y1, w + 4, X.black); B(x0, y0, x1, y1, w, X.red); B(x0 + (n[0] / l) * -w * 0.24, y0 - w * 0.2, x1 + (n[0] / l) * -w * 0.24, y1 - w * 0.2, w * 0.26, X.pink); for (const k of [0.06, 0.94]) { const x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; B(x - (x1 - x0) * 0.045, y - (y1 - y0) * 0.045, x + (x1 - x0) * 0.045, y + (y1 - y0) * 0.045, w + 3, X.gold); } };
const chain = (x0, y0, x1, y1, n = 4) => { for (let i = 0; i <= n; i++) { const k = i / n; O(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 4.4, 2.2, i % 2 ? X.steel : X.iron); } };
/** A curled cloud, the kind painted on a screen. */
const cloud = (x, y, r, c = C[3], rim = C[1]) => { for (const [k, q] of [[4, rim], [0, c]]) { D(x, y, r + k, q); D(x - r * 1.1, y + r * 0.35, r * 0.7 + k, q); D(x + r * 1.1, y + r * 0.3, r * 0.76 + k, q); E(x, y + r * 0.8, r * 1.9 + k, r * 0.34 + k, q); } for (const [dx, dy, R0] of [[0, 0, 0.62], [-1.1, 0.35, 0.42], [1.1, 0.3, 0.46]]) { O(x + dx * r, y + dy * r, R0 * r, 2.6, C[2]); O(x + dx * r + R0 * r * 0.2, y + dy * r, R0 * r * 0.45, 2.2, C[2]); } };
const chips = (t0, n = 12, dir = -0.4, spread = 3, v = 68, y = -4) => thrown(t0, n, dir, spread, v, (x, Y, i, q) => P([at(x, Y, i + q * 8, 9), at(x, Y, i + q * 8 + 2.4, 4.6), at(x, Y, i + q * 8 + 3.9, 4.6)], [C[2], C[1], X.steel, WHITE][i % 4]), { fall: 56, y });
const planks = (t0, n = 12, v = 76, y = 0) => thrown(t0, n, -PI / 2, 3.2, v, (x, Y, i, q) => W(x, Y, 1, q * 7 + i, () => { P([[-9, -3.4], [9, -3.4], [9, 3.4], [-9, 3.4]], X.black); P([[-7, -1.8], [7, -1.8], [7, 1.8], [-7, 1.8]], i % 2 ? X.brown : C[1]); }), { fall: 84, y });
/** A jagged star of force behind the target. */
const force = (t0, r = 82, y = -8, n = 9) => { const g = so(t0, t0 + 0.13); if (g > 0.01) F(1 - s(0.58, 0.86), () => { star(2, y, r * g, 0.2, C[1], n, 0.6); star(2, y, r * 0.84 * g, 0.2, C[2], n, 0.58); star(2, y, r * 0.44 * g, 0.5, C[3], n, 0.6); }); };
/** Her fist, bandaged, knuckles forward along +x. */
const knuckle = () => { P([[-46, -9], [-14, -12], [-14, 12], [-46, 10]], X.black); P([[-46, -6], [-14, -9], [-14, 9], [-46, 7]], X.bone); for (let i = 0; i < 4; i++) L(-40 + i * 8, -7, -35 + i * 8, 7, C[1]); P([[-16, -15], [10, -15], [18, -9], [18, 10], [8, 15], [-14, 14]], X.black); for (let i = 0; i < 4; i++) P([[-2, -12 + i * 6.2], [12, -12 + i * 6.2], [15, -9.6 + i * 6.2], [12, -7 + i * 6.2], [-2, -7 + i * 6.2]], X.skin); P([[-13, -12], [-3, -12], [-3, 12], [-13, 11]], X.skin); B(-10, 3, 6, 8, 5, X.black); B(-10, 3, 6, 8, 3, X.skin); };
/** A tiger's head from the front. */
const tiger = (r, m) => { for (const d of [-1, 1]) { D(d * r * 0.76, -r * 0.8, r * 0.34, X.black); D(d * r * 0.76, -r * 0.8, r * 0.24, C[2]); } P([[-r * 0.8, -r * 0.8], [r * 0.8, -r * 0.8], [r * 1.12, r * 0.1], [r * 0.66, r * 0.92], [-r * 0.66, r * 0.92], [-r * 1.12, r * 0.1]], X.black); P([[-r * 0.72, -r * 0.7], [r * 0.72, -r * 0.7], [r, r * 0.08], [r * 0.56, r * 0.8], [-r * 0.56, r * 0.8], [-r, r * 0.08]], C[2]); for (const d of [-1, 1]) { P([[d * r * 0.2, -r * 0.14], [d * r * 0.7, -r * 0.4], [d * r * 0.56, 0]], C[3]); D(d * r * 0.46, -r * 0.17, r * 0.08, X.black); for (let i = 0; i < 3; i++) P([[d * r, r * (-0.24 + i * 0.22)], [d * r * 0.62, r * (-0.02 + i * 0.2)], [d * r * 0.98, r * (-0.12 + i * 0.22)]], X.black); } for (let i = -1; i < 2; i++) P([[i * r * 0.26 - 3, -r * 0.7], [i * r * 0.2, -r * 0.3], [i * r * 0.26 + 3, -r * 0.7]], X.black); P([[-r * 0.18, r * 0.08], [r * 0.18, r * 0.08], [0, r * 0.24]], X.pink); E(0, r * 0.52, r * 0.42, r * (0.05 + 0.26 * m), X.black); if (m > 0.3) for (const d of [-1, 1]) { P([[d * r * 0.36, r * 0.34], [d * r * 0.16, r * 0.3], [d * r * 0.25, r * 0.62]], WHITE); P([[d * r * 0.3, r * 0.72], [d * r * 0.14, r * 0.74], [d * r * 0.22, r * 0.48]], WHITE); } };
/** A tiled roof, ridge up, w half width. */
const roof = (w) => { P([[-w - 10, 4], [-w * 0.62, -26], [w * 0.62, -26], [w + 10, 4], [w + 4, 11], [-w - 4, 11]], X.black); P([[-w - 3, 3], [-w * 0.6, -22], [w * 0.6, -22], [w + 3, 3]], C[1]); for (let i = 0; i <= 10; i++) { const k = i / 10; B(-w * 0.6 + 1.2 * w * k, -22, -w - 2 + (2 * w + 4) * k, 3, 3, i % 2 ? C[2] : C[0]); } B(-w * 0.64, -26, w * 0.64, -26, 9, X.black); B(-w * 0.62, -27, w * 0.62, -27, 4, C[2]); for (const d of [-1, 1]) { D(d * w * 0.66, -29, 6, X.black); D(d * w * 0.66, -29, 3.4, X.gold); } B(-w - 3, 7, w + 3, 7, 4, X.brown); };
/** The gate of the clan: two posts, two beams. */
const gate = (g, cut = 0) => { const beam = (y, w, dy) => { for (const d of [-1, 1]) W(d * 16 * cut, dy * cut, 1, d * 0.5 * cut, () => { P([[0, y - 7], [d * w, y - 10], [d * (w + 5), y + 2], [d * 3, y + 6]], X.black); P([[0, y - 4], [d * (w - 2), y - 7], [d * w, y], [d * 3, y + 3]], X.wine); }); }; for (const d of [-1, 1]) { P([[d * 38, 28], [d * 38, 28 - 74 * g], [d * 52, 28 - 74 * g], [d * 54, 28]], X.black); P([[d * 41, 28], [d * 41, 28 - 74 * g], [d * 49, 28 - 74 * g], [d * 50, 28]], X.wine); } beam(28 - 78 * g, 72, 30); beam(28 - 56 * g, 58, 44); };

const pictures = {
  // Bare Knuckles: she put the weapon down on purpose.
  knuckles: {
    back: () => force(0.26, 84),
    front: () => { for (let i = 0; i < 4; i++) { const t = i * 0.07, f = si(t, t + 0.08), y = [-24, 8, -8, -6][i], k = i === 3 ? 1.5 : 1, z = i === 3 ? 1 - s(0.56, 0.78) : 1 - s(t + 0.16, t + 0.26); if (f > 0) F(z, () => { for (let j = 1; j < 3; j++) W(-88 + (84 - 26 * j) * f, y, k, 0, () => P([[-46, -9], [16, -13], [18, 11], [-46, 10]], C[j === 1 ? 2 : 1])); W(-88 + 86 * f, y, k, 0.1 * (i % 2 ? 1 : -1), knuckle); }); contact(t + 0.08, 12, y, 9 + 3 * i); } chips(0.3, 14, 0, 3.2, 72, -6); },
  },
  // Spear without Curse: honest steel, floor to ceiling.
  spear: {
    back: () => { const f = so(0.1, 0.34); if (f > 0.01) F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 4; i++) swath((k) => at(-30, 16, 1 - 2.6 * k, 70 + i * 13), 11, max(0, f - 0.5 - i * 0.08), f, i % 2 ? C[1] : C[2], C[3], C[0], 12); }); },
    front: () => { const f = so(0.02, 0.3), an = 1.1 - 2.5 * f; swath((k) => at(-62, 16, 1.1 - 2.5 * k, 76), 24 * (1 - s(0.38, 0.62)), max(0, s(0.28, 0.6)), f, C[2], WHITE, C[1], 16); F(1 - s(0.54, 0.76), () => W(...at(-62, 16, an, 92), 1.1, an, () => naginata(112))); contact(0.18, 8, 2, 16); chips(0.18, 16, -1.2, 2.2, 84, 0); },
  },
  // Tiger Knee: the tiger is only a way of standing. The knee is a knee.
  tiger: {
    back: () => { const g = so(0, 0.18), m = up(0.18, IN, 0.62, 0.8); if (g > 0.01) F(1 - s(0.66, 0.9), () => W(4, -16, g, 0, () => tiger(47, m))); },
    front: () => { const f = si(0.04, IN); F(1 - s(0.54, 0.76), () => W(-66 + 60 * f, 34 - 42 * f, 1, -0.75 * f + 0.2, () => { P([[-62, 6], [-8, -18], [10, -8], [6, 10], [-54, 30]], X.black); P([[-60, 9], [-8, -14], [6, -6], [2, 7], [-52, 26]], C[1]); P([[-4, -14], [14, -4], [-4, 46], [-22, 42]], X.black); P([[-3, -9], [10, -3], [-7, 41], [-18, 39]], C[1]); B(-13, 22, 3, 27, 9, X.bone); P([[-24, 40], [-4, 44], [-8, 58], [-36, 54]], X.black); D(0, -6, 11, X.black); D(0, -6, 8, X.bone); })); contact(IN, 6, -14, 17); const k = so(IN, 0.46); if (k > 0.01) F(1 - s(0.5, 0.7), () => { for (let i = 0; i < 4; i++) { const x = -21 + i * 14; swath((q) => [x + 14 * q, -44 + 66 * q], 7, 0, k, WHITE, C[3], C[0], 8); } }); chips(IN, 12, -0.8, 3, 74, -12); },
  },
  // Glasses Off: she can see it perfectly well without them.
  glasses: {
    back: () => { const o = so(0.16, IN); F(1 - s(0.66, 0.9), () => { P([[-78, -52], [74, -58], [70, 6], [-74, 12]], C[0]); for (const d of [-1, 1]) { P([[d * 10, -14], [d * 26, -24 - 15 * o], [d * 64, -26 - 10 * o], [d * 54, -14 + 4 * o], [d * 28, -8 + 4 * o]], C[3]); D(d * 38, -22, 10 * o, C[2]); D(d * 38, -22, 5 * o, X.black); D(d * 38 - 3, -26, 2.4 * o, WHITE); B(d * 8, -26, d * 62, -46, 7, C[1]); } }); },
    front: () => { const f = si(0.06, 0.2), k = s(0.2, 0.62); F(1 - s(0.52, 0.74), () => { W(-14 + 14 * f, 66 - 74 * f, 1.4, -PI / 2, knuckle); }); F(1 - s(0.56, 0.8), () => W(6 * k, -8 - 66 * k * (1.5 - k), 1.1, 2.6 * k, () => { for (const d of [-1, 1]) { D(d * 25, 0, 22, X.black); D(d * 25, 0, 17.6, k > 0.02 ? C[0] : C[3]); P([[d * 25 - 10, 5], [d * 25 + 3, -12], [d * 25 + 10, -9], [d * 25 - 4, 9]], WHITE); if (k > 0.02) for (let i = 0; i < 4; i++) B(d * 25, 0, ...at(d * 25, 0, i * 1.6 + d, 18), 2.4, X.black); B(d * 45, -4, d * 62, -9, 5, X.black); } B(-6, -3, 6, -3, 5, X.black); })); contact(0.2, 0, -8, 17); thrown(0.2, 16, -PI / 2, 2.6, 88, (x, y, i, q) => P([at(x, y, i + q * 9, 9), at(x, y, i + q * 9 + 2.2, 6), at(x, y, i + q * 9 + 4.2, 4)], i % 3 ? C[3] : WHITE), { fall: 70, y: -10 }); },
  },
  // Armoury Throw: everything in the storehouse, handle last.
  armoury: {
    back: () => { force(0.3, 76); },
    front: () => { const T = [[-34, 0.24, () => naginata(80)], [14, -0.2, () => katana(66)], [-16, 0.1, () => { rod(0, 0, -44, 0, 9); chain(-48, 0, -58, 0, 2); rod(-62, 0, -96, 0, 9); }], [2, -0.06, () => naginata(80)], [-8, 0, () => jaw(1, 74)]]; T.forEach(([y, an, fn], i) => { const t = i * 0.05, f = si(t, t + 0.1), k = 1 - f; if (f > 0) F(1 - s(0.58 + i * 0.02, 0.8), () => { const x = -92 * k + (i - 2) * 3; if (k > 0) B(x - 100, y, x - 10, y, 12, C[2], 0.8); W(x, y - 60 * k * an, 0.95, an, fn); }); contact(t + 0.1, 4, y, 9 + i * 2); }); chips(0.32, 14, 0, 3.4, 72, -8); },
  },
  // Clan House Roof: the whole of it.
  roof: {
    back: () => { roll(IN, 0, 12, 92, X.iron, X.steel); const g = so(IN, 0.42); if (g > 0.01) F(1 - s(0.66, 0.9), () => { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) W(d * (30 + i * 13), 28, 1, d * (0.2 + 0.16 * i), () => { P([[-6, 0], [-6, -76 * g], [6, -70 * g], [6, 0]], X.black); P([[-3.4, 0], [-3.4, -72 * g], [3.4, -67 * g], [3.4, 0]], i % 2 ? X.brown : X.wine); }); }); },
    front: () => { const f = si(0, IN), k = so(IN, 0.5); F(1 - s(0.6, 0.82), () => { if (f < 1) { W(0, -96 + 104 * f, 1, 0.12 * (1 - f), () => roof(58)); for (let i = 0; i < 6; i++) B(-60 + i * 24, -110 + 70 * f, -60 + i * 24, -130 + 92 * f, 3, C[3]); } else for (const d of [-1, 1]) W(d * 15 * k, 8 + 5 * k, 1, d * 0.4 * k, () => { p2(d); }); }); contact(IN, 0, 6, 18); planks(IN, 16, 84, 6); },
  },
  // Hilt to the Floor: she does not even draw it.
  hilt: {
    back: () => { const g = so(IN, 0.42); if (g > 0.01) F(1 - s(0.66, 0.88), () => { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const x = d * (18 + i * 17), H = (92 - i * 19) * g; P([[x - 11, 28], [x + d * 4 - 7, 28 - H], [x + d * 12, 28 - H * 0.84], [x + 12, 28]], X.black); P([[x - 8, 28], [x + d * 4 - 4, 31 - H], [x + d * 5, 28 - H * 0.6], [x, 28]], X.steel); P([[x, 28], [x + d * 5, 28 - H * 0.6], [x + d * 10, 28 - H * 0.8], [x + 9, 28]], X.iron); } }); },
    front: () => { const f = si(0, IN); F(1 - s(0.58, 0.8), () => W(0, 22 - 96 * (1 - f), 1, 0, () => { P([[-9, 4], [9, 4], [8, -44], [-8, -44]], X.black); P([[-6, 0], [6, 0], [5, -42], [-5, -42]], C[1]); for (let i = 0; i < 5; i++) P([[-5, -5 - i * 8], [0, -9 - i * 8], [5, -5 - i * 8], [0, -1 - i * 8]], X.bone); P([[-24, -44], [24, -44], [22, -52], [-22, -52]], X.black); P([[-20, -46], [20, -46], [19, -50], [-19, -50]], X.gold); P([[-10, -52], [10, -52], [10, -116], [-10, -116]], X.black); P([[-7, -52], [7, -52], [7, -116], [-7, -116]], X.wine); D(0, 4, 9, X.black); D(0, 4, 5.4, X.gold); })); contact(IN, 0, 20, 18); const k = so(IN, 0.44); if (k > 0.01) F(1 - s(0.7, 0.88), () => { for (let i = 0; i < 9; i++) { const an = PI + (i * PI) / 8; B(0, 26, 82 * k * cos(an), 26 + 5 * sin(an) - 3, 6, X.black); B(0, 26, 78 * k * cos(an), 26 + 5 * sin(an) - 3, 2.6, C[2]); } for (const d of [-1, 1]) P([[d * 10, 28], [d * 26, 28 - 34 * k], [d * 38, 28 - 26 * k], [d * 46, 28]], X.iron); }); planks(IN, 8, 80, 16); chips(IN, 10, -PI / 2, 2.6, 88, 16); },
  },
  // Saved-Up Swing: the bone sword has been holding its breath.
  saved: {
    back: () => { const g = so(IN, 0.42); if (g > 0.01) F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 7; i++) { const an = -1.9 + i * 0.42; P([at(6, 4, an - 0.2, 14), at(6, 4, an, (96 - 10 * (i % 2)) * g), at(6, 4, an + 0.2, 14)], i % 2 ? C[1] : C[2]); } }); },
    front: () => { const f = si(0.08, IN), an = -2.3 + 2.7 * f; swath((k) => at(-52, 0, -2.3 + 2.7 * k, 72), 34 * (1 - s(0.36, 0.6)), max(0, s(0.26, 0.58)), f, C[2], WHITE, C[1], 16); F(1 - s(0.56, 0.78), () => W(...at(-52, 0, an, 82), 1.05, an, () => jaw(so(0.02, 0.12) * (1 - s(0.36, 0.56)), 84))); contact(IN, 10, 4, 18); chips(IN, 16, 0.2, 3.4, 80, 4); scar(IN, -30, 50, 5); },
  },
  // Cut What's Inside: the body is left standing.
  inside: {
    back: () => { const k = so(IN, 0.52), g = so(0.04, 0.2); F(1 - s(0.64, 0.9), () => { for (const d of [-1, 1]) W(d * 15 * k, d * 8 * k, 1, d * 0.12 * k, () => { const q = d < 0 ? [[-54, 28], [-60, -26 * g], [-34, -54 * g], [-22, -78 * g], [10, -80 * g], [-22, 28]] : [[14, -78 * g], [26, -56 * g], [56, -28 * g], [56, 28], [-16, 28]]; P(q.map(([x, y]) => [x + d * 3, y - 2]), C[1]); P(q, C[2]); }); for (const [x, y] of [[-14, -52], [20, -50]]) { D(x + (x < 0 ? -15 : 15) * k, y * g, 8 * g, WHITE); D(x + (x < 0 ? -15 : 15) * k, y * g, 4 * g, X.black); } }); },
    front: () => { const f = so(0.14, IN); swath((k) => [-64 + 110 * k, 34 - 96 * k + 14 * sin(k * PI)], 17 * (1 - s(0.36, 0.6)), max(0, s(0.28, 0.58)), f, X.steel, WHITE, X.black, 16); F(1 - s(0.4, 0.6), () => W(-64 + 118 * f, 34 - 100 * f, 1, -0.72, () => katana(74))); contact(IN, 2, -14, 15); const k = so(0.32, 0.5); if (k > 0.01) F(1 - s(0.62, 0.82), () => { for (let i = 0; i < 6; i++) { const q = i / 5, x = -30 + 62 * q, y = 14 - 54 * q; P([[x - 6, y + 4], [x - 14 * k, y - 18 * k], [x + 6, y - 5]], C[2]); P([[x - 6, y + 4], [x + 14 * k, y + 18 * k], [x + 6, y - 5]], C[3]); } }); chips(IN, 12, -0.7, 5, 66, -14); },
  },
  // Scar Tissue: the burn is the map of everything that failed to stop her.
  scars: {
    back: () => { force(0.22, 80, -10, 7); },
    front: () => { const f = so(0.06, 0.26); for (let i = 0; i < 4; i++) { const t = 0.05 + i * 0.03, k = so(t, t + 0.16), x = -36 + i * 21, z = s(0.54, 0.8); if (k <= 0) continue; F(1 - z, () => { const V = [[x - 10, 30], [x - 2, 12], [x - 7, -4], [x + 7, -22], [x + 2, -40], [x + 16, -70]]; for (const [w, c] of [[17, X.black], [11, X.wine], [6, X.red], [2.4, X.pink]]) for (let j = 0; j < 5; j++) { const q = clamp(k * 5 - j); if (q > 0) B(...V[j], V[j][0] + (V[j + 1][0] - V[j][0]) * q, V[j][1] + (V[j + 1][1] - V[j][1]) * q, w * (1 - 0.13 * j), c); } }); } F(1 - s(0.36, 0.56), () => W(-14 + 26 * f, 62 - 106 * f, 1.25, -PI / 2 + 0.2, knuckle)); contact(0.24, 4, -16, 16); chips(0.22, 16, -PI / 2, 2, 88, 0); },
  },
  // Invisible Stair: nothing there, and she climbs it.
  stair: {
    back: () => { for (let i = 0; i < 6; i++) { const t = i * 0.045, g = so(t, t + 0.1), x = -78 + i * 27, y = 22 - i * 15; F(g * (1 - s(0.6, 0.86)), () => { P([[x - 21 * g, y], [x - 9, y - 9], [x + 27 * g, y - 9], [x + 15, y]], C[1]); P([[x - 16 * g, y - 2], [x - 7, y - 7], [x + 21 * g, y - 7], [x + 12, y - 2]], C[3]); P([[x - 21 * g, y], [x + 15, y], [x + 15, y + 5], [x - 19, y + 5]], C[2]); }); } },
    front: () => { const f = so(0.12, 0.32); for (let i = 0; i < 4; i++) { const t = i * 0.05, k = s(t, t + 0.3), x = -82 + i * 25, y = 18 - i * 14; if (k > 0 && k < 1) F(1 - k, () => { E(x, y, 24 * so(t, t + 0.2) + 4, 7 * so(t, t + 0.2) + 1, C[2]); E(x, y, 15 * so(t, t + 0.2) + 2, 4 * so(t, t + 0.2) + 1, WHITE); }); } swath((k) => at(-52, 26, 0.9 - 2.5 * k, 66 + 8 * k), 30 * (1 - s(0.42, 0.66)), max(0, s(0.32, 0.64)), f, C[2], WHITE, C[1], 16); F(1 - s(0.42, 0.62), () => { const an = 0.9 - 2.5 * f; W(...at(-52, 26, an, 78), 1, an, () => katana(70)); }); contact(0.22, 12, 0, 16); chips(0.22, 14, -1.3, 2.2, 82, -4); },
  },
  // Nothing Left to Bind: chains need something to hold on to.
  chains: {
    back: () => { shackles(-1); const g = so(IN, 0.42); if (g > 0.01) F(1 - s(0.62, 0.88), () => { star(0, -4, 84 * g, 0, C[1], 6, 0.56); star(0, -4, 68 * g, 0, C[2], 6, 0.54); }); },
    front: () => { shackles(1); const f = si(0.08, IN); F(1 - s(0.52, 0.74), () => W(-24 * (1 - f), 10 - 104 * (1 - f), 1.1, 0.2 * (1 - f), () => { P([[-13, -78], [12, -78], [13, -12], [30, -2], [31, 9], [-14, 9]], X.black); P([[-10, -78], [9, -78], [10, -10], [27, 0], [28, 6], [-11, 6]], C[1]); P([[-10, -34], [9, -34], [10, -10], [27, 0], [28, 6], [-11, 6]], X.wine); for (let i = 0; i < 3; i++) L(-9, -28 + i * 8, 9, -26 + i * 8, X.bone); B(-13, 9, 30, 9, 5, X.black); })); contact(IN, 0, 12, 18); if (u > IN) thrown(IN, 16, -PI / 2, 5, 84, (x, y, i, q) => W(x, y, 1, q * 9 + i, () => { O(0, 0, 8, 4, X.black); O(0, 0, 7, 2.2, i % 2 ? X.steel : C[2]); }), { fall: 60, y: -6 }); },
  },
};
/** Half of the broken roof: each side falls its own way. */
function p2(d) { P([[0, -26], [d * 36, -26], [d * 68, 4], [d * 62, 11], [d * 6, 11], [d * -4, -4]], X.black); P([[d * 3, -22], [d * 35, -22], [d * 61, 3], [d * 7, 3], [d * 1, -6]], C[1]); for (let i = 0; i < 5; i++) B(d * (5 + i * 7), -22, d * (8 + i * 12.4), 3, 3, i % 2 ? C[2] : C[0]); B(d * 2, -27, d * 37, -27, 4, C[2]); B(d * 8, 7, d * 61, 7, 4, X.brown); }
/** The chains round the target before the heel comes down. */
function shackles(side) { if (u > IN) return; const g = so(0, 0.12), c = si(0.1, 0.24), R0 = 80 - 48 * c; F(g, () => { for (let r = 0; r < 3; r++) { const f = (k) => { const an = (side > 0 ? 0 : PI) + k * PI, x = cos(an) * R0; return [x, 16 - r * 20 + sin(an) * R0 * 0.2 + x * (r % 2 ? 0.24 : -0.24)]; }; for (let i = 0; i < 12; i++) { const [x, y] = f((i + 0.5) / 12), [x1, y1] = f((i + 0.9) / 12), an = Math.atan2(y1 - y, x1 - x); W(x, y, 1, an, () => { if (i % 2) { E(0, 0, 11, 7.6, X.black); E(0, 0, 9, 5.6, X.steel); E(0, 0, 4.6, 2, X.black); } else { B(-10, 0, 10, 0, 7, X.black); B(-9, 0, 9, 0, 4, X.iron); } }); } } }); }

const strike = dances("zenin_blade", "Mỗi đòn một vũ khí hay một cú đánh bằng thân mình: nắm đấm, giáo, gối hổ, kính vỡ, kho vũ khí, mái nhà, chuôi kiếm, đao xương, bậc thang vô hình, xiềng xích", pictures, "scars", 6070);

const star1 = move("zenin_blade star 1", {
  is: "Tam khúc côn đỏ quay tròn rồi duỗi thẳng thành một gậy dài nện xuống; áng mây cuộn sau lưng bị đập tan", d: 1.05,
  tell: () => { // three rods on two chains go round once
    const g = so(0, 0.2), an = -2 + 8 * si(0, 1); if (g > 0.01) F(up(0, 0.1, 0.86, 1), () => W(-10, -20, g, an, () => { rod(-17, 0, 17, 0); chain(19, 0, 26, 8, 2); rod(29, 10, 52, 34); chain(-19, 0, -26, -8, 2); rod(-29, -10, -52, -34); })); if (u < 0.86) O(-10, -20, 64 * g, 2.4, C[2], 0.8);
  },
  back: () => { hush(up(0, 0.08, 0.5, 0.86)); const g = so(HIT - 0.08, HIT), k = so(HIT, 0.62); if (g > 0.01) F(1 - s(0.66, 0.92), () => { if (k <= 0) cloud(4, -34, 34 * g); else for (const [dx, dy, r] of [[-1, -0.5, 20], [1, -0.6, 22], [-0.7, 0.3, 15], [0.8, 0.25, 17], [0, -1, 18]]) cloud(4 + dx * (24 + 44 * k), -22 + dy * 30 * (0.6 + k), r * (1 - 0.3 * k)); }); const f = so(HIT, HIT + 0.12); if (f > 0.01) F(1 - s(0.72, 0.92), () => { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const x = d * (20 + i * 17), H = (60 - i * 12) * f; P([[x - 10, 28], [x + d * 3, 28 - H], [x + d * 13, 28 - H * 0.7], [x + 10, 28]], X.black); P([[x - 7, 28], [x + d * 3, 32 - H], [x + d * 6, 28 - H * 0.4], [x + 5, 28]], i % 2 ? X.iron : X.steel); } }); },
  front: () => {
    const f = si(0, HIT), an = -2.2 + 2.3 * f, z = s(0.56, 0.78), b = 5 * sin(u * 70) * up(HIT, HIT + 0.02, HIT + 0.05, 0.42);
    swath((k) => at(-70, 4, -2.2 + 2.3 * k, 84), 34 * (1 - s(0.3, 0.54)), max(0, s(0.18, 0.5)), f, X.red, WHITE, X.wine, 16);
    F(1 - z, () => W(-70, 4 + b * 0.3, 1, an, () => { rod(-30, 0, 12, 0, 13); chain(17, 0, 25, 0, 2); rod(30, 0, 66, b * 0.5, 13); chain(71, b * 0.5, 78, b * 0.6, 2); rod(83, b * 0.6, 116, b, 15); }));
    contact(HIT, 14, 10, 21); const k = so(HIT, HIT + 0.12); if (k > 0.01) F(1 - s(0.8, 0.96), () => { for (const d of [-1, 1]) { P([[d * 6, 28], [d * 24, 28 - 30 * k], [d * 44, 28 - 20 * k], [d * 60, 28]], X.black); P([[d * 10, 28], [d * 24, 28 - 25 * k], [d * 40, 28 - 16 * k], [d * 50, 28]], X.iron); P([[d * 24, 28 - 30 * k], [d * 44, 28 - 20 * k], [d * 40, 28 - 15 * k], [d * 25, 28 - 24 * k]], C[2]); } });
    for (let i = 0; i < 3; i++) { const q = s(HIT + i * 0.05, 0.5 + i * 0.07); if (q > 0 && q < 1) F(1 - q, () => { for (const d of [-1, 1]) swath((n) => at(8, 10, -PI / 2 + d * (0.3 + 1.2 * n), 24 + 62 * so(HIT + i * 0.05, 0.6)), 9 * (1 - q), 0, 1, i % 2 ? C[2] : C[3], WHITE, C[1], 8); }); }
    chips(HIT, 18, -PI / 2, 3.6, 90, 8);
  },
}, 6071);

const star2 = move("zenin_blade star 2", {
  is: "Đao xương rồng nuốt trọn đà vung rồi xả hết ra sau; bộ hàm khổng lồ ngoạm xuống đúng theo đường chém", d: 1.05,
  tell: () => { // the vents drink the air in
    const g = so(0, 0.24), b = 0.5 + 0.5 * sin(u * 26); if (g > 0.01) F(up(0, 0.1, 0.86, 1), () => { W(8, -30 - 4 * g, 1, -0.5, () => jaw(0, 92)); for (let i = 0; i < 10; i++) { const k = (u * 2.6 + h(i)) % 1, q = at(-30, -18, -2.9 + i * 0.32, 62 * (1 - k) + 8); L(...q, ...at(...q, -2.9 + i * 0.32, 14), i % 2 ? C[2] : C[3]); } D(-22, -24, 6 * g + 3 * b, C[2]); D(-22, -24, 4 * g, WHITE); });
  },
  back: () => { hush(up(0, 0.08, 0.5, 0.86)); const o = 1 - si(HIT - 0.12, HIT) + 0.16 * up(HIT, HIT + 0.04, 0.3, 0.5), z = 1 - s(0.66, 0.9); F(z * s(0, 0.05), () => { W(4, -16, 1, 0, () => { W(0, -30 * o, 1, 0, () => { P([[-70, -4], [-62, -40], [-20, -58], [34, -52], [70, -22], [66, 2]], X.black); P([[-65, -5], [-57, -36], [-19, -53], [33, -47], [64, -20], [61, -2]], X.bone); P([[-14, -36], [10, -40], [18, -26], [-6, -20]], X.black); D(4, -30, 5, C[2]); D(4, -30, 2.4, WHITE); P([[46, -30], [56, -24], [48, -20]], X.black); P([[-56, -36], [-76, -62], [-38, -46]], X.black); P([[-52, -36], [-68, -55], [-38, -43]], X.bone); for (let i = 0; i < 8; i++) P([[-58 + i * 15, -4], [-46 + i * 15, -4], [-51 + i * 15, 20 + 5 * (i % 2)]], i % 2 ? WHITE : X.bone); }); W(0, 26 * o, 1, 0, () => { P([[-64, 14], [66, 12], [54, 40], [-48, 44]], X.black); P([[-58, 18], [60, 16], [50, 36], [-45, 40]], X.bone); for (let i = 0; i < 7; i++) P([[-50 + i * 15, 18], [-38 + i * 15, 18], [-45 + i * 15, -4 - 4 * (i % 2)]], i % 2 ? X.bone : WHITE); }); }); }); },
  front: () => {
    const f = si(0, HIT), an = -2.5 + 2.95 * f, v = so(0, 0.08) * (1 - s(0.24, 0.5));
    swath((k) => at(-56, -6, -2.5 + 2.95 * k, 80), 46 * (1 - s(0.3, 0.56)), max(0, s(0.18, 0.52)), f, C[2], WHITE, C[1], 18); F(1 - s(0.56, 0.78), () => W(...at(-56, -6, an, 96), 1.2, an, () => jaw(v * 1.3, 86)));
    contact(HIT, 14, 8, 22); const k = so(HIT, HIT + 0.16); if (k > 0.01) F(1 - s(0.44, 0.7), () => { for (let i = 0; i < 6; i++) { const a0 = 0.5 + (i - 2.5) * 0.3; for (const d of [0, PI]) P([at(4, 0, a0 + d - 0.12, 16), at(4, 0, a0 + d, (d ? 62 : 58) * k), at(4, 0, a0 + d + 0.12, 16)], i % 2 ? C[2] : C[3]); } });
    chips(HIT, 20, -0.4, 5, 90, 0); thrown(HIT, 8, -PI / 2, 3, 72, (x, y, i, q) => W(x, y, 1, q * 6 + i, () => { P([[-5, -7], [5, -7], [0, 10]], X.black); P([[-3, -5], [3, -5], [0, 6]], WHITE); }), { fall: 80, y: -6 }); scar(HIT + 0.02, -44, 54, 6);
  },
}, 6072);

const star4 = move("zenin_blade star 4", {
  is: "Đạp lên không khí leo tới đỉnh trời, rồi một đường kiếm rơi thẳng xuống chẻ đôi vầng trăng và cả tầng mây", d: 1.2,
  tell: () => { // five panes of pressed air, each one lit as it is stepped on
    for (let i = 0; i < 5; i++) { const t = i * 0.13, g = so(t, t + 0.12), x = -84 + i * 20, y = 18 - i * 19; F(g * up(0, 0.02, 0.84, 1), () => { P([[x - 18 * g, y], [x - 8, y - 9], [x + 22 * g, y - 9], [x + 12, y]], C[1]); P([[x - 13 * g, y - 2], [x - 6, y - 7], [x + 17 * g, y - 7], [x + 9, y - 2]], u < t + 0.2 ? WHITE : C[3]); const k = s(t, t + 0.3); if (k > 0 && k < 1) E(x + 2, y - 5, 28 * k, 9 * k, C[2], 1 - k); }); }
  },
  back: () => { hush(up(0, 0.06, 0.5, 0.86)); const g = so(0, 0.1), k = so(HIT, 0.5); if (g > 0.01) F(1 - s(0.74, 0.94), () => { for (const d of [-1, 1]) W(d * 14 * k, d * 9 * k, 1, 0, () => { const V = Array.from({ length: 13 }, (_, i) => at(4, -22, -PI / 2 + 0.24 + (d * i * PI) / 12, 58 * g)); P(V.map(([x, y]) => [x + d * 2, y]), C[1]); P(V.map(([x, y]) => [4 + (x - 4) * 0.93, -22 + (y + 22) * 0.93]), C[3]); D(4 + d * 26, -28 + d * 12, 7 * g, X.steel); D(4 + d * 32, -8, 4 * g, X.steel); }); for (const d of [-1, 1]) { cloud(d * (44 + 26 * k), 2, 15); cloud(d * (30 + 38 * k), -46, 12); } }); roll(HIT, 0, 10, 92, C[1], C[3]); },
  front: () => {
    const f = si(0.02, HIT), z = s(0.5, 0.74); swath((k) => [-34 + 40 * k, -74 + 104 * k], 38 * (1 - s(0.28, 0.6)), max(0, s(0.2, 0.58)), f, C[2], WHITE, C[1], 16);
    F(1 - z, () => W(-34 + 42 * f, -78 + 104 * f, 1.25, 1.2, () => katana(84, 6))); contact(HIT, 6, 14, 21);
    const k = so(HIT + 0.04, 0.42); if (k > 0.01) F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 7; i++) { const y = -60 + i * 14, x = -27 + (i + 1) * 5.6, l = (22 + 26 * sin((i + 1) * 0.42)) * k; P([[x, y - 4], [x + l, y - 10], [x + 3, y + 5]], C[3]); P([[x, y - 4], [x - l, y + 8], [x + 3, y + 5]], C[2]); } }); if (u > HIT && u < 0.62) F(1 - s(0.36, 0.62), () => B(-32, -74, 10, 28, 4, WHITE));
    F(so(HIT, HIT + 0.08) * (1 - s(0.82, 0.96)), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) P([[4 + d * (6 + i * 17), 28], [4 + d * (18 + i * 20), 28 - (34 - i * 9)], [4 + d * (28 + i * 17), 28]], i % 2 ? X.iron : C[1]); });
    chips(HIT, 18, -PI / 2, 3.2, 92, 8); thrown(0.24, 10, -PI / 2, 5.6, 64, (x, y, i, q) => { P([[x - 8, y], [x - 3, y - 5], [x + 9, y - 5], [x + 5, y]], i % 2 ? C[3] : C[2]); }, { fall: 60, y: -26 });
  },
}, 6073);

const finish = move("zenin_blade finish", {
  is: "Lá bùa giấy khổng lồ bị giáo rạch chéo hai nhát, rách làm bốn mảnh; không cần chú lực", back: () => { const g = so(0, 0.16), k = so(0.28, 0.6); if (g > 0.01) F(1 - s(0.66, 0.9), () => { for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) W(dx * 24 * k, dy * 12 * k + 14 * k * k, 1, dx * dy * 0.3 * k, () => { P([[dx * 1, -18], [dx * 47 * g, -18], [dx * 47 * g, -18 + dy * 53 * g], [dx * 1, -18 + dy * 53 * g]], X.black); P([[dx * 2, -18 + dy * 2], [dx * 43 * g, -18 + dy * 2], [dx * 43 * g, -18 + dy * 49 * g], [dx * 2, -18 + dy * 49 * g]], X.bone); for (let i = 0; i < 3; i++) B(dx * (10 + i * 12), -18 + dy * (9 + 5 * i), dx * (24 + i * 7), -18 + dy * (22 + 11 * (i % 2)), 4.4, i % 2 ? X.black : X.wine); }); }); },
  front: () => { for (const [d, t] of [[1, 0.06], [-1, 0.18]]) { const f = so(t, t + 0.12); swath((k) => [d * (-70 + 140 * k), -66 + 90 * k + 14 * sin(k * PI)], 28 * (1 - s(t + 0.22, t + 0.44)), max(0, s(t + 0.14, t + 0.42)), f, C[2], WHITE, C[1], 14); if (u > t) F(1 - s(d > 0 ? 0.16 : 0.5, d > 0 ? 0.22 : 0.72), () => W(d * (-70 + 104 * f), -66 + 80 * f, 1.15, d > 0 ? 0.7 : PI - 0.7, () => naginata(110), 1, false)); } contact(0.18, 0, -16, 13); contact(0.3, 0, -14, 20); chips(0.3, 18, -PI / 2, 5.6, 84, -12); scar(0.3, -50, 52, 6); },
}, 6074);

const finish2 = move("zenin_blade finish 2", {
  is: "Xương sống rồng uốn quanh sau lưng, đốt cuối cùng là lưỡi đao bổ xuống", back: () => { const f = so(0, 0.26), z = 1 - s(0.68, 0.92); if (f > 0.01) F(z, () => { const V = (k) => [66 * sin(k * 5.2 + 0.4) * (1 - 0.2 * k), 30 - 104 * k]; for (let i = 0; i < 15; i++) { const k = i / 14; if (k > f) break; const [x, y] = V(k), [x1, y1] = V(k + 0.05), an = Math.atan2(y1 - y, x1 - x); W(x, y, 1.1 - 0.3 * k, an, () => { for (const d of [-1, 1]) { P([[-5, 0], [-11, d * 26], [5, d * 8]], X.black); P([[-3, 0], [-9, d * 21], [3, d * 6]], X.bone); } P([[-10, -9], [9, -7], [9, 7], [-10, 9]], X.black); P([[-7, -6], [6, -5], [6, 5], [-7, 6]], i % 2 ? X.bone : C[3]); D(0, 0, 2.6, C[1]); }); } }); },
  front: () => { const f = si(0.1, 0.3), an = -2.1 + 2.5 * f; swath((k) => at(-58, 0, -2.1 + 2.5 * k, 80), 42 * (1 - s(0.38, 0.62)), max(0, s(0.28, 0.6)), f, C[2], WHITE, C[1], 16); F(1 - s(0.6, 0.82), () => W(...at(-58, 0, an, 94), 1.15, an, () => jaw(so(0, 0.1) * (1 - s(0.4, 0.6)), 88))); contact(0.3, 12, 6, 21); const k = so(0.3, 0.42); if (k > 0.01) F(1 - s(0.68, 0.86), () => { for (let i = 0; i < 6; i++) { const x = -42 + i * 17; P([[x - 8, 28], [x + 3, 28 - (30 + 12 * (i % 2)) * k], [x + 9, 28]], X.black); P([[x - 5, 28], [x + 2.4, 30 - (28 + 12 * (i % 2)) * k], [x + 5, 28]], i % 2 ? X.bone : WHITE); } }); chips(0.3, 18, 0, 5, 84, 0); },
}, 6075);

const finish3 = move("zenin_blade finish 3", {
  is: "Hai bóng người giống hệt nhau vung kiếm từ hai phía; một bóng tan thành tro, nhát chém của cả hai vẫn ở lại", back: () => { const g = so(0, 0.14), f = si(0.12, 0.27), l = s(0.4, 0.7); for (const d of [-1, 1]) F(1 - (d > 0 ? l : s(0.66, 0.9)), () => W(d * (66 - 26 * f), 28, 1.1 * g, 0, () => { const q = (V, c) => P(V.map(([x, y]) => [d * x, y]), c), c = d < 0 ? C[1] : C[2]; q([[-10, 0], [-4, -34], [12, -36], [22, 0], [12, 0], [6, -16], [0, 0]], c); q([[-8, -32], [-10, -64], [10, -68], [16, -34]], c); D(d * -1, -77, 11, c); q([[4, -86], [24, -80], [30, -62], [14, -72]], c); B(d * -8, -58, d * (-36 + 8 * f), -62 + 34 * f, 7, c); q([[-9, -76], [-2, -79], [-2, -75]], WHITE); })); if (l > 0) for (let i = 0; i < 16; i++) D(40 + 40 * (h(i) - 0.5) + 20 * l, 20 - 90 * h(i + 7) - 30 * l, 5 * (1 - l), i % 2 ? C[2] : C[1]); },
  front: () => { for (const d of [-1, 1]) { const t = d < 0 ? 0.12 : 0.17, f = si(t, t + 0.12); swath((k) => [d * (66 - 126 * k), -64 + 92 * k + 12 * sin(k * PI)], 27 * (1 - s(0.42, d < 0 ? 0.76 : 0.6)), max(0, s(0.36, d < 0 ? 0.76 : 0.58)), f, d < 0 ? X.steel : C[2], WHITE, d < 0 ? X.black : C[1], 14); if (u > t) F(1 - s(d < 0 ? 0.5 : 0.36, d < 0 ? 0.72 : 0.5), () => W(d * (66 - 94 * f), -64 + 80 * f, 1.1, d < 0 ? 0.64 : PI - 0.64, () => katana(76, 5))); } contact(0.29, 0, -14, 21); chips(0.29, 20, -PI / 2, 5.6, 84, -12); },
}, 6076);

const finish4 = move("zenin_blade finish 4", {
  is: "Cổng gỗ của cả gia tộc dựng lên sau lưng; một nhát ngang, một nhát dọc, và cổng đổ làm bốn", back: () => { const g = so(0, 0.18), c = si(0.34, 0.66); if (g > 0.01) F(1 - s(0.72, 0.94), () => { D(0, -22, 62 * g, C[1]); D(0, -22, 56 * g, X.red); gate(g, c); }); roll(0.32, 0, 12, 94, X.iron, X.steel); },
  front: () => { const f = so(0.1, 0.2), g = si(0.2, 0.3); swath((k) => [-84 + 150 * k, 2 - 22 * k - 12 * sin(k * PI)], 24 * (1 - s(0.34, 0.6)), max(0, s(0.26, 0.58)), f, C[2], WHITE, C[1], 16); swath((k) => [14 - 18 * k + 10 * sin(k * PI), -74 + 102 * k], 34 * (1 - s(0.42, 0.68)), max(0, s(0.34, 0.66)), g, X.steel, WHITE, X.black, 14); if (g > 0) F(1 - s(0.54, 0.76), () => W(14 - 16 * g, -78 + 104 * g, 1.2, PI / 2 + 0.16, () => katana(80, 6))); contact(0.2, 0, -10, 12); contact(0.3, 0, 6, 21); planks(0.3, 14, 88, -10); chips(0.3, 14, -PI / 2, 5, 84, -4); scar(0.3, -56, 56, 6); },
}, 6077);

export const zeninBladeStrike = strike;
export const zeninBladeStar1 = star1;
export const zeninBladeStar2 = star2;
export const zeninBladeStar4 = star4;
export const zeninBladeFinish = finish;
export const zeninBladeFinish2 = finish2;
export const zeninBladeFinish3 = finish3;
export const zeninBladeFinish4 = finish4;
