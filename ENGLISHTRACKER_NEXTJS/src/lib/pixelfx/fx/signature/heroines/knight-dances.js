// Artoria Pendragon (king_of_knights): a picture for every technique, four finishers and two ultimates.
// Gold is the light, blue is her cloth, steel is her armour; a blade is always drawn whole, guard and grip.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, petal, star, W, F, dances, move, sin, cos, PI, abs, min, max, TAU, WHITE } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, scar, swath } from "../heroes/_blow.js";

const IN = 0.28, BLUE = X.blue;
/** Her sword: the point at the origin, the blade running back along -x. */
const blade = (len = 78, w = 6, c = C[3]) => { P([[3, 0], [-10, -w - 2], [-len, -w - 2], [-len, w + 2], [-10, w + 2]], C[0]); P([[0, 0], [-10, -w], [-len, -w], [-len, 0]], WHITE); P([[0, 0], [-10, w], [-len, w], [-len, 0]], c); B(-14, 0, -len, 0, 2, C[2]); P([[-len + 3, -17], [-len + 5, 17], [-len - 5, 15], [-len - 5, -15]], C[0]); P([[-len + 1, -14], [-len + 2, 14], [-len - 3, 12], [-len - 3, -12]], C[2]); B(-len - 4, 0, -len - 24, 0, 7, C[0]); B(-len - 5, 0, -len - 23, 0, 3.6, BLUE); D(-len - 26, 0, 5, C[0]); D(-len - 26, 0, 3.2, C[2]); };
const sparks = (t0, n = 12, dir = -PI / 2, spread = 3.4, v = 68, y = -4) => thrown(t0, n, dir, spread, v, (x, Y, i, q) => star(x, Y, 5.4 * (1 - q * 0.6), q * 5 + i, i % 3 ? C[2] : C[3], 4, 0.36), { fall: 34, y });
/** A kite shield, h high. */
const shield = (k = 1) => W(0, 0, k, 0, () => { P([[-27, -38], [0, -45], [27, -38], [26, 4], [0, 46], [-26, 4]], C[0]); P([[-23, -34], [0, -40], [0, 40], [-22, 3]], BLUE); P([[23, -34], [0, -40], [0, 40], [22, 3]], X.steel); B(0, -38, 0, 38, 6, C[2]); B(-22, -12, 22, -12, 6, C[2]); D(0, -12, 7, C[0]); D(0, -12, 5, C[3]); });
/** A lion's head from the front, mouth open by m. */
const lion = (r, m) => { for (const [k, c, n] of [[1.62, C[1], 14], [1.36, C[2], 12]]) star(0, 0, r * k, 0.1, c, n, 0.74); for (const d of [-1, 1]) { D(d * r * 0.68, -r * 0.7, r * 0.27, C[1]); D(d * r * 0.68, -r * 0.7, r * 0.15, X.pink); } P([[-r * 0.72, -r * 0.62], [r * 0.72, -r * 0.62], [r * 0.8, r * 0.1], [r * 0.45, r * 0.7], [-r * 0.45, r * 0.7], [-r * 0.8, r * 0.1]], C[3]); for (const d of [-1, 1]) { P([[d * r * 0.18, -r * 0.2], [d * r * 0.62, -r * 0.38], [d * r * 0.52, -r * 0.06]], C[0]); D(d * r * 0.4, -r * 0.2, r * 0.07, C[2]); } P([[-r * 0.2, r * 0.02], [r * 0.2, r * 0.02], [0, r * 0.22]], C[0]); E(0, r * (0.42 + 0.2 * m), r * 0.38, r * (0.08 + 0.32 * m), C[0]); if (m > 0.3) for (const d of [-1, 1]) { P([[d * r * 0.28, r * 0.3], [d * r * 0.12, r * 0.3], [d * r * 0.2, r * 0.56]], WHITE); P([[d * r * 0.24, r * (0.5 + 0.4 * m)], [d * r * 0.1, r * (0.52 + 0.42 * m)], [d * r * 0.17, r * 0.62]], WHITE); } };
/** A white horse at full stretch, running to the right; g is the phase of its stride. */
const horse = (g) => { const y = 4 * sin(g), leg = (x, Y, an, l) => { const q = at(x, Y, an, l), e = at(...q, an + 0.5, l * 0.7); for (const [w, c] of [[9, C[0]], [5.6, C[3]]]) { B(x, Y, ...q, w, c); B(...q, ...e, w * 0.8, c); } D(...e, 3.6, C[1]); }; leg(-30, 8 + y, PI * 0.72 + 0.5 * sin(g), 18); leg(-22, 8 + y, PI * 0.6 - 0.5 * sin(g), 18); leg(20, 8 + y, 0.5 + 0.5 * sin(g), 18); leg(14, 8 + y, 0.9 - 0.5 * sin(g), 18); swath((k) => [-36 - 34 * k, -6 + y + 12 * sin(k * 4 + g)], 12, 0, 1, C[2], C[3], C[0], 8); for (const [k, c] of [[3, C[0]], [0, WHITE]]) { E(-6, 0 + y, 34 + k, 15 + k, c); P([[8 - k, -8 + y], [30, -44 + y - k], [44 + k, -38 + y], [30 + k, 6 + y + k]], c); P([[28 - k, -46 + y - k], [40, -52 + y - k], [66 + k, -30 + y], [60, -20 + y + k], [38, -28 + y + k]], c); P([[32, -46 + y], [33 - k * 0.6, -60 + y - k], [41, -49 + y]], c); } for (let i = 0; i < 6; i++) P([[31 - i * 5, -46 + i * 8 + y], [14 - i * 6, -46 + i * 8 + y + 4 * sin(g + i)], [27 - i * 5, -36 + i * 8 + y]], C[2]); D(48, -38 + y, 2, C[0]); P([[-20, -15 + y], [8, -15 + y], [12, 6 + y], [-24, 6 + y]], BLUE); B(-24, 5 + y, 12, 5 + y, 3, C[2]); };
/** Feathers of light, for the back layer. */
const pinions = (g, y = -10, r = 92) => { for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const an = -1.35 + i * 0.36 * g; petal(d * 6, y, d > 0 ? an : PI - an, r * (1 - i * 0.09) * g, 11, i % 2 ? C[3] : C[2], C[1]); } };
/** The walls of a white city on the sea. */
const castle = (g) => { for (const [x, w, H] of [[-52, 11, 58], [52, 11, 58], [-28, 13, 78], [28, 13, 78], [0, 17, 100]]) { const t = 28 - H * g; P([[x - w - 2, 28], [x - w - 2, t], [x + w + 2, t], [x + w + 2, 28]], C[1]); P([[x - w, 28], [x - w, t + 2], [x + w, t + 2], [x + w, 28]], C[3]); P([[x + w * 0.3, 28], [x + w * 0.3, t + 2], [x + w, t + 2], [x + w, 28]], C[2]); P([[x - w - 5, t], [x, t - w * 1.9 * g], [x + w + 5, t]], BLUE); P([[x - 3, t + 22], [x - 3, t + 13], [x, t + 9], [x + 3, t + 13], [x + 3, t + 22]], C[0]); } };

const pictures = {
  // Knight's Opening: the plainest cut there is, under her own banner.
  opening: {
    back: () => { const g = so(0, 0.22); if (g > 0.01) F(1 - s(0.66, 0.9), () => { B(-34, 28, -34, -66 * g, 5, C[1]); const w = (k) => 5 * sin(k * 5 - u * 16); for (let i = 0; i < 6; i++) { const k0 = i / 6, k1 = (i + 1) / 6, x0 = -32 + 96 * k0 * g, x1 = -32 + 96 * k1 * g; P([[x0, -64 + w(k0)], [x1 + 0.6, -64 + w(k1)], [x1 + 0.6, -4 + w(k1) - 8 * k1], [x0, -4 + w(k0) - 8 * k0]], i % 2 ? BLUE : C[0]); B(x0, -61 + w(k0), x1, -61 + w(k1), 4, C[2]); B(x0, -7 + w(k0) - 8 * k0, x1, -7 + w(k1) - 8 * k1, 4, C[2]); } W(18, -34, 0.44 * g, 0, () => lion(26, 0.8)); }); },
    front: () => { const f = si(0.02, IN), an = -2.2 + 2.9 * f; swath((k) => at(-34, -14, -2.2 + 2.9 * k, 66), 22 * (1 - s(0.36, 0.56)), max(0, s(0.2, 0.52)), f, C[2], WHITE, C[1], 16); F(1 - s(0.5, 0.7), () => W(...at(-34, -14, an, 78), 1, an, () => blade(72, 7))); contact(IN, 6, 6, 15); scar(IN, -20, 44, 4); sparks(IN, 12, 0.3, 3, 66, 4); },
  },
  // Lion Crest: the crest roars; the thrust comes out of its mouth.
  lion: {
    back: () => { const g = so(0.02, 0.22), m = up(0.18, IN, 0.6, 0.8); if (g > 0.01) F(1 - s(0.66, 0.9), () => W(2, -18, g, 0, () => lion(46, m))); },
    front: () => { const f = si(0.04, IN); F(1 - s(0.56, 0.76), () => W(-96 + 112 * f, -2, 1, 0, () => blade(76, 8))); if (f > 0.4) for (let i = 0; i < 6; i++) B(-90, -26 + i * 10, -90 + 70 * (f - 0.4), -14 + i * 5, 2.4, i % 2 ? C[2] : C[3], 1 - s(0.3, 0.44)); contact(IN, 8, -2, 15); for (let i = 0; i < 3; i++) { const k = so(IN + i * 0.05, 0.6 + i * 0.05); if (k > 0) F(1 - k, () => E(10, -2, 12 * k + 4, 44 * k, i % 2 ? C[2] : WHITE)); } sparks(IN, 12, 0, 2.4, 70); },
  },
  // Armoured Step: three steps behind one shield.
  step: {
    back: () => { roll(0.1, 0, 10, 88, C[1], X.steel); const g = so(IN, 0.42); if (g > 0.01) F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 9; i++) { const an = -PI + (i * PI) / 8; P([at(0, 10, an - 0.09, 22), at(0, 10, an, (80 + 16 * (i % 2)) * g), at(0, 10, an + 0.09, 22)], i % 2 ? C[2] : X.steel); } }); },
    front: () => { for (let i = 0; i < 3; i++) { const t = i * 0.09, f = si(t, t + 0.1), x = -86 + (22 + i * 15) * f + i * 20; if (f > 0 && (i === 2 || u < t + 0.16)) F(i === 2 ? 1 - s(0.58, 0.8) : 1 - s(t + 0.1, t + 0.16), () => W(x + 4 * (i === 2 ? up(IN, 0.32, 0.34, 0.5) : 0), -8, 0.86 + i * 0.13, 0.08 * (2 - i), () => shield(1))); if (f === 1 && u < t + 0.3) { const k = s(t + 0.1, t + 0.3); B(x - 24, 25, x - 24 - 26 * k, 25 - 14 * k * (1 - k) * 4, 4 * (1 - k) + 1, C[2]); E(x, 26, 34 * k, 4 * k, C[2], 1 - k); } } contact(IN, 8, -8, 17); sparks(IN, 14, 0, 3, 74); },
  },
  // Upward Gale: a whirlwind, and the sword goes up through the eye of it.
  gale: {
    back: () => gale(-1),
    front: () => { gale(1); const f = si(0.06, IN); F(1 - s(0.52, 0.74), () => W(0, 74 - 124 * f, 1, -PI / 2, () => blade(74, 7))); contact(IN, 0, -14, 15); sparks(IN, 14, -PI / 2, 1.6, 84, 6); },
  },
  // Second Helping: a bowl of rice the size of a cart. She would like another.
  bowl: {
    back: () => { const g = so(IN, 0.44); if (g > 0.01) F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 3; i++) W(-40 + i * 40, 26, 0.62 * g, 0, () => bowl(i === 1 ? 0 : 1)); for (let i = 0; i < 4; i++) swath((k) => [-45 + i * 30 + 6 * sin(k * 6 + u * 10 + i), -26 - 40 * k * g], 5, 0, 1, X.bone, WHITE, C[1], 8); }); },
    front: () => { const f = si(0, IN), z = s(0.6, 0.8), b = up(IN, 0.34, 0.36, 0.5); F(1 - z, () => W(-84 + 84 * f, 16 - 30 * sin(f * PI) - 6 * b, 1.1, 0.9 * (1 - f) * -1 + 0.1 * b, () => bowl(1))); F(1 - s(0.6, 0.78), () => { const t = si(0.32, 0.42); for (const d of [0, 1]) { const x = 34 - 26 * t + d * 9, y = -66 + 24 * t; B(x, y, x + 44, y - 44, 6, C[0]); B(x, y, x + 44, y - 44, 3.4, X.red); B(x, y, x + 9, y - 9, 3.4, C[2]); } }); contact(IN, 0, 6, 15); thrown(IN, 18, -PI / 2, 2.6, 74, (x, y, i, g) => W(x, y, 1, g * 6 + i, () => { E(0, 0, 5, 3, C[1]); E(0, 0, 4, 2.2, WHITE); }), { fall: 70, y: -10 }); },
  },
  // White Horse: it comes down out of the light at a gallop.
  horse: {
    back: () => { const g = so(0, 0.2); if (g > 0.01) F(1 - s(0.6, 0.86), () => { P([[-80, -70], [-10, -70], [74, 28], [-16, 28]], C[1]); P([[-68, -70], [-20, -70], [58, 28], [-2, 28]], C[2], g); P([[-54, -70], [-34, -70], [38, 28], [16, 28]], C[3], g); }); roll(IN, 0, 9, 84, C[1], C[3]); },
    front: () => { const f = si(0, IN), k = s(0.4, 0.62); F(1 - s(0.56, 0.76), () => W(-78 + 70 * f + 20 * k, -58 + 48 * f, 0.96, 0.62 * (1 - f * 0.86), () => horse(u * 34))); contact(IN, 14, 10, 16); sparks(IN, 14, -0.5, 3, 74, 12); scar(IN, -30, 44, 5); },
  },
  // Golden Edge: from the floor to the sky in one line.
  edge: {
    back: () => { const g = so(IN - 0.06, 0.42); if (g > 0.01) F(1 - s(0.62, 0.88), () => { D(20, 10, 62 * g, C[1]); D(20, 10, 56 * g, C[2]); D(20, 10, 40 * g, C[3]); for (let i = 0; i < 9; i++) { const an = -PI + (i * PI) / 8; P([at(20, 10, an - 0.07, 64 * g), at(20, 10, an, 92 * g), at(20, 10, an + 0.07, 64 * g)], C[2]); } }); },
    front: () => { const f = so(0.04, 0.3), an = 1.3 - 2.7 * f; swath((k) => at(-40, 0, 1.3 - 2.7 * k, 62 + 12 * k), 30 * (1 - s(0.4, 0.66)), max(0, s(0.3, 0.66)), f, C[3], WHITE, C[2], 18); F(1 - s(0.46, 0.66), () => W(...at(-40, 0, an, 84), 1, an, () => blade(76, 7))); contact(0.2, 8, 0, 16); sparks(0.2, 14, -1.2, 2, 80); },
  },
  // Oath Kept: two swords are crossed over it, and that is an end of the matter.
  oath: {
    back: () => { const g = so(0.06, 0.26); if (g > 0.01) F(1 - s(0.66, 0.9), () => { W(0, -14, 1.32 * g, 0, () => shield(1)); pinions(g, -6, 88); }); },
    front: () => { const f = si(0.04, IN), z = 1 - s(0.58, 0.8); for (const d of [-1, 1]) F(z, () => W(d * (22 - 66 * (1 - f) * -1) * (1 - f) + d * 26 * f, -78 + 102 * f, 1, PI / 2 - d * 0.62, () => blade(76, 7))); contact(IN, 0, -14, 17); const k = so(IN, 0.5); if (k > 0.01) F(1 - s(0.44, 0.66), () => { for (const an of [0.9, PI - 0.9]) { const q = 74 * k; B(...at(0, -14, an, q), ...at(0, -14, an + PI, q), 6 * (1 - s(0.34, 0.6)) + 1, WHITE); } }); sparks(IN, 14, -PI / 2, 5, 70, -14); },
  },
  // Lily in Spring: a girl's sword; everything it touches flowers.
  lily: {
    back: () => { const g = so(0.12, 0.38); if (g > 0.01) F(1 - s(0.66, 0.9), () => { for (const [n, r, w, c] of [[7, 92, 20, C[1]], [7, 84, 16, C[3]], [6, 54, 13, WHITE]]) for (let i = 0; i < n; i++) petal(0, -10, (i * TAU) / n + (n === 6 ? 0.4 : 0) - PI / 2, r * g, w * g, c, C[2]); for (let i = 0; i < 6; i++) { const q = at(0, -10, (i * TAU) / 6, 20 * g); L(0, -10, ...q, C[2]); D(...q, 3 * g, X.orange); } }); },
    front: () => { const f = so(0, 0.34), an = -2.6 + 6.9 * f; swath((k) => { const t = -2.6 + 6.9 * k; return [cos(t) * 64, -4 + sin(t) * 30]; }, 17 * (1 - s(0.42, 0.66)), max(0, f - 0.62, s(0.3, 0.66)), f, C[3], WHITE, C[2], 22); F(1 - s(0.42, 0.6), () => W(cos(an) * 66, -4 + sin(an) * 32, 0.8, an + 0.5, () => blade(60, 6))); contact(IN, 0, -6, 14); thrown(0.2, 18, -PI / 2, 5.6, 72, (x, y, i, g) => petal(x, y, g * 7 + i, 13, 5, i % 3 ? WHITE : C[3], C[2]), { fall: 40, y: -8 }); },
  },
  // Sword from the Stone: the stone was never going to keep it.
  stone: {
    back: () => { const f = so(0.12, IN + 0.1); if (f > 0.01) F(1 - s(0.62, 0.88), () => { P([[-12 - 30 * f, -70], [12 + 30 * f, -70], [18, 28], [-18, 28]], C[1]); P([[-6 - 20 * f, -70], [6 + 20 * f, -70], [11, 28], [-11, 28]], C[3]); }); roll(0.14, 0, 8, 84, X.iron, X.steel); },
    front: () => { const f = so(0.12, 0.3), g = so(0, 0.1), k = so(0.14, 0.4), z = 1 - s(0.62, 0.84); if (f > 0.01) F(z, () => { W(0, 24 - 92 * f, 1.06, -PI / 2, () => W(0, 0, 1, 0, () => blade(76, 8))); for (const d of [-1, 1]) W(d * 34 * k, 10 * k * k, 1, d * 0.55 * k, () => { const q = (V) => V.map(([x, y]) => [d * x, 28 + (y - 28) * g]); P(q([[-2, -14], [22, -20], [44, 2], [50, 28], [-2, 28]]), C[0]); P(q([[2, -10], [20, -16], [30, 6], [4, 10]]), X.steel); P(q([[20, -16], [40, 3], [46, 26], [28, 26], [30, 6]]), X.iron); L(d * 4, 10, d * 30, 6, WHITE); }); }); contact(0.17, 0, 2, 17); thrown(0.16, 14, -PI / 2, 2.4, 82, (x, y, i, q) => W(x, y, 1, q * 6 + i, () => { P([[-6, 4], [-3, -6], [6, -3], [5, 5]], C[0]); P([[-4, 3], [-2, -4], [4, -2], [3, 3]], X.steel); }), { fall: 86, y: 6 }); },
  },
  // Round Table Assents: twelve swords, one verdict.
  table: {
    back: () => { table(-1); },
    front: () => { table(1); contact(0.34, 0, -4, 17); sparks(0.35, 16, -PI / 2, 5.4, 74, -8); },
  },
  // Scabbard Returned: Avalon comes down point first, blue and gold.
  scabbard: {
    back: () => { const g = so(IN, 0.44); if (g > 0.01) F(1 - s(0.68, 0.9), () => { pinions(g, 4, 98); E(0, 26, 74 * g, 8 * g, C[2]); E(0, 26, 58 * g, 5 * g, C[3]); }); },
    front: () => { const f = si(0, IN); F(1 - s(0.6, 0.82), () => W(0, 24 - 112 * (1 - f), 1, 0, () => { P([[0, 6], [-15, -10], [-18, -84], [18, -84], [15, -10]], C[0]); P([[0, 1], [-12, -12], [-14, -80], [0, -80]], BLUE); P([[0, 1], [12, -12], [14, -80], [0, -80]], C[1]); for (const y of [-80, -58, -36, -14]) { B(-17, y, 17, y, 6, C[2]); L(-15, y - 2, 15, y - 2, C[3]); } B(0, -4, 0, -78, 4, C[2]); for (const y of [-69, -47, -25]) { D(0, y, 6, C[2]); D(0, y, 3.4, BLUE); L(-10, y - 7, -4, y, C[3]); L(10, y + 7, 4, y, C[3]); } })); contact(IN, 0, 18, 17); for (let i = 0; i < 3; i++) { const k = so(IN + i * 0.06, 0.6 + i * 0.07); if (k > 0) F(1 - k, () => { E(0, 25, 84 * k, 11 * k, C[2]); E(0, 25, 70 * k, 8 * k, C[3]); }); } sparks(IN, 16, -PI / 2, 2.4, 86, 16); },
  },
};
/** The whirlwind; side -1 is what passes behind the target. */
function gale(side) { const g = so(0, 0.2), z = 1 - s(0.58, 0.84); if (g > 0.01) F(z, () => { for (let i = 0; i < 6; i++) { const y = 22 - i * 17 * g, r = (22 + i * 9) * g, sp = u * 16 + i * 0.8; swath((k) => { const an = (side > 0 ? 0 : PI) + k * PI; return [cos(an) * r + 7 * sin(sp * 0.4), y + sin(an) * r * 0.26]; }, 9 + i, 0.5 + 0.5 * sin(sp) > 0.8 ? 0.2 : 0, 1, (i + side) % 2 ? C[3] : C[2], WHITE, C[1], 9); } }); }
function bowl(full) { if (full) { P([[-40, -2], [-32, -20], [-12, -33], [12, -33], [32, -20], [40, -2]], C[1]); P([[-37, -2], [-30, -18], [-11, -30], [11, -30], [30, -18], [37, -2]], WHITE); for (let i = 0; i < 9; i++) L(-26 + i * 6.4, -8 - (i % 3) * 7, -22 + i * 6.4, -10 - (i % 3) * 7, C[3]); D(0, -26, 5, X.red); } P([[-44, -4], [44, -4], [34, 20], [16, 29], [-16, 29], [-34, 20]], C[0]); P([[-40, -1], [40, -1], [31, 18], [14, 25], [-14, 25], [-31, 18]], BLUE); B(-41, -2, 41, -2, 5, C[2]); B(-33, 13, 33, 13, 3, C[3]); }
/** The table and the swords laid on it; side -1 is its far half. */
function table(side) { const g = so(0, 0.14), c = si(0.22, 0.34), z = 1 - s(0.6, 0.82); if (g > 0.01) F(z, () => { if (side < 0) { E(0, 20, 84 * g, 23 * g, C[0]); E(0, 17, 80 * g, 20 * g, C[1]); E(0, 17, 72 * g, 17 * g, X.brown); E(0, 17, 40 * g, 9 * g, C[2]); E(0, 17, 34 * g, 7 * g, BLUE); } for (let i = 0; i < 12; i++) { const an = (i * TAU) / 12 + 0.26; if (sin(an) > 0 !== side > 0) continue; const r = 86 - 72 * c, x = cos(an) * r * g, y = 14 + sin(an) * r * 0.27 - 46 * (1 - c) * up(0.08, 0.2, 0.9, 1) - 14 * c; W(x, y, 0.5 + 0.12 * sin(an), Math.atan2(-6 - y, -x), () => blade(70, 8)); } }); }

const strike = dances("king_of_knights", "Mỗi đòn một cảnh của Vua Hiệp Sĩ: cờ hiệu, đầu sư tử, khiên, gió xoáy, bát cơm, ngựa trắng, kiếm trong đá, bàn tròn, vỏ kiếm Avalon", pictures, "gale", 6030);

const star1 = move("king_of_knights star 1", {
  is: "Thanh kiếm vô hình chỉ thấy lớp gió quấn quanh; gió bung ra thành mũi khoan lao thẳng, lột trần lưỡi kiếm vàng bên trong", d: 1,
  tell: () => { // ribbons of wind wind themselves round a blade that is not there
    F(up(0, 0.14, 0.84, 1), () => { W(-22, -6, 1, -0.1, () => { for (let i = 0; i < 9; i++) { const g = so(i * 0.06, 0.2 + i * 0.06), x = 4 - i * 9, w = 12 - abs(i - 5); if (g > 0) swath((k) => [x + 9 * k, (k - 0.5) * 2 * w * g], 5, 0, 1, i % 2 ? C[3] : C[2], WHITE, C[1], 5); } P([[-80, -14], [-76, 14], [-86, 12], [-86, -12]], C[2]); B(-86, 0, -104, 0, 5, BLUE); }); });
  },
  back: () => { hush(up(0, 0.08, 0.5, 0.86)); const g = so(HIT, HIT + 0.2); if (g > 0.01) F(1 - s(0.5, 0.8), () => { for (let i = 0; i < 4; i++) { const x = 8 + i * 20 * g, r = (30 + i * 13) * g; E(x, -8, r * 0.36 + 3, r + 3, C[1]); E(x, -8, r * 0.36, r, i % 2 ? C[2] : C[3]); E(x + 5, -8, r * 0.32, r * 0.86, C[0]); } for (let i = 0; i < 7; i++) { const y = -52 + i * 15, k = so(HIT, 0.5); P([[14, -8 + (y + 8) * 0.4], [24 + 60 * k, y - 2], [24 + 60 * k, y + 2]], i % 2 ? C[3] : C[2]); } }); roll(HIT, 1, 8, 84, C[1], C[3]); },
  front: () => {
    const f = si(0, HIT), z = s(0.4, 0.66);
    F(1 - z, () => { const tip = -52 + 76 * f, len = 60 + 50 * f, R = 44; // a drill of wind: a cone, and the turns of the ribbon round it
      P([[tip + 5, -8], [tip - len, -8 - R - 4], [tip - len - 14, -8], [tip - len, -8 + R + 4]], C[1]); P([[tip, -8], [tip - len, -8 - R], [tip - len - 11, -8], [tip - len, -8 + R]], C[2]);
      for (let i = 0; i < 6; i++) { const q = (i + ((u * 9) % 1)) / 6, q1 = q + 0.09, x0 = tip - len * q, x1 = tip - len * min(1, q1), w0 = R * q, w1 = R * min(1, q1); P([[x0 + 5 * q, -8 - w0], [x1 + 3 * q, -8 - w1], [x1 - 15 * q, -8 + w1], [x0 - 13 * q, -8 + w0]], i % 2 ? WHITE : C[3]); } });
    contact(HIT, 6, -8, 18); const g = so(HIT + 0.02, 0.36); if (g > 0.01) F(s(0.24, 0.32) * (1 - s(0.72, 0.92)), () => W(18, -8, 1.06, 0, () => blade(88, 9))); if (g > 0 && u < 0.7) F(1 - s(0.48, 0.7), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) swath((k) => [-84 + 100 * k, -8 + d * (15 + i * 13 * g + (10 + 9 * i) * g * k * k)], 9 - i, max(0, g - 0.8) * 2, g, i % 2 ? C[2] : C[3], WHITE, C[1], 10); }); sparks(HIT, 14, 0, 4, 72, -8); contact(0.5, 16, -8, 9); scar(HIT + 0.02, -70, 40, 5);
  },
}, 6031);

const star4 = move("king_of_knights star 4", {
  is: "Mười ba con dấu xếp thành vòng cung lần lượt vỡ; thanh kiếm ánh sáng cao hơn cả trời bổ xuống, sóng vàng trào hai bên", d: 1.4,
  tell: () => { // the seals light one after another
    F(up(0, 0.08, 0.86, 1), () => { for (let i = 0; i < 7; i++) { const an = -PI + (i * PI) / 6, g = so(i * 0.08, 0.16 + i * 0.08), [x, y] = at(0, 4, an, 58); if (g <= 0) continue; W(x, y, g, 0, () => { P([[-11, -13], [11, -13], [11, 3], [0, 15], [-11, 3]], C[0]); P([[-8, -10], [8, -10], [8, 2], [0, 11], [-8, 2]], u > 0.3 + i * 0.07 ? C[3] : BLUE); B(0, -8, 0, 7, 2.6, C[2]); B(-6, -4, 6, -4, 2.6, C[2]); }); } });
  },
  back: () => { hush(up(0, 0.06, 0.6, 0.9)); const g = so(HIT, HIT + 0.12), z = s(0.6, 0.9); if (g > 0.01) F(1 - z, () => { for (let i = 0; i < 13; i++) { const an = -PI - 0.2 + (i * (PI + 0.4)) / 12, l = (70 + 34 * (i % 2)) * g; P([at(0, 14, an - 0.075, 20), at(0, 14, an, l), at(0, 14, an + 0.075, 20)], i % 2 ? C[3] : C[2]); } for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const x = d * (30 + i * 15 + 10 * s(0.2, 0.8)), H = (58 - i * 11) * g * (1 - 0.7 * z); P([[x - d * 14, 28], [x - d * 4, 28 - H * 0.8], [x + d * 14, 28 - H], [x + d * 6, 28 - H * 0.4], [x + d * 12, 28]], i % 2 ? C[2] : C[3]); } }); },
  front: () => {
    const f = si(0, HIT), z = s(0.56, 0.78); // the sword is made of light and only its point ever reaches the ground
    F(1 - z, () => { const w = 25 * (1 - 0.55 * s(0.34, 0.7)), y = -110 + 138 * f; P([[-w - 5, -72], [w + 5, -72], [w + 5, y - 28], [0, y + 6], [-w - 5, y - 28]], C[1]); P([[-w, -72], [w, -72], [w, y - 29], [0, y], [-w, y - 29]], C[2]); P([[-w * 0.62, -72], [w * 0.62, -72], [w * 0.62, y - 26], [0, y - 5], [-w * 0.62, y - 26]], C[3]); P([[-w * 0.22, -72], [w * 0.22, -72], [w * 0.2, y - 24], [0, y - 9], [-w * 0.2, y - 24]], WHITE); });
    contact(HIT, 0, 6, 20);
    if (u > HIT) for (let i = 0; i < 13; i++) { const k = s(HIT + 0.012 * i, 0.62 + 0.012 * i), an = -PI - 0.1 + (i * (PI + 0.2)) / 12; if (k > 0 && k < 1) F(1 - k * k, () => { for (const d of [-1, 1]) W(...at(0, 4, an + d * 0.1 * k, 56 + 26 * k), 1, d * k * 2.4, () => { P([[0, -11], [d * 10, -11], [d * 10, 3], [0, 13]], C[0]); P([[d * 1, -8], [d * 7, -8], [d * 7, 2], [d * 1, 9]], i % 2 ? C[2] : BLUE); }); }); }
    for (let i = 0; i < 3; i++) { const k = so(HIT + i * 0.07, 0.5 + i * 0.08); if (k > 0) F(1 - k, () => { for (const d of [-1, 1]) P([[d * 12, 28], [d * 70 * k, 28 - 40 * k * (1 - i * 0.2)], [d * (78 * k + 8), 28]], i % 2 ? C[3] : C[2]); }); }
    sparks(HIT, 18, -PI / 2, 3.4, 92, 4); scar(HIT + 0.02, -58, 58, 6);
  },
}, 6032);

const finish = move("king_of_knights finish", {
  is: "Trăng tròn và vòng triệu hồi mở ra; hiệp sĩ đáp xuống bằng một nhát bổ thẳng rồi chống kiếm đứng yên", back: () => { const g = so(0, 0.2); if (g > 0.01) F(1 - s(0.72, 0.94), () => { D(0, -20, 60 * g, C[1]); D(0, -20, 56 * g, C[3]); D(-18, -34, 9 * g, C[2]); D(16, -6, 12 * g, C[2]); D(22, -40, 5 * g, C[2]); E(0, 25, 84 * g, 13 * g, C[2]); E(0, 25, 78 * g, 11 * g, C[0]); E(0, 25, 60 * g, 8 * g, C[2]); E(0, 25, 54 * g, 6.6 * g, C[0]); for (let i = 0; i < 6; i++) { const an = u * 3 + (i * TAU) / 6; L(cos(an) * 78 * g, 25 + sin(an) * 11 * g, cos(an + 2.1) * 78 * g, 25 + sin(an + 2.1) * 11 * g, C[3]); } }); },
  front: () => { const f = si(0.06, 0.27); swath((k) => [-26 + 34 * k * k, -72 + 98 * k], 26 * (1 - s(0.4, 0.62)), max(0, s(0.28, 0.62)), f, C[2], WHITE, C[1], 14); F(1 - s(0.66, 0.86), () => W(0, 27 - 104 * (1 - f), 1.1, PI / 2, () => blade(76, 9))); contact(0.27, 0, 2, 18); const k = so(0.27, 0.5); if (k > 0.01) F(1 - s(0.6, 0.84), () => { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) P([[d * (8 + i * 14), 28], [d * (16 + i * 16), 28 - (46 - i * 9) * k], [d * (22 + i * 14), 28]], i % 2 ? C[2] : C[3]); }); sparks(0.28, 18, -PI / 2, 4, 82, 0); },
}, 6033);

const finish2 = move("king_of_knights finish 2", {
  is: "Ánh sáng khắp nơi chảy về lưỡi kiếm giơ cao, rồi cả cột sáng ngả xuống thành một nhát chém", back: () => { const g = so(0.28, 0.46); if (g > 0.01) F(1 - s(0.68, 0.9), () => { pinions(g, 6, 104); }); roll(0.3, 0, 8, 86, C[1], C[3]); },
  front: () => { const f = si(0.16, 0.32), an = -PI / 2 + 1.42 * f, g = so(0, 0.16), z = s(0.52, 0.76); for (let i = 0; i < 14; i++) { const k = si(0.01 * i, 0.12 + 0.01 * i); if (k < 1) D(-60 + (h(i) - 0.5) * 120 * (1 - k), -30 + (h(i + 3) - 0.2) * 90 * (1 - k), 4 * (1 - k * 0.5), i % 2 ? C[2] : C[3]); } F(1 - z, () => W(-66, 8, 1, an, () => { const w = 15 * g * (1 - 0.7 * z), l = 40 + 78 * g; P([[14, -w - 4], [l, -w - 3], [l + 24, 0], [l, w + 3], [14, w + 4]], C[1]); P([[14, -w], [l, -w], [l + 19, 0], [l, w], [14, w]], C[2]); P([[14, -w * 0.6], [l, -w * 0.6], [l + 12, 0], [l, w * 0.6], [14, w * 0.6]], C[3]); B(16, 0, l, 0, w * 0.4, WHITE); B(12, -18, 12, 18, 7, C[2]); B(8, 0, -14, 0, 6, BLUE); })); if (f > 0) swath((k) => at(-66, 8, -PI / 2 + 1.42 * k, 104), 24 * (1 - s(0.36, 0.56)), max(0, f - 0.7, s(0.3, 0.56)), f, C[2], WHITE, C[1], 14); contact(0.32, 6, 0, 19); sparks(0.32, 18, -0.6, 3.6, 80, 0); scar(0.33, -50, 56, 6); },
}, 6034);

const finish3 = move("king_of_knights finish 3", {
  is: "Vương miện rơi xuống đúng nhát chém ngang của vị vua trẻ, trời sau lưng đứt làm hai nửa", back: () => { const k = so(0.26, 0.42), d = 9 * k; F(1 - s(0.66, 0.9), () => { const V = (y0, y1, dx, c) => P([[-86 + dx, y0], [80 + dx, y0 - 16], [80 + dx, y1 - 16], [-86 + dx, y1]], c); const g = so(0, 0.14); V(-60, -8 - d, -8 * k, C[1]); V(-56, -12 - d, -8 * k, BLUE, g); V(-2 + d, 40, 8 * k, C[1]); V(2 + d, 40, 8 * k, C[2]); V(-9 - d, -5 - d, -8 * k, C[3]); }); },
  front: () => { const f = so(0.14, 0.28); swath((k) => [-92 + 156 * k, 8 - 26 * k - 12 * sin(k * PI)], 26 * (1 - s(0.38, 0.62)), max(0, s(0.28, 0.6)), f, C[3], WHITE, C[2], 18); F(1 - s(0.36, 0.54), () => W(-92 + 126 * f, 8 - 26 * f, 0.9, -0.2 + 0.2 * f, () => blade(64, 7))); const c = si(0.02, 0.26), b = up(0.26, 0.4, 0.4, 0.56); F(s(0, 0.05) * (1 - s(0.66, 0.86)), () => W(0, -34 - 50 * (1 - c) - 9 * b, 1, 0.12 * b, () => { P([[-33, 13], [-40, -19], [-19, -3], [0, -29], [19, -3], [40, -19], [33, 13]], C[0]); P([[-29, 10], [-34, -10], [-18, 3], [0, -21], [18, 3], [34, -10], [29, 10]], C[2]); P([[-29, 10], [-34, -10], [-18, 3], [0, -21], [0, 10]], C[3]); B(-30, 9, 30, 9, 5, C[1]); for (const [x, y, c0] of [[-40, -20, BLUE], [0, -30, X.red], [40, -20, BLUE]]) { D(x, y, 5, C[0]); D(x, y, 3.4, c0); } })); contact(0.27, 0, -4, 18); sparks(0.27, 18, 0, 5.4, 78, -4); },
}, 6035);

const finish4 = move("king_of_knights finish 4", {
  is: "Thành trắng trên biển hiện sau lưng; những cánh khiên ánh sáng của Avalon khép quanh con mồi, và im lặng", back: () => { const g = so(0, 0.24); if (g > 0.01) F(1 - s(0.72, 0.94), () => { castle(g); for (let i = 0; i < 6; i++) { const x = -78 + i * 30 + 8 * sin(u * 8 + i); E(x, 28, 20 * g, 5 * g, BLUE); E(x, 26, 14 * g, 2 * g, C[3]); } }); },
  front: () => { const c = si(0.14, 0.34), o = si(0.6, 0.84), n = 7; F(s(0.06, 0.12) * (1 - s(0.68, 0.88)), () => { for (let i = 0; i < n; i++) { const an = -PI / 2 + (i * TAU) / n, d = 78 * (1 - c) + 22 + 40 * o, [x, y] = at(0, -8, an, d); W(x, y, 1, an + PI / 2 + 0.5 * (1 - c), () => { P([[0, -26], [17, -10], [15, 14], [0, 24], [-15, 14], [-17, -10]], C[0]); P([[0, -22], [0, 20], [-12, 12], [-14, -9]], C[3]); P([[0, -22], [0, 20], [12, 12], [14, -9]], C[2]); P([[0, -12], [6, -3], [0, 10], [-6, -3]], BLUE); }); } }); contact(0.34, 0, -8, 18); const k = s(0.34, 0.64); if (k > 0 && k < 1) { O(0, -8, 24 + 54 * k, 7 * (1 - k) + 1, C[3]); O(0, -8, 14 + 40 * k, 4 * (1 - k) + 1, WHITE); } sparks(0.35, 16, -PI / 2, 6, 70, -8); },
}, 6036);

export const kingOfKnightsStrike = strike;
export const kingOfKnightsStar1 = star1;
export const kingOfKnightsStar4 = star4;
export const kingOfKnightsFinish = finish;
export const kingOfKnightsFinish2 = finish2;
export const kingOfKnightsFinish3 = finish3;
export const kingOfKnightsFinish4 = finish4;
