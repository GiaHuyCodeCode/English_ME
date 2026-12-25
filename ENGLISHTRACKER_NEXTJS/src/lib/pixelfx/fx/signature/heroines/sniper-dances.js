// Sinon (phantom_sniper): a picture for every technique, four finishers and the solstice ray.
// She is a rifle first and an archer later, so what stands on the left is always a weapon and what flies is always one thing.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, petal, star, W, F, dances, move, sin, cos, PI, abs, min, max, TAU, WHITE, clamp } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, scar, curve, swath } from "../heroes/_blow.js";

const IN = 0.28, SUN = X.gold;
/** The Hecate: muzzle at the origin, stock back along -x. */
const hecate = () => { P([[0, -5], [-12, -5], [-12, -3.4], [-52, -4], [-52, 4], [-12, 3.4], [-12, 5], [0, 5]], X.black); B(-13, 0, -50, 0, 5, X.iron); B(-13, -1, -50, -1, 2, X.steel); B(-2, 0, -10, 0, 7, X.steel); L(-4, -5, -4, 5, X.black); L(-8, -5, -8, 5, X.black); P([[-50, -8], [-88, -9], [-92, -6], [-112, -4], [-112, 12], [-104, 12], [-90, 4], [-84, 4], [-88, 16], [-79, 16], [-74, 5], [-50, 6]], X.black); P([[-52, -5], [-87, -6], [-91, -3], [-109, -1], [-109, 9], [-105, 9], [-90, 1], [-52, 3]], C[2]); P([[-60, 6], [-58, 17], [-70, 17], [-70, 6]], X.iron); B(-56, -15, -82, -15, 8, X.black); B(-57, -15, -81, -15, 4.8, X.iron); D(-55, -15, 3, C[3]); B(-64, -11, -64, -7, 3, X.black); B(-76, -11, -76, -7, 3, X.black); };
const pistol = () => { P([[2, -9], [-36, -9], [-38, 0], [-31, 3], [-37, 23], [-23, 26], [-19, 5], [2, 3]], C[0]); P([[0, -7], [-34, -7], [-35, -1], [0, -1]], X.steel); P([[0, -1], [-35, -1], [-30, 3], [-20, 3], [0, 1]], X.iron); P([[-29, 3], [-34, 21], [-25, 23], [-21, 4]], C[2]); L(-2, -6, -33, -6, WHITE); for (let i = 0; i < 3; i++) L(-31 + i * 3, -6, -31 + i * 3, -2, X.black); O(-14, 6, 6, 2.4, X.iron); };
/** A round: nose at the origin, flying along +x. r is its half width. */
const round = (r) => { P([[2, 0], [-r * 1.6, -r - 1.6], [-r * 4.4, -r - 1.6], [-r * 4.4, r + 1.6], [-r * 1.6, r + 1.6]], C[0]); P([[0, 0], [-r * 1.7, -r], [-r * 2.6, -r], [-r * 2.6, r], [-r * 1.7, r]], X.orange); P([[-r * 2.6, -r], [-r * 4.2, -r], [-r * 4.2, r], [-r * 2.6, r]], SUN); P([[0, 0], [-r * 1.7, -r], [-r * 4.2, -r], [-r * 4.2, -r * 0.3], [-r * 1.7, -r * 0.3]], C[3]); };
/** Air torn by a shot from x0 to x1. */
const tear = (x0, x1, y, w, q) => { if (x1 - x0 < 3 || q >= 1) return; F(1 - q, () => { P([[x0, y - 1], [x1 - 10, y - w - 3], [x1 + 3, y], [x1 - 10, y + w + 3], [x0, y + 1]], C[1]); P([[x0, y - 1], [x1 - 10, y - w], [x1, y], [x1 - 10, y + w], [x0, y + 1]], C[2]); P([[x0 + 10, y], [x1 - 9, y - w * 0.45], [x1 - 2, y], [x1 - 9, y + w * 0.45]], WHITE); }); };
/** Muzzle blast: four flat tongues. */
const blast = (x, y, k, an = 0) => { if (k > 0.04) W(x, y, k, an, () => { P([[0, -4], [16, -24], [15, -9], [46, -6], [30, 0], [46, 6], [15, 9], [16, 24], [0, 4]], X.orange); P([[0, -3], [11, -14], [11, -5], [32, 0], [11, 5], [11, 14], [0, 3]], C[3]); P([[0, -2], [20, 0], [0, 2]], WHITE); }); };
const casing = (t0, n = 5, x = -60, y = -12) => thrown(t0, n, -2, 1, 44, (X0, Y, i, q) => W(X0, Y, 1, q * 14 + i, () => { B(-5, 0, 5, 0, 5.4, X.black); B(-4, 0, 4, 0, 3, SUN); }), { x, y, fall: 96, life: 0.7 });
/** What leaves the far side of the target: back layer only. */
const exit = (t0, y = -4, len = 84) => { const g = so(t0, t0 + 0.14); if (g > 0.01) F(1 - s(0.54, 0.84), () => { for (let i = 0; i < 7; i++) { const an = (i - 3) * 0.2, l = len * (1 - abs(i - 3) * 0.13) * g; P([at(6, y, an - 0.5, 9), at(6, y, an, l), at(6, y, an + 0.5, 9)], i % 2 ? C[2] : C[3]); } }); };
/** Sharp splinters. */
const bits = (t0, n = 12, dir = 0, spread = 3, v = 66, y = -4) => thrown(t0, n, dir, spread, v, (x, Y, i, q) => P([at(x, Y, i + q * 8, 8), at(x, Y, i + q * 8 + 2.3, 4.4), at(x, Y, i + q * 8 + 4, 4.4)], i % 3 ? C[2] : C[3]), { fall: 46, y });
/** The view through a scope. */
const scope = (x, y, r, c = C[1], k = 1) => { D(x, y, r + 5, X.black); D(x, y, r, c); for (const q of [0.98, 0.52]) O(x, y, r * q, 1.8, C[3]); for (let i = 0; i < 4; i++) { const an = (i * PI) / 2; B(...at(x, y, an, r * 0.2 * k), ...at(x, y, an, r), 2.4, C[3]); for (let j = 1; j < 4; j++) { const q = at(x, y, an, r * (0.3 + 0.16 * j)); L(...at(...q, an + PI / 2, 4), ...at(...q, an - PI / 2, 4), C[3]); } } };
/** Her bow, belly to the right, string drawn back by d. */
const bow = (r, d, c = X.green, hi = X.leaf) => { const f = (k) => at(-r * 0.55, 0, -1.25 + 2.5 * k, r), V = curve(f, 12); for (const [w, q] of [[9, C[0]], [5.6, c], [1.8, hi]]) for (let i = 0; i < 12; i++) B(...V[i], ...V[i + 1], w * (0.5 + 0.5 * sin((PI * (i + 0.5)) / 12)), q); for (const i of [0, 12]) D(...V[i], 4, C[0]); L(...V[0], -d, 0, WHITE); L(...V[12], -d, 0, WHITE); B(r * 0.45, -8, r * 0.45, 8, 8, X.brown); };
const arrow = (len = 64, c = X.leaf) => { B(0, 0, -len, 0, 5, C[0]); B(0, 0, -len, 0, 2.4, X.bone); P([[14, 0], [-6, -10], [-1, 0], [-6, 10]], C[0]); P([[11, 0], [-3, -7], [1, 0], [-3, 7]], X.steel); for (let i = 0; i < 3; i++) for (const d of [-1, 1]) P([[-len + 4 + i * 7, 0], [-len - 6 + i * 7, d * 10], [-len + 1 + i * 7, d * 10], [-len + 11 + i * 7, 0]], i % 2 ? WHITE : c); };
/** A cat's head in one flat colour with lit eyes. */
const cat = (r, c, eye, o = 1) => { P([[-r * 0.95, 0], [-r * 1.04, -r * 1.5], [-r * 0.36, -r * 0.8], [r * 0.36, -r * 0.8], [r * 1.04, -r * 1.5], [r * 0.95, 0], [r * 0.6, r * 0.66], [0, r * 0.9], [-r * 0.6, r * 0.66]], c); for (const d of [-1, 1]) { P([[d * r * 0.86, -r * 1.12], [d * r * 0.8, -r * 0.66], [d * r * 0.5, -r * 0.8]], X.pink); P([[d * r * 0.16, r * 0.06], [d * r * 0.4, -r * 0.3 * o], [d * r * 0.72, -r * 0.16], [d * r * 0.46, r * 0.16 * o]], eye); B(d * r * 0.44, -r * 0.18 * o, d * r * 0.44, r * 0.08 * o, 3, C[0]); } };
/** City roofs by night along the floor. */
const skyline = (g) => { [[-74, 16, 54], [-46, 14, 82], [-22, 12, 64], [6, 15, 98], [32, 13, 70], [58, 16, 88]].forEach(([x, w, H], i) => { const t = 28 - H * g; P([[x - w, 28], [x - w, t], [x + w, t], [x + w, 28]], i % 2 ? C[1] : C[0]); B(x - w, t, x + w, t, 2.6, C[2]); for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) if (h(i * 20 + r * 3 + c) > 0.45 && t + 8 + r * 12 < 24) P([[x - w + 5 + c * 9, t + 7 + r * 12], [x - w + 9 + c * 9, t + 7 + r * 12], [x - w + 9 + c * 9, t + 12 + r * 12], [x - w + 5 + c * 9, t + 12 + r * 12]], C[3]); }); };

const pictures = {
  // Two Kilometres: the shot arrives before the sound of it.
  far: {
    back: () => { exit(IN); const k = s(0.36, 0.7); if (k > 0 && k < 1) for (let i = 0; i < 3; i++) E(20 + i * 22 * k, -4, 9 * k + 3, (24 + 12 * i) * k, i % 2 ? C[2] : C[3], 1 - k); },
    front: () => { const j = up(0.16, 0.2, 0.26, 0.5), f = si(0.17, IN); F(1 - s(0.6, 0.8), () => W(-36 - 12 * j, -4 - 2 * j, 0.68, -0.08 * j, hecate)); blast(-34, -4, 0.9 * up(0.15, 0.18, 0.24, 0.34)); tear(-50 + 40 * s(0.3, 0.5), -50 + 62 * f, -4, 10, s(0.34, 0.56)); if (f > 0 && f < 1) W(-50 + 60 * f, -4, 1, 0, () => round(6)); contact(IN, 6, -4, 16); casing(0.2, 3); bits(IN, 12, 0, 3.4, 68); },
  },
  // Prone Position: flat on the floor, and the whole target fits in the glass.
  prone: {
    back: () => { const g = so(0, 0.2), z = 1 - s(0.66, 0.9), c = so(0.16, IN); if (g > 0.01) F(z, () => { scope(0, -14, (66 - 8 * c) * g, C[1], 1 - 0.6 * c); }); },
    front: () => { const j = up(IN - 0.04, IN, 0.32, 0.5); F(1 - s(0.6, 0.82), () => { W(-28 - 9 * j, 8 - 2 * j, 0.72, -0.24, () => { hecate(); for (const d of [-1, 1]) { B(-46, 4, -46 + d * 9, 24, 4, X.black); B(-46, 4, -46 + d * 9, 24, 1.8, X.steel); } }); P([[-104, 28], [-98, 14], [-76, 11], [-58, 18], [-50, 28]], X.black); P([[-101, 28], [-96, 17], [-76, 14], [-60, 20], [-54, 28]], X.green); for (let i = 0; i < 6; i++) D(-94 + i * 7, 20 + 4 * (i % 2), 3, i % 2 ? X.leaf : C[1]); }); blast(-26, 7, 0.8 * j, -0.24); const f = si(IN - 0.05, IN); if (f > 0) swath((k) => [-26 + 34 * k, 7 - 18 * k], 9 * (1 - s(0.34, 0.5)), 0, f, C[2], WHITE, C[1], 8); contact(IN, 4, -8, 16); for (let i = 0; i < 4; i++) { const k = so(IN, 0.4); if (k > 0.01) F(1 - s(0.52, 0.7), () => B(...at(0, -10, (i * PI) / 2, 12 + 30 * (1 - k)), ...at(0, -10, (i * PI) / 2, 34 + 30 * (1 - k)), 5, X.red)); } casing(IN, 3, -66, 0); bits(IN, 12, -0.6, 3.6, 70, -8); },
  },
  // Sidearm: five rounds, close enough to count them.
  sidearm: {
    back: () => { const g = so(0.3, 0.44); if (g > 0.01) F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 8; i++) { const an = -1.4 + i * 0.4; P([at(0, -6, an - 0.2, 16), at(0, -6, an, (76 + 12 * (i % 2)) * g), at(0, -6, an + 0.2, 16)], i % 2 ? C[2] : C[1]); } }); },
    front: () => { let j = 0; for (let i = 0; i < 5; i++) { const t = 0.04 + i * 0.062, y = [-24, 2, -12, 12, -4][i], x = [-10, 8, 2, -6, 4][i], f = s(t, t + 0.05); j = max(j, up(t, t + 0.015, t + 0.02, t + 0.055)); if (f > 0 && f < 1) W(-38 + (38 + x) * f, -10 + (y + 10) * f, 1, Math.atan2(y + 10, 38 + x), () => { B(-26, 0, 0, 0, 6, C[2]); round(4); }); const g = so(t + 0.05, t + 0.1); if (g > 0.01) F(g * (1 - s(0.58, 0.8)), () => { star(x, y, 17 * g, i, C[1], 7, 0.55); star(x, y, 13 * g, i, C[3], 7, 0.5); D(x, y, 5, X.black); }); contact(t + 0.05, x, y, 9); } F(1 - s(0.56, 0.76), () => W(-42 - 8 * j, -10 - 3 * j, 1.25, -0.2 * j, pistol)); blast(-40, -14, 0.7 * j); casing(0.06, 5, -56, -18); bits(0.34, 12, 0, 3.6, 62); },
  },
  // Claymore Goodbye: the side that says FRONT TOWARD ENEMY.
  claymore: {
    back: () => { const g = so(0.2, 0.36); if (g > 0.01) F(1 - s(0.6, 0.86), () => { for (const [k, c] of [[1, C[0]], [0.86, X.orange], [0.62, SUN], [0.36, WHITE]]) star(4, 4, 88 * k * g, 0.3 + k, c, 9, 0.62); }); roll(0.24, 0, 10, 88, X.iron, X.steel); },
    front: () => { const g = so(0, 0.1), b = 0.5 + 0.5 * sin(u * 70); if (u < 0.24) W(-30, 20, g, -0.5, () => { P([[-20, -13], [0, -18], [20, -13], [20, 9], [0, 5], [-20, 9]], X.black); P([[-17, -10], [0, -15], [17, -10], [17, 5], [0, 1], [-17, 5]], X.green); B(-10, -6, 10, -6, 2.4, X.leaf); D(0, -22, 4, b > 0.5 ? X.red : X.wine); B(-13, 7, -17, 18, 3, X.black); B(13, 7, 17, 18, 3, X.black); }); contact(0.2, -20, 14, 16); const f = so(0.21, 0.4), q = s(0.36, 0.6); if (f > 0) F(1 - q, () => { for (let i = 0; i < 9; i++) { const an = -0.2 - i * 0.19, d0 = 86 * f * q, d1 = 86 * f * (0.8 + 0.2 * h(i)); B(...at(-26, 16, an, d0), ...at(-26, 16, an, d1), 8, C[1]); B(...at(-26, 16, an, d0), ...at(-26, 16, an, d1), 4.6, i % 2 ? X.orange : C[3]); D(...at(-26, 16, an, d1), 4, WHITE); } }); contact(IN, 2, -10, 14); thrown(0.22, 18, -1, 1.8, 92, (x, y, i) => { D(x, y, 4, X.black); D(x, y, 2.6, X.steel); }, { x: -20, y: 12, fall: 60 }); },
  },
  // Barrel Swing: fourteen kilos of rifle, held by the wrong end.
  swing: {
    back: () => { const g = so(IN, 0.42); if (g > 0.01) F(1 - s(0.6, 0.86), () => { star(6, -8, 78 * g, 0.2, C[1], 8, 0.62); star(6, -8, 66 * g, 0.2, C[2], 8, 0.6); star(6, -8, 40 * g, 0.5, C[3], 8, 0.6); }); },
    front: () => { const f = si(0, IN), r = -1.9 + 2 * f; swath((k) => at(-62, 8, -1.9 + 2 * k - 0.05, 72), 24 * (1 - s(0.34, 0.56)), max(0, s(0.18, 0.5)), f, C[2], WHITE, C[1], 14); F(1 - s(0.54, 0.76), () => W(-62, 8, 1, r, () => W(-22, 0, 1, 0, hecate, 1, true))); contact(IN, 6, -2, 17); const k = so(IN, 0.5); if (k > 0.01) F(1 - s(0.44, 0.64), () => { for (let i = 0; i < 5; i++) { const q = at(4, -6, -1.6 + i * 0.6, 26 + 34 * k); star(...q, 9, i, C[3], 5, 0.45); star(...q, 6, i, SUN, 5, 0.45); } }); bits(IN, 12, 0.2, 3.4, 72); },
  },
  // Rooftop Exit: she steps off the edge and the last round goes down first.
  roof: {
    back: () => { F(1 - s(0.7, 0.92), () => { skyline(so(0, 0.18)); }); },
    front: () => { const f = si(0, IN); F(1 - s(0.5, 0.66), () => { P([[-9, -72], [9, -72], [16, -46 + 60 * f], [0, 24 * f - 26 * (1 - f)], [-16, -46 + 60 * f]], C[1]); P([[-5, -72], [5, -72], [10, -46 + 58 * f], [0, 18 * f - 30 * (1 - f)], [-10, -46 + 58 * f]], C[2]); W(0, -88 + 108 * f, 1, PI / 2, () => round(12)); }); swath((k) => [-30 + 26 * k + 9 * sin(k * 7 + u * 14), -70 + 80 * f * k], 11 * (1 - s(0.5, 0.7)), 0, 1, WHITE, C[3], C[1], 10); contact(IN, 0, 14, 17); const g = so(IN, 0.42); if (g > 0.01) F(1 - s(0.66, 0.86), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) P([[d * (6 + i * 16), 28], [d * (20 + i * 20), 28 - (38 - i * 9) * g], [d * (30 + i * 17), 28]], i % 2 ? C[1] : X.iron); }); bits(IN, 14, -PI / 2, 3, 76, 14); },
  },
  // Cat-Eared Archer: same eyes, different weapon.
  archer: {
    back: () => { const g = so(0, 0.2), o = u < 0.12 ? 0.2 : 1; if (g > 0.01) F(1 - s(0.66, 0.9), () => W(4, -14, g, 0, () => { cat(46, C[1], C[3], o); })); },
    front: () => { const d = 26 * so(0, 0.16) * (1 - s(0.17, 0.19)), f = si(0.17, IN); F(1 - s(0.58, 0.8), () => W(-62, 14, 1, -0.3, () => { bow(52, d); if (f === 0) W(38 - d, 0, 0.9, 0, () => arrow(60)); })); for (let i = -1; i < 2; i++) if (f > 0) F(1 - s(0.58, 0.8), () => { const an = -0.3 + i * 0.2, q = at(-62, 14, an, 40 + 40 * f); W(...q, 0.9, an, () => { if (f < 1) B(-70, 0, 0, 0, 13, C[2], 0.8); arrow(52); }); }); contact(IN, 10, -8, 15); bits(IN, 12, -0.4, 3.2, 68, -8); },
  },
  // Wind through Leaves: a ring of leaves with three arrows hidden in it.
  leaves: {
    back: () => leafRing(-1),
    front: () => { leafRing(1); for (let i = 0; i < 3; i++) { const an = -0.5 + (i * TAU) / 3, f = si(0.16 + i * 0.03, IN + i * 0.03); if (f > 0) F(1 - s(0.56, 0.78), () => W(...at(0, -6, an, 88 * (1 - f) + 4), 0.86, an + PI, () => arrow(54))); contact(IN + i * 0.03, ...at(0, -6, an, 6), 10); } thrown(0.32, 16, -PI / 2, 5.6, 72, (x, y, i, g) => petal(x, y, g * 9 + i, 13, 4.4, i % 3 ? X.leaf : X.green, C[3]), { fall: 40, y: -6 }); },
  },
  // Sunlit Scope: put noon through a lens and it burns.
  lens: {
    back: () => { const g = so(IN - 0.04, 0.4); if (g > 0.01) F(1 - s(0.62, 0.88), () => { for (let i = 0; i < 9; i++) { const an = (i * TAU) / 9 + 0.2; P([at(0, 4, an - 0.24, 24), at(0, 4, an, 82 * g), at(0, 4, an + 0.24, 24)], i % 2 ? X.orange : SUN); } D(0, 4, 40 * g, C[3]); }); },
    front: () => { const g = so(0, 0.14), f = so(0.12, 0.24), z = 1 - s(0.56, 0.78); if (g > 0.01) F(z, () => { P([[-64, -58], [-34, -40], [0 + 7, 6 * f - 34 * (1 - f)], [-7, 10 * f - 34 * (1 - f)]], SUN, f); P([[-58, -52], [-40, -43], [3, 6 * f - 34 * (1 - f)], [-3, 8 * f - 34 * (1 - f)]], WHITE, f); W(-48, -46, g, 0.86, () => { E(0, 0, 12, 33, X.black); E(0, 0, 9, 29, C[2]); E(1, 0, 6, 24, C[3]); L(1, -22, 1, 22, C[1]); L(-5, 0, 7, 0, C[1]); P([[-7, -33], [7, -33], [5, -42], [-5, -42]], X.black); }); D(-88, -62, 22 * g, X.orange); D(-88, -62, 18 * g, SUN); }); for (let i = 0; i < 3; i++) contact(0.24 + i * 0.07, 0, 4, 17 - 3 * i); F(s(0.24, 0.3) * (1 - s(0.6, 0.8)), () => { D(0, 4, 19 + 2 * sin(u * 60), X.orange); D(0, 4, 13, SUN); D(0, 4, 7, WHITE); }); bits(0.26, 14, -PI / 2, 4.4, 70, 4); },
  },
  // Goddess Hover: she does not come down again.
  hover: {
    back: () => { const b = so(0.02, 0.26); if (b > 0.01) F(1 - s(0.66, 0.9), () => { for (const d of [-1, 1]) for (let i = 0; i < 7; i++) { const an = 0.5 - 1.75 * b + i * 0.28; petal(d * 7, -4, d > 0 ? an : PI - an, 96 - i * 9, 11, C[1]); petal(d * 7, -4, d > 0 ? an : PI - an, 89 - i * 9, 7.6, i % 2 ? C[3] : WHITE, C[2]); } O(0, -52, 17 * b, 4, SUN); }); },
    front: () => { const f = si(0.08, IN); F(1 - s(0.56, 0.78), () => { B(0, 28, 0, 28 - 92 * f, 23, C[1]); B(0, 28, 0, 28 - 92 * f, 16, C[2]); B(0, 28, 0, 28 - 92 * f, 6, WHITE); W(0, 24 - 86 * f, 1.3, -PI / 2, () => arrow(46, SUN)); }); contact(IN, 0, -14, 16); for (let i = 0; i < 3; i++) { const k = so(IN + i * 0.05, 0.58 + i * 0.06); if (k > 0) F(1 - k, () => { E(0, 24 - i * 26, 60 * k, 9 * k, C[3]); E(0, 24 - i * 26, 48 * k, 6 * k, C[1]); }); } thrown(0.24, 14, -PI / 2, 3.4, 74, (x, y, i, g) => petal(x, y, g * 6 + i, 14, 4, i % 2 ? WHITE : C[3], C[2]), { fall: 34, y: -8 }); },
  },
  // Ricochet of Stars: the bullet draws the star by itself.
  ricochet: {
    back: () => { const g = so(0.28, 0.44); if (g > 0.01) F(1 - s(0.6, 0.88), () => { star(0, -14, 82 * g, 0, C[1], 5, 0.5); star(0, -14, 70 * g, 0, C[2], 5, 0.5); }); },
    front: () => { const f = s(0, 0.32) * 5, q = s(0.44, 0.7) * 5, V = [0, 2, 4, 1, 3, 0].map((i) => at(0, -14, -PI / 2 + (i * TAU) / 5, 62)); for (const [w, c] of [[14, C[1]], [9, C[3]], [3.4, WHITE]]) for (let i = 0; i < 5; i++) { const a0 = clamp(q - i), a1 = clamp(f - i), [x0, y0] = V[i], [x1, y1] = V[i + 1]; if (a1 > a0) B(x0 + (x1 - x0) * a0, y0 + (y1 - y0) * a0, x0 + (x1 - x0) * a1, y0 + (y1 - y0) * a1, w, c); } for (let i = 0; i < 5; i++) F(s(0, 0.04) * (1 - s(0.62, 0.82)), () => W(...V[i], 1, Math.atan2(V[i][1] + 14, V[i][0]), () => { P([[-3, -16], [5, -13], [5, 13], [-3, 16]], X.black); P([[-1, -13], [3, -11], [3, 11], [-1, 13]], f > i ? SUN : X.steel); })); if (f < 5) { const i = f | 0, k = f - i, [x0, y0] = V[i], [x1, y1] = V[i + 1]; W(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k, 1, Math.atan2(y1 - y0, x1 - x0), () => round(5)); } contact(0.32, 0, -14, 17); bits(0.32, 14, -PI / 2, 5.6, 70, -14); },
  },
  // Fear, Faced: the black pistol, the hand that held it, and the shot that ended it.
  fear: {
    back: () => { const g = so(0, 0.18), k = so(IN, 0.5); if (g > 0.01) F(1 - s(0.56, 0.84), () => { for (const d of [-1, 1]) W(d * 12 * k, 6 * k, g, d * 0.34 * k, () => { const q = (V) => V.map(([x, y]) => [d * x, y]); P(q([[-1, -74], [26, -70], [48, -40], [56, 8], [44, 28], [-1, 28], [7, 6], [-3, -16], [7, -44]]), X.black); P(q([[8, -40], [30, -46], [36, -28], [16, -24]]), X.red); D(d * 24, -35, 4, WHITE); P(q([[4, 0], [28, -6], [22, 8], [4, 12]]), X.wine); for (let i = 0; i < 3; i++) L(d * (8 + i * 6), -2, d * (8 + i * 6), 9, X.black); }); }); },
    front: () => { const f = si(0.02, IN); F(1 - s(0.48, 0.7), () => { swath((k) => [-64 + 68 * k, -72 + 74 * k], 24 * (1 - s(0.34, 0.6)), max(0, s(0.3, 0.6)), f, C[2], WHITE, C[1], 12); if (f < 1) W(-64 + 68 * f, -72 + 74 * f, 1.1, 0.83, () => round(9)); }); contact(IN, 2, 0, 18); if (u > IN) for (let i = 0; i < 12; i++) { const k = s(IN, 0.66 + 0.2 * h(i)), an = (i * TAU) / 12; if (k < 1) F(1 - k * k, () => W(...at(0, -6 + 40 * k * k, an, 14 + 54 * so(IN, 0.7) * (0.6 + 0.4 * h(i + 3))), 1, an + k * 5, () => { P([[-11, -8], [13, -4], [4, 11]], i % 2 ? C[1] : X.black); P([[-7, -5], [8, -3], [3, 6]], i % 2 ? C[3] : X.red); })); } },
  },
};
/** The ring of leaves; side -1 passes behind the target. */
function leafRing(side) { const g = so(0, 0.16), z = 1 - s(0.58, 0.82), c = si(0.2, 0.34); if (g > 0.01) F(g * z, () => { for (let r = 0; r < 2; r++) { const R0 = 74 - 18 * r - 16 * c, y0 = 8 - 26 * r; swath((k) => { const an = (side > 0 ? 0 : PI) + k * PI; return [cos(an) * R0, y0 + sin(an) * R0 * 0.32]; }, 15 - 3 * r, 0, 1, r ? X.leaf : X.green, C[3], C[0], 12); } for (let i = 0; i < 16; i++) { const an = (i * TAU) / 16 + u * 13, y = sin(an); if (y > 0 !== side > 0) continue; const r = i % 2, R0 = 74 - 18 * r - 16 * c; petal(cos(an) * R0, 8 - 26 * r + y * R0 * 0.32 - 4, an + PI / 2 + 0.5 * sin(i), 17, 6, i % 3 ? X.leaf : C[3], X.green); } }); }

const strike = dances("phantom_sniper", "Mỗi đòn một cảnh bắn: súng Hecate, ống ngắm, súng lục, mìn, tầng thượng, cung tai mèo, vòng lá, thấu kính nắng, sao phản đạn", pictures, "hover", 6050);

const star3 = move("phantom_sniper star 3", {
  is: "Nữ thần mặt trời giương cây cung vàng cao hơn người; một mũi tên to như cột sáng xuyên thẳng, mặt trời mọc sau lưng con mồi", d: 1.15,
  tell: () => { // the sun is drawn back on the string
    const g = so(0, 0.3), d = 34 * so(0.24, 0.8); if (g > 0.01) F(up(0, 0.1, 0.88, 1), () => W(-70, -4, g, 0, () => { bow(64, d, X.orange, SUN); D(30 - d, 0, 5 + 12 * so(0.2, 0.8), X.orange); D(30 - d, 0, 3 + 9 * so(0.2, 0.8), SUN); D(30 - d, 0, 4, WHITE); }));
  },
  back: () => { hush(up(0, 0.08, 0.5, 0.86)); const g = so(HIT, HIT + 0.18), z = 1 - s(0.68, 0.92), r = 0.1 * u; if (g > 0.01) F(z, () => { for (let i = 0; i < 12; i++) { const an = (i * TAU) / 12 + r; P([at(8, -10, an - 0.2, 40 * g), at(8, -10, an, (96 - 14 * (i % 2)) * g), at(8, -10, an + 0.2, 40 * g)], i % 2 ? SUN : X.orange); } D(8, -10, 55 * g, X.orange); D(8, -10, 49 * g, SUN); D(8, -10, 34 * g, C[3]); const q = so(HIT, HIT + 0.1); B(10, -10, 10 + 74 * q, -10, 26 * (1 - s(0.34, 0.6)), WHITE); }); roll(HIT, 1, 8, 86, X.orange, SUN); },
  front: () => {
    const f = si(0.02, HIT), w = 27 * (1 - s(0.32, 0.56)) + 1, j = up(0.02, 0.05, 0.12, 0.5); F(1 - s(0.6, 0.8), () => W(-74 - 6 * j, -10, 1, 0, () => bow(64, 0, X.orange, SUN)));
    if (u < 0.58) { const x = -60 + 84 * f; for (const [k, c] of [[1.24, X.orange], [1, SUN], [0.66, C[3]], [0.3, WHITE]]) P([[-62, -10 - w * k * 0.7], [x - 26, -10 - w * k], [x - 30, -10 - w * k * 1.5], [x + 4 * k, -10], [x - 30, -10 + w * k * 1.5], [x - 26, -10 + w * k], [-62, -10 + w * k * 0.7]], c); for (let i = 0; i < 3; i++) { const q = -52 + 62 * (((u * 7 + i / 3) % 1)); L(q, -10 - w * 0.8, q + 9, -10, X.orange); L(q, -10 + w * 0.8, q + 9, -10, X.orange); } }
    contact(HIT, 4, -10, 20); const k = so(0.3, 0.5); if (k > 0.01) F(1 - s(0.8, 0.96), () => { if (k > 0) { D(0, -10, 20 * k, X.orange); D(0, -10, 15 * k, C[3]); D(0, -10, 9 * k, C[0]); } });
    thrown(HIT, 18, 0, 5, 80, (x, y, i, g) => petal(x, y, g * 6 + i, 14, 4.4, i % 3 ? SUN : C[3], X.orange), { fall: 38, y: -10, life: 0.76 }); scar(HIT + 0.05, -64, 44, 5);
  },
}, 6051);

const finish = move("phantom_sniper finish", {
  is: "Vòng ngắm co lại theo nhịp thở, một viên đạn, một lỗ xuyên thủng cả không khí sau lưng", back: () => { const g = so(0, 0.16), c = so(0.06, 0.24); if (u < 0.3) scope(0, -8, 78 * g - 34 * c, C[0], 0.4); const k = so(0.3, 0.42); if (k > 0.01) F(1 - s(0.7, 0.92), () => { D(6, -8, 62 * k, C[1]); D(6, -8, 54 * k, C[2]); D(6, -8, 40 * k, C[3]); D(6, -8, 30 * k, C[0]); for (let i = 0; i < 7; i++) { const an = (i - 3) * 0.3; P([at(6, -8, an - 0.1, 52 * k), at(6, -8, an, (92 - 5 * abs(i - 3)) * k), at(6, -8, an + 0.1, 52 * k)], i % 2 ? C[2] : C[3]); } }); },
  front: () => { const j = up(0.23, 0.26, 0.32, 0.54), f = si(0.25, 0.3); F(1 - s(0.68, 0.88), () => W(-32 - 14 * j, -8 - 3 * j, 0.74, -0.1 * j, hecate)); blast(-30, -8, 1.1 * up(0.23, 0.26, 0.32, 0.44)); tear(-46 + 44 * s(0.36, 0.56), -46 + 62 * f, -8, 16, s(0.42, 0.62)); if (u > 0.24 && f < 1) W(-46 + 60 * f, -8, 1, 0, () => round(8)); contact(0.3, 6, -8, 20); const k = so(0.31, 0.4); if (k > 0.01) F(k * (1 - s(0.66, 0.86)), () => { for (let i = 0; i < 8; i++) { const an = (i * TAU) / 8 + 0.2, q = at(2, -8, an, 13), m = at(2, -8, an + 0.14, 30 * k), e = at(2, -8, an - 0.08, 46 * k); B(...q, ...m, 5, C[0]); B(...m, ...e, 3.4, C[0]); B(...q, ...m, 2, C[3]); } D(2, -8, 15 * k, C[3]); D(2, -8, 11 * k, C[0]); }); casing(0.28, 4, -64, -16); bits(0.3, 16, 0, 4.4, 80, -8); },
}, 6052);

const finish2 = move("phantom_sniper finish 2", {
  is: "Mũi tên dài bằng thân cây bắn xuyên rừng xanh, mọi tán lá bị thổi rạp về một phía", back: () => { const g = so(0, 0.2), b = 0.34 * so(0.28, 0.44); if (g > 0.01) F(1 - s(0.7, 0.92), () => { for (let i = 0; i < 6; i++) { const x = -72 + i * 28; W(x, 28, 1, b * (0.7 + 0.3 * h(i)), () => { const H = (72 + 24 * (i % 2)) * g; B(0, 0, 0, -H, 8, X.brown); for (const [y, r] of [[-H * 0.62, 21], [-H * 0.86, 18], [-H * 1.08, 13]]) { P([[-r - 4, y + 9], [-r * 0.6, y - r * 0.8], [r * 0.4, y - r], [r + 4, y], [r * 0.7, y + 11]], X.green); P([[-r, y + 5], [-r * 0.5, y - r * 0.6], [r * 0.3, y - r * 0.8], [r * 0.2, y]], X.leaf); } }); } }); exit(0.29, -8, 88); },
  front: () => { const f = si(0.1, 0.28), d = 30 * so(0, 0.09); F(1 - s(0.2, 0.36), () => W(-80, -8, 1, 0, () => bow(58, d * (1 - s(0.1, 0.12))))); F(1 - s(0.62, 0.84), () => W(-118 + 140 * f + 5 * sin(u * 90) * up(0.28, 0.3, 0.32, 0.46), -8, 1.7, 0, () => { arrow(74); for (let i = 0; i < 4; i++) petal(-16 - i * 13, 0, (i % 2 ? 1 : -1) * 2.3, 14, 4, X.leaf, X.green); })); tear(-104, -90 + 96 * f, -8, 15, s(0.26, 0.44)); contact(0.28, 6, -8, 18); thrown(0.28, 20, -0.2, 3.6, 84, (x, y, i, g) => petal(x, y, g * 9 + i, 14, 5, i % 3 ? X.leaf : C[3], X.green), { fall: 40, y: -8 }); },
}, 6053);

const finish3 = move("phantom_sniper finish 3", {
  is: "Một đường sáng mảnh chạy ngang trong im lặng, rồi mở ra như con mắt mặt trời", back: () => { const o = so(0.28, 0.42), z = 1 - s(0.66, 0.92); F(z, () => { for (let i = 0; i < 11; i++) { const an = -PI + (i * PI) / 10; for (const d of [-1, 1]) P([at(0, -8, d * an - 0.09, 34 * o), at(0, -8, d * an, (92 - 14 * (i % 2)) * o), at(0, -8, d * an + 0.09, 34 * o)], i % 2 ? SUN : X.orange); } }); },
  front: () => { const f = so(0.04, 0.2), o = so(0.28, 0.4) * (1 - si(0.58, 0.78)), w = 84 * f; if (f <= 0) return; F(1 - s(0.78, 0.92), () => { const eye = (k, c) => P([...curve((q) => [-w + 2 * w * q - 14, -8 - sin(q * PI) * 40 * o * k - 1.6], 12), ...curve((q) => [w - 2 * w * q - 14, -8 + sin(q * PI) * 40 * o * k + 1.6], 12)].map(([x, y]) => [min(x, 72), y]), c); eye(1.12, C[1]); eye(1, SUN); eye(0.78, C[3]); if (o > 0.1) { D(0, -8, 27 * o, X.orange); D(0, -8, 21 * o, C[2]); E(0, -8, 5 * o, 18 * o, C[0]); D(-7, -16, 4 * o, WHITE); } L(-w - 14, -8, min(w, 72), -8, WHITE); }); contact(0.28, 0, -8, 20); bits(0.3, 18, 0, 6, 80, -8); },
}, 6054);

const finish4 = move("phantom_sniper finish 4", {
  is: "Viên đạn cuối cùng to bằng người xoay chậm trước mặt, rồi xuyên qua lớp kính trời đầy sao phía sau", back: () => { const g = so(0, 0.16), k = so(0.34, 0.44); if (g > 0.01) F(1 - s(0.7, 0.92), () => { P([[-78 * g, -72], [74 * g, -72], [74 * g, 28], [-78 * g, 28]], C[1]); P([[-74 * g, -72], [70 * g, -72], [70 * g, 25], [-74 * g, 25]], C[0]); for (let i = 0; i < 20; i++) star((-70 + 138 * h(i)) * g, -66 + 84 * h(i + 30), 3 + 3 * h(i + 60), i, i % 3 ? C[3] : C[2], 4, 0.3); if (k > 0) { for (let i = 0; i < 11; i++) { const an = (i * TAU) / 11 + 0.1, m = at(4, -8, an, 34 * k), e = at(4, -8, an + (i % 2 ? 0.16 : -0.16), 88 * k); B(4, -8, ...m, 4, WHITE); B(...m, ...e, 2.6, C[3]); L(...m, ...at(4, -8, an + TAU / 11, 34 * k), C[3]); L(...at(4, -8, an, 60 * k), ...at(4, -8, an + TAU / 11, 56 * k), C[3]); } D(4, -8, 17 * k, C[2]); } }); },
  front: () => { const g = so(0, 0.12), f = si(0.24, 0.34), x = -44 + 60 * f; if (f < 1) W(x, -8, g, 0, () => { round(15); for (let i = 0; i < 3; i++) { const y = ((i / 3 + u * 5) % 1) * 26 - 13; B(-26, y * 0.6, -40, y, 2.4, C[1]); } for (let i = 0; i < 3; i++) if (f > 0) B(-66, -14 + i * 14, -66 - 40 * f, -14 + i * 14, 4, C[3]); }); if (f > 0) tear(-104 + 90 * s(0.38, 0.56), x, -8, 19, s(0.42, 0.62)); contact(0.34, 4, -8, 21); if (u > 0.34) for (let i = 0; i < 16; i++) { const k = s(0.34, 0.74 + 0.2 * h(i)), an = (i * TAU) / 16; if (k < 1) F(1 - k * k, () => W(...at(0, -8 + 44 * k * k, an, 18 + 56 * so(0.34, 0.7) * (0.6 + 0.4 * h(i + 3))), 1, an + k * 4, () => { P([[-12, -8], [14, -3], [2, 12]], C[3]); P([[-8, -5], [9, -2], [1, 8]], i % 2 ? C[2] : C[0]); })); } },
}, 6055);

export const phantomSniperStrike = strike;
export const phantomSniperStar3 = star3;
export const phantomSniperFinish = finish;
export const phantomSniperFinish2 = finish2;
export const phantomSniperFinish3 = finish3;
export const phantomSniperFinish4 = finish4;
