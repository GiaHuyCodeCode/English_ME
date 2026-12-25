// Batch 1 (heroes 1-15): a picture of its own for every ordinary blow that still shared another blow's, and the three
// first-star payoffs that were still borrowed. The target stands at (0, 0), the floor at y 25, the hero near x -100.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, W, F, Z, cut, crescent, flame, puff, star, petal, move, sin, cos, PI, abs, max, min, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, thrown, roll, scar, swath, curve } from "./_blow.js";

/** A stroke from a to b, drawn in from t0 and rubbed out after `hold`. */
const slash = (x0, y0, x1, y1, w, t0, body, rim = C[0], core = WHITE, hold = 0.34) => { const g = so(t0, t0 + 0.08), q = s(t0 + hold, t0 + hold + 0.2); if (g > q) swath((k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k], w, q, g, body, core, rim, 8); };
/** An arc stroke round (x, y). */
const arc = (x, y, rx, ry, a0, a1, w, t0, body, rim, core = WHITE, hold = 0.34) => { const g = so(t0, t0 + 0.14), q = s(t0 + hold, t0 + hold + 0.22); if (g > q) swath((k) => { const an = a0 + (a1 - a0) * k; return [x + cos(an) * rx, y + sin(an) * ry]; }, w, q, g, body, core, rim, 14); };
const fade = (t0, fn) => { if (u >= t0) F(1 - s(0.66, 0.96), fn); };
const spark = (t0, x, y, c1, c2, n = 10, v = 56) => thrown(t0, n, -PI / 2, TAU, v, (px, py, i, g) => B(px, py, px + 5 * cos(i * 2.3) * (1 - g), py + 5 * sin(i * 2.3) * (1 - g), 2.2, i % 2 ? c1 : c2), { x, y });
const ripple = (t0, x, y, c, r = 44) => { const g = s(t0, t0 + 0.34); if (g > 0 && g < 1) O(x, y, 6 + r * g, 4 * (1 - g) + 0.6, c, 1 - g); };

// ---- Kirito: always two blades, one black and one teal, and hard-edged shards
const sword = (x, y, an, dark, k = 1) => W(x, y, k, an, () => { P([[30, 0], [20, -4], [-18, -4], [-18, 4], [20, 4]], dark ? X.black : X.ice); L(-18, 0, 27, 0, dark ? X.steel : WHITE); B(-19, -10, -19, 10, 4, dark ? X.iron : X.blue); B(-20, 0, -32, 0, 4, X.black); });
const shards = (t0, n, v, y = -4) => thrown(t0, n, -PI / 2, TAU, v, (x, Y, i, g) => P([[x, Y - 6 * (1 - g) - 1], [x + 5, Y + 3], [x - 4, Y + 2]], i % 3 ? (i % 2 ? X.ice : X.blue) : WHITE), { y, fall: 26 });

// ---- Uzui: cleavers on a chain, strings of bursting beads, rings of sound
const cleaver = (x, y, an, k = 1) => W(x, y, k, an, () => { P([[-8, -9], [18, -11], [28, -3], [18, 9], [-8, 8]], C[0]); P([[-6, -6], [17, -8], [24, -3], [16, 6], [-6, 5]], X.steel); D(4, -1, 2.4, C[0]); D(14, -1, 2.4, C[0]); B(-8, 0, -18, 0, 5, X.gold); });
const chain = (x0, y0, x1, y1, sag = 10) => { for (let i = 0; i <= 12; i++) { const k = i / 12; O(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + sin(k * PI) * sag, 2.6, 1.4, i % 2 ? X.steel : X.iron); } };
const burst = (x, y, t0, r = 13) => { const g = s(t0, t0 + 0.24); if (g <= 0 || g >= 1) return; star(x, y, r * (0.6 + 0.6 * g), g * 2, X.red, 8, 0.45); D(x, y, r * 0.5 * (1 - g), X.gold); D(x, y, r * 0.26 * (1 - g), WHITE); O(x, y, r * (0.8 + g), 1.6 * (1 - g) + 0.4, X.black, 1 - g); };

// ---- Ace: a fist with knuckles, his hat
const fist = (x, y, k) => W(x, y, k, 0, () => { for (let i = 0; i < 9; i++) flame(-16 - i * 7, (i % 3 - 1) * 7, 9 - i * 0.6, u * 20 + i); for (const [g, c] of [[4, X.wine], [0, X.orange]]) { P([[-20, -14 - g], [8, -18 - g], [14 + g, -13], [14 + g, 15 + g], [-4, 19 + g], [-20, 13 + g]], c); for (let i = 0; i < 4; i++) D(13, -13 + i * 9, 5 + g * 0.6, c); } for (let i = 0; i < 3; i++) B(2, -8.5 + i * 9, 17, -8.5 + i * 9, 1.8, X.wine); P([[-14, 8], [4, 5], [9, 11], [0, 16], [-13, 15]], X.gold); L(-13, 8, 4, 5, X.wine); });
const hat = (x, y, k) => W(x, y, k, 0, () => { E(0, 6, 22, 6, X.black); E(0, 5, 20, 4.5, X.orange); E(0, -1, 11, 9, X.orange); R(-11, 1, 22, 4, X.wine); D(-5, 3, 3, X.blue); D(5, 3, 3, X.gold); });

// ---- Guts: the slab, the iron arm, bolts
const slab = (x, y, an, k = 1) => W(x, y, k, an, () => { P([[38, -2], [28, -11], [-22, -11], [-22, 11], [28, 11], [38, 2]], X.black); P([[34, -1], [26, -8], [-20, -8], [-20, 8], [26, 8]], X.iron); B(-18, -6, 26, -6, 2, X.steel); for (let i = 0; i < 3; i++) D(-6 + i * 11, 2, 1.4, X.wine); B(-24, -13, -24, 13, 5, X.black); B(-26, 0, -44, 0, 6, X.brown); D(-46, 0, 4, X.iron); });
const stones = (t0, x, n = 10) => thrown(t0, n, -PI / 2, 2.6, 62, (px, py, i, g) => R(px - 3, py - 3, 6 - 3 * g, 6 - 3 * g, i % 2 ? X.iron : X.black), { x, y: 22, fall: 80 });
const gore = (t0, y = -6) => thrown(t0, 10, -PI / 2, TAU, 54, (px, py, i) => D(px, py, 2.6, i % 2 ? X.red : X.wine), { y, fall: 50 });

// ---- Kokushibo: countless small moons, eyes on a blade of flesh
const moon = (x, y, r, an, big) => { crescent(x, y, r + 1.6, an, r * 0.62, X.black, X.black); crescent(x, y, r, an, r * 0.45, big ? X.purple : C[2], X.bone); };
const eye = (x, y, k = 1) => { E(x, y, 5.5 * k, 3.4 * k, X.gold); E(x, y, 1.6 * k, 3.2 * k, X.red); D(x, y, k, X.black); };

// ---- Escanor
const sun = (x, y, r, turn = 0) => { if (r < 1.5) return; G(x, y, r * 2, X.gold, 0.55); for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + turn, k = i % 2 ? 1.45 : 1.75; P([at(x, y, an - 0.17, r), at(x, y, an, r * k), at(x, y, an + 0.17, r)], i % 2 ? X.orange : X.gold); } D(x, y, r, X.orange); D(x, y, r * 0.76, X.gold); D(x - r * 0.18, y - r * 0.18, r * 0.36, WHITE); };
const axe = (x, y, an, k = 1) => W(x, y, k, an, () => { B(-34, 0, 24, 0, 5, X.brown); P([[10, -6], [20, -24], [36, -16], [40, 2], [30, 16], [16, 6]], X.black); P([[13, -6], [21, -20], [33, -13], [36, 2], [28, 12], [18, 4]], X.gold); D(24, -5, 4, X.red); });

// ---- Sanemi: rough torn claws of wind
const claw = (x, y, an, len, t0, w = 6) => { for (let i = 0; i < 4; i++) { const o = (i - 1.5) * 10, dx = cos(an), dy = sin(an), x0 = x - dx * len - dy * o, y0 = y - dy * len + dx * o, x1 = x + dx * len - dy * o, y1 = y + dy * len + dx * o; slash(x0, y0, x1, y1, w - abs(i - 1.5), t0 + i * 0.012, C[2], C[0]); if (u > t0 + 0.05) for (let j = 1; j < 4; j++) { const k = j / 4, X0 = x0 + (x1 - x0) * k, Y0 = y0 + (y1 - y0) * k; F(1 - s(t0 + 0.3, t0 + 0.5), () => L(X0, Y0, X0 - dx * 7 - dy * 5, Y0 - dy * 7 + dx * 5, X.bone)); } } };

// ---- Zenitsu: the sword clicks back into its sheath
const sheath = (t0, x = -44, y = 8) => { if (u < t0) return; F(1 - s(0.82, 1), () => { B(x - 22, y + 7, x + 16, y - 5, 7, X.black); B(x - 20, y + 6, x + 14, y - 5, 3.4, X.wine); B(x + 16, y - 5, x + 19, y - 6, 9, X.gold); B(x + 20, y - 6, x + 32, y - 10, 5, X.bone); }); ripple(t0, x + 18, y - 6, WHITE, 16); };
const bolt = (x0, y0, x1, y1, seed, w = 1) => { Z(x0, y0, x1, y1, 9, seed, w, X.gold); };

// ---- Maka
const scythe = (x, y, an, k = 1) => W(x, y, k, an, () => { B(0, -30, 0, 34, 6, X.black); B(0, -28, 0, 32, 2.4, X.steel); P([[2, -34], [-26, -40], [-48, -24], [-56, -2], [-40, -18], [-20, -26], [2, -22]], X.black); P([[0, -32], [-24, -36], [-44, -22], [-50, -10], [-38, -22], [-20, -29], [0, -25]], X.red); D(1, -28, 6.5, X.gold); D(1, -28, 3, X.black); D(2, -29, 1, WHITE); });
const wings = (g, y, r) => { if (g <= 0) return; for (const d of [-1, 1]) for (let i = 0; i < 6; i++) { const an = -0.15 - i * 0.24, x1 = d * cos(an) * r * g * (1 - i * 0.03), y1 = y + sin(an) * r * g; P([[d * 6, y + i * 3], [x1, y1], [x1 * 0.72, y1 * 0.72 + y * 0.28 + 9]], i % 2 ? X.purple : C[1]); L(d * 6, y + i * 3, x1, y1, X.ice); } };
const soul = (x, y, r) => { G(x, y, r * 2.2, X.ice, 0.5); P([[x - r * 0.7, y - r * 0.6], [x, y - r * 2], [x + r * 0.5, y - r * 0.7]], X.blue); D(x, y, r, X.blue); D(x, y, r * 0.7, X.ice); D(x - r * 0.3, y - r * 0.25, r * 0.16, X.black); D(x + r * 0.3, y - r * 0.25, r * 0.16, X.black); };

// ---- Asuna: thin needles and the cross they leave
const needle = (x0, y0, x1, y1, t0) => { const g = so(t0, t0 + 0.05), q = s(t0 + 0.09, t0 + 0.24); if (g <= q) return; const p0 = (k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k]; B(...p0(q), ...p0(g), 4.4, X.purple); B(...p0(q), ...p0(g), 1.8, WHITE); };
const rapier = (x, y, an = 0) => W(x, y, 1, an, () => { B(-46, 0, 4, 0, 4, X.black); B(-44, 0, 2, 0, 1.8, X.bone); O(-47, 0, 6, 2.2, X.gold); B(-52, 0, -62, 0, 5, X.purple); });
const cross = (x, y, r, t0) => fade(t0, () => { const g = so(t0, t0 + 0.08); B(x, y - r * g, x, y + r * 1.3 * g, 5, X.purple); B(x - r * g, y, x + r * g, y, 5, X.purple); L(x, y - r * g, x, y + r * 1.3 * g, WHITE); L(x - r * g, y, x + r * g, y, WHITE); });
const dot = (x, y, r, t0) => { const g = s(t0, t0 + 0.2); if (g > 0 && g < 1) { star(x, y, r * (0.5 + g), g, X.pink, 4, 0.25); D(x, y, 2.4 * (1 - g), WHITE); } };

// ---- Minato: the three-pronged kunai and the yellow flash between two of them
const kunai = (x, y, an, k = 1) => W(x, y, k, an, () => { P([[16, 0], [4, -4], [0, 0], [4, 4]], X.steel); P([[2, -2], [12, -10], [4, -1]], X.bone); P([[2, 2], [12, 10], [4, 1]], X.bone); B(-12, 0, 2, 0, 4, X.black); R(-9, -2, 7, 4, X.gold); O(-15, 0, 3.4, 1.5, X.steel); });
const flash = (x0, y0, x1, y1, t0) => { const g = s(t0, t0 + 0.14); if (g > 0 && g < 1) { B(x0, y0, x1, y1, 7 * (1 - g), X.gold); L(x0, y0, x1, y1, WHITE, 1 - g); star(x1, y1, 14 * (1 - g), g * 3, X.gold, 4, 0.22); } };
const swirl = (x, y, r, turn) => { if (r < 2) return; D(x, y, r, X.blue); for (let i = 0; i < 4; i++) { const an = turn + i * PI / 2; crescent(x, y, r * 0.75, an, r * 0.22, X.ice, WHITE); } D(x, y, r * 0.22, WHITE); };

// ---- Vegeta: both hands, violet-and-gold ki, stone flying up
const hand = (x, y, d = 1, k = 1) => W(x, y, k, 0, () => { D(0, 0, 6.5, X.bone); for (let i = 0; i < 4; i++) B(1, -5 + i * 3.3, 11, -7 + i * 4.4, 3, X.bone); B(-3, 0, -12, d * 4, 8, X.blue); B(-6, d * 2, -10, d * 3, 8.6, X.bone); });
const ki = (x, y, r) => { if (r < 1) return; G(x, y, r * 2.2, X.purple, 0.6); D(x, y, r + 2, X.purple); D(x, y, r, X.gold); D(x, y, r * 0.5, WHITE); };
const beam = (x0, y0, x1, y1, w) => { if (w < 1) return; B(x0, y0, x1, y1, w + 6, X.purple); B(x0, y0, x1, y1, w, X.gold); B(x0, y0, x1, y1, w * 0.45, WHITE); };
const rocks = (t0, n = 12) => { const g = s(t0, t0 + 0.6); if (g > 0 && g < 1) for (let i = 0; i < n; i++) { const x = (h(i) - 0.5) * 110, y = 24 - g * (20 + 60 * h(i + 3)), r = 2 + 3 * h(i + 7); F(1 - g * g, () => P([[x - r, y], [x, y - r], [x + r, y + 1], [x, y + r]], i % 2 ? X.iron : X.steel)); } };

// ---- Giyu: woodblock waves, white claws of foam along the crest
const wave = (x, y, k, d = 1) => W(x, y, k, 0, () => { P([[-30, 14], [-22, -4], [-6, -18], [14, -22], [28, -12], [30, 0], [20, -8], [8, -9], [2, 0], [8, 9], [24, 14]], X.black, 0.9); P([[-26, 13], [-19, -3], [-5, -15], [13, -19], [25, -10], [18, -11], [6, -11], [-2, -1], [4, 10], [18, 13]], X.blue); for (let i = 0; i < 3; i++) L(-20 + i * 6, 11, -8 + i * 8, -10 + i, X.ice); for (let i = 0; i < 6; i++) { const an = -2.5 + i * 0.55, fx = 6 + cos(an) * 23, fy = -2 + sin(an) * 19; D(fx, fy, 3.4, WHITE); L(fx, fy, fx + cos(an + 1) * 7, fy + sin(an + 1) * 7, WHITE); } }, 1, d < 0);

// ---- Zoro
const katana = (x, y, an, hilt, len = 44) => W(x, y, 1, an, () => { B(0, 0, len, 0, 4, X.black); B(2, 0, len - 3, 0, 2, X.bone); B(0, -5, 0, 5, 3, X.gold); B(-1, 0, -13, 0, 4.4, hilt); });

// ---- Levi: thin notched blades on cables
const blade = (x, y, an, len = 30) => W(x, y, 1, an, () => { B(0, 0, len, 0, 4.4, X.black); B(1, 0, len - 2, 0, 2.2, X.bone); for (let i = 1; i < 4; i++) L(i * len / 4, -2.6, i * len / 4 + 3, 2.6, X.iron); B(-7, 0, 0, 0, 6, X.iron); });
const cable = (x0, y0, x1, y1) => { L(x0, y0, x1, y1, X.steel); L(x0, y0 + 1, x1, y1 + 1, X.black); P([[x1 + 5, y1], [x1 - 2, y1 - 4], [x1 - 2, y1 + 4]], X.bone); };
const scout = (x, y, an) => W(x, y, 1, an, () => { P([[2, -2], [-28, -12], [-22, 0], [-30, 10], [2, 6]], X.green); D(5, -7, 5, X.skin); P([[0, -8], [6, -14], [11, -8], [6, -10]], X.black); B(2, -1, 0, 9, 7, X.brown); B(0, 9, -10, 15, 4, X.bone); B(2, 1, 15, 5, 3.4, X.brown); });

export const B1 = {
  azure_blade: {
    // Dual Blades: the black and the teal blade cross twice, a double X.
    dual: {
      back: () => fade(0.2, () => { for (const an of [PI / 4, -PI / 4]) { slash(-52 * cos(an), -52 * sin(an) - 4, 52 * cos(an), 52 * sin(an) - 4, 8, 0.18, X.blue, X.blue, X.ice, 0.42); } }),
      front: () => { const g = so(0.02, HIT); F(1 - s(0.4, 0.6), () => { sword(-92 + 74 * g, -30 + 16 * g, 0.6, true); sword(-92 + 74 * g, 24 - 18 * g, -0.6, false); }); slash(-36, -36, 36, 30, 9, HIT, X.black, X.steel, X.steel); slash(-36, 30, 36, -36, 9, HIT + 0.07, X.ice, X.blue); contact(HIT + 0.04, 0, -4, 13); shards(HIT + 0.07, 12, 62); },
    },
    // Sonic Leap: one rising leap, the blade drawing a long teal wake up through the target.
    leap: {
      back: () => { const g = so(0.06, 0.3); F(1 - s(0.5, 0.8), () => swath((k) => [-100 + 108 * k, 22 - 62 * k * k], 22, max(0, g - 0.7), g, X.blue, X.ice, C[1], 16)); ripple(0.04, -92, 22, X.ice, 24); },
      front: () => { const g = so(0.06, 0.3); F(1 - s(0.5, 0.74), () => { sword(-100 + 108 * g, 22 - 62 * g * g, -0.9 * g, false, 1.15); sword(-116 + 100 * g, 26 - 54 * g * g, -0.7 * g, true, 0.8); }); contact(0.22, -4, -10, 14); shards(0.23, 9, 54, -10); },
    },
    // The Eclipse: sixteen comet strokes counted onto the target, then it breaks into polygons.
    eclipse: {
      back: () => { hush(up(0, 0.1, 0.5, 0.8)); ripple(0.52, 0, -4, X.ice, 60); },
      front: () => { for (let i = 0; i < 16; i++) { const an = i * 2.4, t0 = 0.04 + i * 0.026; needle(cos(an) * 66, -4 + sin(an) * 46, -cos(an) * 14, -4 - sin(an) * 10, t0); slash(cos(an) * 40, -4 + sin(an) * 30, -cos(an) * 16, -4 - sin(an) * 12, 4.5, t0, i % 2 ? X.ice : X.blue, i % 2 ? X.blue : X.black, WHITE, 0.1); } contact(0.5, 0, -4, 17); shards(0.5, 22, 76); },
    },
    // Descent: both blades fall point first from above.
    descent: {
      back: () => fade(0.24, () => { for (const d of [-1, 1]) slash(d * 30, -86, d * 4, 18, 12, 0.14, X.blue, X.blue, X.ice, 0.3); scar(0.24, -44, 44, 5); }),
      front: () => { const f = si(0.04, 0.24); F(1 - s(0.62, 0.86), () => { sword(-30 + 18 * f, -100 + 88 * f, 1.35, true, 1.3); sword(30 - 18 * f, -100 + 88 * f, PI - 1.35, false, 1.3); }); contact(0.24, 0, 4, 15); shards(0.25, 14, 66, 10); roll(0.25, 0, 8, 62, C[1], X.ice); },
    },
  },
  crimson_moon: {
    // Constant Resounding Slashes: three arcs of blade, each leaving a string of beads that bursts one by one.
    slashes: {
      back: () => { for (let i = 0; i < 3; i++) ripple(0.22 + i * 0.12, -20 + i * 20, -6, i % 2 ? X.gold : X.red, 34); },
      front: () => { for (let i = 0; i < 3; i++) { const t0 = 0.04 + i * 0.09, y = -24 + i * 18; arc(-4, y + 20, 46, 30, PI * 1.15, PI * 1.85, 8, t0, X.steel, X.black); F(1 - s(t0 + 0.12, t0 + 0.24), () => cleaver(-60 + 84 * so(t0, t0 + 0.14), y, u * 20)); for (let j = 0; j < 4; j++) { const x = -34 + j * 22, b = t0 + 0.12 + j * 0.06; if (u > t0 + 0.06 && u < b) { D(x, y, 3.4, X.black); D(x, y, 2, X.red); } burst(x, y, b, 11); } } },
    },
    // Flamboyant Kick: a flying heel with its wrapped shin, jewels and rings of sound.
    kick: {
      back: () => { for (let i = 0; i < 4; i++) ripple(HIT + i * 0.07, 6, -6, [X.red, X.gold][i % 2], 62); },
      front: () => { const f = si(0.02, HIT); F(1 - s(0.46, 0.66), () => W(-96 + 90 * f, -28 + 22 * f, 1.3, 0.25, () => { B(-34, -8, -6, 0, 11, X.black); B(-6, 0, 16, 2, 12, X.wine); for (let i = 0; i < 4; i++) L(-4 + i * 5, -4, -1 + i * 5, 7, X.bone); P([[14, -6], [30, -1], [32, 7], [14, 9]], X.skin); for (let i = 0; i < 3; i++) { D(-30 + i * 11, -14, 2.6, [X.red, X.blue, X.gold][i]); } })); contact(HIT, 4, -5, 14); for (let i = 0; i < 6; i++) burst(8 + cos(i * 1.1) * 30, -6 + sin(i * 1.1) * 22, HIT + i * 0.05, 9); thrown(HIT, 12, 0, 2.6, 70, (x, y, i, g) => star(x, y, 5 * (1 - g) + 1, g * 5, i % 2 ? X.gold : X.ice, 4, 0.3), { y: -6 }); },
    },
    // Flashy Finale: the chained pair wheels from his hand to the target, beads bursting the whole way.
    finale: {
      back: () => { hush(up(0.2, 0.3, 0.56, 0.8)); for (let i = 0; i < 5; i++) burst(-84 + i * 21, 4 + 12 * sin(i * 2), 0.06 + i * 0.045, 12); },
      front: () => { const f = so(0, 0.34), cx = -82 + 84 * f, an = u * 17; F(1 - s(0.6, 0.84), () => { const dx = cos(an) * 30, dy = sin(an) * 30; chain(cx - dx, -6 - dy, cx + dx, -6 + dy, 6); cleaver(cx + dx, -6 + dy, an + 1.4, 1.1); cleaver(cx - dx, -6 - dy, an + 4.5, 1.1); O(cx, -6, 34, 1.6, X.red, 0.8); }); contact(0.34, 2, -6, 17); for (let i = 0; i < 9; i++) { const g = i * 0.7; burst(cos(g * 3) * (8 + i * 5), -6 + sin(g * 3) * (6 + i * 3.4), 0.36 + i * 0.035, 15); } },
    },
  },
  flame_brawler: {
    // Fire Fist: the knuckled fist of fire, far bigger than a man, driven across the arena.
    hiken: {
      back: () => { const f = si(0.04, 0.24); F(1 - s(0.44, 0.7), () => { for (let i = 0; i < 10; i++) flame(-100 + i * 11 * f, 4 * sin(i * 2), 6 + i * 1.4 * f, u * 18 + i); }); ripple(0.24, 4, -6, X.gold, 58); },
      front: () => { const f = si(0.04, 0.24); F(1 - s(0.5, 0.78), () => fist(-84 + 80 * f + 14 * so(0.24, 0.5), -6, 0.9 + 0.75 * f)); contact(0.23, 6, -6, 18); spark(0.24, 6, -6, X.gold, X.orange, 14, 72); scar(0.26, -50, 40, 5); },
    },
    // Fire Pillar: a column of fire erupts under the target and throws his hat up with it.
    pillar: {
      back: () => { const g = so(HIT, 0.32); F(1 - s(0.6, 0.9), () => { E(0, 24, 40 * so(0.02, HIT), 7, X.wine); if (g > 0) for (const [w, c] of [[30, X.wine], [23, X.orange], [13, X.gold]]) { const V = []; for (let i = 0; i <= 8; i++) V.push([-w * (1 - i * 0.07) + 5 * sin(u * 30 + i * 1.9), 25 - i * 11 * g]); for (let i = 8; i >= 0; i--) V.push([w * (1 - i * 0.07) + 5 * sin(u * 30 + i * 2.3), 25 - i * 11 * g]); P(V, c, 0.95); } }); },
      front: () => { const g = so(HIT, 0.4); F(1 - s(0.66, 0.92), () => { for (const d of [-1, 1]) for (let i = 0; i < 3; i++) flame(d * (20 + i * 9), 20 - 8 * sin(u * 14 + i * d), 8 - i * 1.6, u * 25 + i); }); if (u > HIT) F(1 - s(0.76, 0.96), () => hat(0, -18 - 36 * g, 0.9)); contact(HIT, 0, 16, 15); spark(HIT, 0, -2, X.gold, X.orange); },
    },
    // Heat Haze: the air shivers in burning ripples and a small sun drags its tail through them.
    haze: {
      back: () => { F(up(0, 0.14, 0.64, 0.92), () => { for (let j = 0; j < 7; j++) { const x = -42 + j * 14; let p0 = [x, 24]; for (let k = 1; k <= 6; k++) { const n = [x + 6 * sin(k * 1.7 + u * 26 + j), 24 - k * 11]; B(...p0, ...n, 3.6 - k * 0.4, j % 2 ? X.orange : X.gold, 0.8); p0 = n; } } }); },
      front: () => { const f = si(0.06, 0.3), x = -90 + 92 * f, y = -46 + 40 * f; F(1 - s(0.46, 0.66), () => { for (let i = 6; i > 0; i--) D(x - i * 9 * f, y - i * 4.5 * f, 11 - i * 1.3, i % 2 ? X.orange : X.wine, 0.8); sun(x, y, 9, u * 7); }); contact(0.3, 2, -6, 14); for (let i = 0; i < 5; i++) flame(cos(i * 1.3) * 26, -4 + sin(i * 2.1) * 18, 11 * up(0.3, 0.36, 0.5, 0.8), u * 20 + i); },
    },
  },
  steel_vanguard: {
    // Arm Cannon: the iron forearm opens its muzzle and coughs smoke and a ball of shot.
    cannon: {
      back: () => { F(1 - s(0.6, 0.94), () => { for (let i = 0; i < 6; i++) { const g = s(HIT + i * 0.03, 0.8); if (g > 0) puff(-58 + i * 7 - 16 * g, -8 + (i % 2 ? -12 : 10) * g - 5 * g, 4 + 10 * g, X.iron, X.steel); } }); },
      front: () => { F(1 - s(0.62, 0.86), () => W(-84 - 8 * up(0.1, 0.13, 0.16, 0.34), -2, 1.3, 0, () => { B(-22, 6, -2, 2, 12, X.black); R(-4, -7, 24, 15, X.black); R(-2, -5, 21, 11, X.iron); for (let i = 0; i < 3; i++) B(1 + i * 6, -6, 1 + i * 6, 6, 2, X.steel); E(20, 0.5, 4, 8, X.black); for (let i = 0; i < 4; i++) B(-12 + i * 2, -2 - i, -8 + i * 2, -10 - i, 2.4, X.steel); })); const f = si(0.11, HIT + 0.04); if (f > 0 && f < 1) { const x = -52 + 56 * f; B(x - 26, -2, x, -2, 7, X.orange); D(x, -2, 8, X.black); D(x - 2, -4, 3, X.steel); } if (u > 0.11 && u < 0.2) star(-52, -1, 20, u * 30, X.gold, 8, 0.4); contact(HIT + 0.04, 4, -4, 16); stones(HIT + 0.04, 4, 12); spark(HIT + 0.04, 4, -4, X.orange, X.steel, 12, 66); },
    },
    // Hundred-Man Slayer: the slab whips back and forth through a crowd of blades, and they break.
    hundred: {
      back: () => { for (let i = 0; i < 9; i++) { const x = -52 + i * 13, t0 = 0.12 + i * 0.035, g = s(t0, t0 + 0.4); if (g < 1) F(1 - g, () => W(x + (x > 0 ? 24 : -24) * g, 14 - 44 * g * (1 - g * 0.5), 1, -PI / 2 + g * (i % 2 ? 4 : -4), () => { B(-12, 0, 12, 0, 3.4, X.steel); B(-6, -5, -6, 5, 2.4, X.brown); })); } },
      front: () => { for (let i = 0; i < 3; i++) { const t0 = 0.05 + i * 0.13, d = i % 2 ? -1 : 1, g = so(t0, t0 + 0.12); if (u >= t0 && u < t0 + 0.14) slab(0, -6 + (i - 1) * 10, (d > 0 ? PI : 0) + d * 2.4 * g - d * 1.2, 1.15); arc(0, -6 + (i - 1) * 10, 52, 17, d > 0 ? PI : 0, d > 0 ? PI + 2.9 : -2.9, 11, t0, X.iron, X.black, X.steel, 0.16); contact(t0 + 0.07, d * 6, -6, 11); } gore(0.18); stones(0.3, 0); },
    },
    // Repeater Crossbow: the crank turns and bolt after bolt drives home.
    crossbow: {
      back: () => fade(0.3, () => { for (let i = 0; i < 4; i++) { const y = -22 + i * 13; L(-70, y, -40, y, X.steel, 0.6); } }),
      front: () => { F(1 - s(0.66, 0.88), () => W(-82, -2, 1.2, 0, () => { B(-18, 3, 14, 0, 7, X.brown); B(10, -18, 14, 0, 5, X.black); B(14, 0, 10, 18, 5, X.black); L(10, -18, -4, 0, X.bone); L(-4, 0, 10, 18, X.bone); R(-10, -10, 14, 8, X.iron); O(-6, 8, 5, 2, X.steel); B(-6, 8, -6 + 6 * cos(u * 40), 8 + 6 * sin(u * 40), 2, X.steel); })); for (let i = 0; i < 9; i++) { const t0 = 0.05 + i * 0.045, f = s(t0, t0 + 0.11), y = ((i * 0.618) % 1 - 0.5) * 38; if (f <= 0) continue; const x = -64 + 68 * f - (f >= 1 ? (i % 3) * 5 : 0); F(f < 1 ? 1 : 1 - s(0.7, 0.92), () => { B(x - 17, y - 2, x, y - 2, 3, X.brown); P([[x + 7, y - 2], [x - 1, y - 6], [x - 1, y + 2]], X.steel); P([[x - 17, y - 2], [x - 23, y - 7], [x - 20, y - 2], [x - 23, y + 3]], X.red); }); if (f >= 1 && u < t0 + 0.2) star(x + 4, y - 2, 8, i, X.bone, 4, 0.25); } gore(0.3); },
    },
    // Berserker Drop: the slab comes straight down and ploughs the floor open.
    drop: {
      back: () => { hush(up(0, 0.08, 0.4, 0.7)); fade(0.22, () => { scar(0.22, -78, 58, 9); for (let i = 0; i < 6; i++) { const x = -60 + i * 22; P([[x - 6, 25], [x - 1, 25 - 13 * so(0.22, 0.34) * (1 - i % 2 * 0.4)], [x + 7, 25]], i % 2 ? X.iron : X.black); } }); },
      front: () => { const f = si(0.05, 0.22); F(1 - s(0.66, 0.9), () => slab(0, -92 + 82 * f, PI / 2 + 0.6 * (1 - f), 1.45)); if (f < 1) for (const d of [-1, 1]) L(d * 18, -90 + 60 * f, d * 18, -50 + 60 * f, X.steel); contact(0.22, 0, 14, 19); stones(0.22, 0, 18); gore(0.24, 0); roll(0.24, 0, 10, 84, X.iron, X.steel); },
    },
  },
  lunar_samurai: {
    // Pearl Flower Moongazing: a flower of moons opens ring by ring, each pearl with its crescent.
    pearl: {
      back: () => { hush(up(0, 0.1, 0.5, 0.8), 70); fade(0.1, () => moon(0, -18, 30 * so(0.1, 0.3), -0.7, true)); },
      front: () => { for (let k = 0; k < 2; k++) for (let i = 0; i < 6 + k * 4; i++) { const t0 = 0.06 + k * 0.14 + i * 0.008, g = so(t0, t0 + 0.2), an = i / (6 + k * 4) * TAU + k, d = (18 + k * 20) * g; if (g <= 0) continue; F(1 - s(0.6, 0.9), () => { const x = cos(an) * d, y = -4 + sin(an) * d * 0.75; moon(x, y, 7 + k, an, false); D(x - cos(an) * 6, y - sin(an) * 6, 2, X.bone); }); } contact(HIT, 0, -4, 13); spark(0.34, 0, -4, X.bone, C[3], 12, 60); },
    },
    // Moonbow Half Moon: blade-bows stacked overhead shed rows of little moons downward.
    halfmoon: {
      back: () => { for (let i = 0; i < 3; i++) arc(0, 18, 58 - i * 13, 66 - i * 15, PI, TAU, 7 - i, 0.04 + i * 0.05, i % 2 ? X.purple : C[2], X.black, X.bone, 0.5); },
      front: () => { for (let i = 0; i < 10; i++) { const t0 = 0.14 + i * 0.03, f = si(t0, t0 + 0.2), x = -50 + ((i * 0.618) % 1) * 100; if (f > 0 && f < 1) moon(x, -58 + 80 * f, 6 + (i % 3) * 2, PI / 2, i % 3 === 0); else if (f >= 1) { const l = s(t0 + 0.2, t0 + 0.4); if (l < 1) F(1 - l, () => { moon(x, 21, 5, -PI / 2, false); E(x, 25, 4 + 10 * l, 2, C[3]); }); } } contact(0.34, 0, -4, 14); },
    },
    // Tenman Crescent Moon: the flesh blade grows branches with eyes, every tip throwing a crescent.
    tenman: {
      back: () => { hush(up(0, 0.12, 0.6, 0.9)); fade(0.04, () => { const g = so(0.04, 0.22); const tips = [[-2.2, 46], [-1.2, 54], [-0.4, 46], [-2.9, 40], [0.2, 36]]; for (const [an, len] of tips) { const [x1, y1] = at(-20, 22, an, len * 1.2 * g); B(-20, 22, x1, y1, 7, X.black); B(-20, 22, x1, y1, 3.6, X.wine); eye(-20 + (x1 + 20) * 0.6, 22 + (y1 - 22) * 0.6); } }); },
      front: () => { [[-2.2, 46], [-1.2, 54], [-0.4, 46], [-2.9, 40], [0.2, 36]].forEach(([an, len], i) => { const [x1, y1] = at(-20, 22, an, len * 1.2), g = so(0.2 + i * 0.04, 0.4 + i * 0.04); if (g > 0) F(1 - s(0.6, 0.86), () => moon(x1 + (6 - x1) * g, y1 + (-4 - y1) * g, 12 + 8 * g, u * 18 + i, i % 2 === 0)); }); contact(0.4, 0, -4, 17); for (let i = 0; i < 8; i++) { const g = s(0.42 + i * 0.012, 0.8); if (g > 0 && g < 1) F(1 - g, () => moon(cos(i * 0.8) * 62 * g, -4 + sin(i * 0.8) * 46 * g, 7, i * 0.8, false)); } },
    },
  },
  solar_flux: {
    // Pride Flare: the sun on his open palm swells and the floor cracks into lava.
    flare: {
      back: () => { fade(0.16, () => { for (let i = 0; i < 7; i++) { const x = -48 + i * 16; Z(0, 25, x, 22 + (i % 2) * 8, 5, i + 3, so(0.16, 0.32), X.orange); } E(0, 25, 36 * so(0.16, 0.34), 5, X.orange); E(0, 25, 20 * so(0.16, 0.34), 3, X.gold); }); },
      front: () => { const g = so(0.02, 0.2), f = si(0.18, 0.34); F(1 - s(0.3, 0.42), () => { W(-72, 8, 1.3, -0.2, () => hand(0, 0, 1)); }); F(1 - s(0.66, 0.9), () => sun(-66 + 68 * f, -10 + 2 * f, 5 + 8 * g + 12 * f, u * 5)); contact(0.34, 2, -8, 18); ripple(0.34, 2, -8, X.gold, 56); },
    },
    // Divine Sword Escanor: the bare hand falls as a blade of sunlight.
    divine: {
      back: () => { hush(up(0, 0.1, 0.4, 0.7)); fade(0.2, () => { B(-6, -86, 6, 25, 20 * (1 - s(0.3, 0.7)), X.gold, 0.8); }); sun(-46, -52, 10 * up(0, 0.1, 0.6, 0.9), u * 4); },
      front: () => { const f = si(0.08, 0.24), an = -2.3 + 2.9 * f; F(1 - s(0.4, 0.62), () => W(-40, 14, 1, an, () => { P([[10, -5], [72, -8], [92, 0], [72, 8], [10, 5]], X.orange); P([[10, -3], [70, -4], [84, 0], [70, 4], [10, 3]], X.gold); B(12, 0, 72, 0, 2.6, WHITE); D(6, 0, 8, X.skin); for (let i = 0; i < 4; i++) B(8, -6 + i * 4, 20, -6 + i * 4, 3, X.skin); })); slash(-22, -58, 26, 26, 16, 0.2, X.gold, X.orange); contact(0.24, 4, -4, 17); spark(0.25, 4, -4, X.gold, X.orange, 14, 70); scar(0.25, -30, 48, 5); },
    },
    // Sunshine: the noon sun rises behind him and lays a broad wedge of light on the target.
    sunshine: {
      back: () => { const g = so(0.04, 0.2); F(1 - s(0.66, 0.94), () => { sun(-72, -30, 17 * g, u * 3); const w = so(0.18, 0.3); if (w > 0) { P([[-70, -30], [-70 + 130 * w, -34 + 8 * w], [-70 + 118 * w, -30 + 58 * w]], X.gold, 0.55); for (const k of [0.25, 0.5, 0.75]) B(-70, -30, -70 + 128 * w, -34 + 66 * k * w, 3, WHITE, 0.8); } }); },
      front: () => { contact(0.3, 0, -4, 15); thrown(0.3, 14, -PI / 2, 2.4, 40, (x, y, i, g) => star(x, y, 4.5 * (1 - g) + 1, g * 3, i % 2 ? X.gold : WHITE, 4, 0.3), { fall: -20 }); ripple(0.32, 0, -4, X.gold, 50); },
    },
    // The One: the man himself grows to fill the sky at noon and drops one open hand.
    theOne: {
      back: () => { hush(up(0, 0.1, 0.6, 0.9)); const g = so(0, 0.22); F(1 - s(0.64, 0.9), () => W(-30, 26, 0.5 + 0.7 * g, 0, () => { sun(0, -62, 16, u * 3); P([[-12, 0], [-9, -22], [-30, -44], [-22, -56], [-8, -54], [-7, -62], [7, -62], [8, -54], [22, -56], [30, -44], [9, -22], [12, 0]], X.orange); D(0, -64, 9, X.orange); P([[-8, -68], [-2, -78], [1, -71], [6, -77], [8, -68]], X.gold); B(-7, -62, -2, -61, 2, X.gold); B(7, -62, 2, -61, 2, X.gold); })); },
      front: () => { const f = si(0.2, 0.32); if (u > 0.14) F(1 - s(0.5, 0.72), () => W(-28 + 30 * f, -62 + 56 * f, 1.5, 1.3, () => hand(0, 0, 1))); contact(0.32, 2, -4, 19); roll(0.33, 0, 10, 80, X.orange, X.gold); ripple(0.32, 2, 8, X.gold, 62); },
    },
  },
  emerald_saber: {
    // Claws-Purifying Wind: two rakes of four, crossing from above.
    claws: {
      back: () => { fade(HIT, () => { for (let i = 0; i < 6; i++) puff((i - 2.5) * 17, 22, 5 + 6 * so(HIT, 0.6), X.black, C[1]); }); },
      front: () => { claw(0, -6, 2.15, 44, 0.06); claw(0, -6, 0.99, 44, 0.19); contact(0.12, 0, -6, 13); spark(0.24, 0, -6, C[3], X.bone, 14, 66); },
    },
    // Black Wind Mountain Mist: a mountain of black wind heaves up round the target.
    mist: {
      back: () => { const g = so(0.04, 0.3); F(1 - s(0.64, 0.94), () => { P([[-62, 26], [-32, 26 - 44 * g], [-16, 26 - 34 * g], [2, 26 - 70 * g], [20, 26 - 40 * g], [34, 26 - 50 * g], [62, 26]], X.black, 0.9); for (let i = 0; i < 4; i++) arc(0, 16 - i * 15, 44 - i * 9, 9, -0.2 + i, PI * 1.5 + i, 5, 0.08 + i * 0.05, C[2], C[0], X.bone, 0.45); }); },
      front: () => { for (let i = 0; i < 4; i++) slash(-34 + i * 20, 24, -14 + i * 20, -34 - (i % 2) * 12, 6, 0.14 + i * 0.04, C[2]); contact(0.24, 0, -6, 13); for (let i = 0; i < 8; i++) { const g = s(0.1 + i * 0.03, 0.8); if (g > 0 && g < 1) F(1 - g, () => puff((i - 3.5) * 14 * (0.6 + g), 18 - 34 * g, 4 + 5 * g, X.black, C[2])); } },
    },
    // Idle Wind: the air itself splits into ragged cross scars.
    scars: {
      back: () => fade(0.14, () => { for (let i = 0; i < 4; i++) { const an = i * PI / 2 + 0.5; O(cos(an) * 34, -6 + sin(an) * 26, 9 * so(0.14 + i * 0.04, 0.4), 1.6, C[2], 0.7); } }),
      front: () => { [[0, -6, 27], [-32, -26, 15], [34, 8, 17], [28, -34, 12]].forEach(([x, y, r], i) => { const t0 = 0.05 + i * 0.08; for (const an of [0.75, -0.75]) { slash(x - cos(an) * r, y - sin(an) * r, x + cos(an) * r, y + sin(an) * r, r * 0.26 + 2, t0, C[2], X.black, X.bone, 0.4); if (u > t0 + 0.05) F(1 - s(t0 + 0.4, t0 + 0.6), () => { for (let j = -1; j <= 1; j++) { const k = j * 0.55; L(x + cos(an) * r * k, y + sin(an) * r * k, x + cos(an) * r * k - sin(an) * 7, y + sin(an) * r * k + cos(an) * 7, X.bone); } }); } contact(t0 + 0.04, x, y, r * 0.3); }); },
    },
  },
  thunder_ronin: {
    // Thunderclap and Flash: one crooked line, then the click of the sheath, and only then the noise.
    oneFlash: {
      back: () => { hush(up(0, 0.08, 0.4, 0.66)); ripple(0.34, 0, -4, X.gold, 66); },
      front: () => { const g = so(0.1, 0.17); F(1 - s(0.34, 0.56), () => { if (g > 0) { const V = [[-92, -2], [-44, -12], [-30, 4], [8, -12], [22, 2], [66, -8]], n = (V.length - 1) * g; for (let i = 0; i < n; i++) { const k = min(1, n - i), [x0, y0] = V[i], [x1, y1] = V[i + 1], x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; B(x0, y0, x, y, 11, C[0]); B(x0, y0, x, y, 7, X.gold); B(x0, y0, x, y, 2.4, WHITE); } } }); sheath(0.28, 46, 4); contact(0.36, 0, -6, 18); if (u > 0.36) F(1 - s(0.5, 0.74), () => { for (let i = 0; i < 6; i++) bolt(0, -6, cos(i * 1.05) * 40, -6 + sin(i * 1.05) * 30, i + 9, so(0.36, 0.44)); }); },
    },
    // Eightfold: eight broken straight runs fence the target in.
    eight: {
      back: () => fade(0.44, () => { const V = Array.from({ length: 8 }, (_, i) => at(0, -4, i * TAU / 8, 44)); for (let i = 0; i < 8; i++) D(...V[i], 3 * (1 - s(0.5, 0.9)), WHITE); }),
      front: () => { for (let i = 0; i < 8; i++) { const t0 = 0.04 + i * 0.036, p0 = at(0, -4, i * 3 * TAU / 8, 46), p1 = at(0, -4, (i + 1) * 3 * TAU / 8, 46); if (u > t0 && u < t0 + 0.42) F(1 - s(t0 + 0.26, t0 + 0.42), () => { const g = so(t0, t0 + 0.05), x = p0[0] + (p1[0] - p0[0]) * g, y = p0[1] + (p1[1] - p0[1]) * g; B(...p0, x, y, 8, C[0]); B(...p0, x, y, 4.6, X.gold); L(...p0, x, y, WHITE); star(...p0, 8, i, X.gold, 4, 0.25); }); } sheath(0.46); contact(0.5, 0, -4, 17); spark(0.5, 0, -4, X.gold, WHITE, 12, 64); },
    },
    // Rice Spirit: arcs of lightning loop like bowed ears of rice and wheel round the target.
    rice: {
      back: () => { for (let i = 0; i < 2; i++) arc(0, 2 - i * 14, 46 - i * 8, 17 - i * 3, i * 2.6, i * 2.6 + TAU * 0.92, 6, 0.04 + i * 0.08, X.gold, C[0], WHITE, 0.46); },
      front: () => { for (let i = 0; i < 5; i++) { const x = -44 + i * 22, t0 = 0.12 + i * 0.045, g = so(t0, t0 + 0.14); if (g <= 0) continue; F(1 - s(0.62, 0.9), () => { const tx = x + 10 * g, ty = 24 - 42 * g; B(x, 25, x + 2, 25 - 30 * g, 2.6, X.gold); B(x + 2, 25 - 30 * g, tx, ty, 2.4, X.gold); for (let j = 0; j < 4; j++) { const k = j / 4; E(tx - 2 - k * 6 + (j % 2) * 5, ty + j * 5, 2.4, 3.6, j % 2 ? WHITE : X.gold); } }); } contact(HIT + 0.08, 0, -4, 14); for (let i = 0; i < 4; i++) bolt((i - 1.5) * 24, -34, (i - 1.5) * 9, -4, i + 21, up(0.2, 0.28, 0.34, 0.5)); },
    },
    // Heat Lightning: the bolt leaps upward off the floor, a blade drawn from below.
    rising: {
      back: () => { fade(0.1, () => { E(-8, 25, 42 * so(0.1, 0.3), 6, C[1]); }); hush(up(0.1, 0.18, 0.4, 0.7)); },
      front: () => { const g = so(0.1, 0.22); F(1 - s(0.46, 0.7), () => { if (g > 0) for (let i = 0; i < 3; i++) { const x = -20 + i * 20; bolt(x - 18, 25, x - 18 + 30 * g, 25 - (60 + (i % 2) * 24) * g, i * 7 + 2, 1); } }); arc(-30, 22, 58, 58, 0.2, -1.5, 9, 0.12, X.gold, C[0]); sheath(0.4, -52, 16); contact(0.2, 4, -8, 16); spark(0.21, 4, -10, X.gold, WHITE, 14, 70); },
    },
  },
  void_reaper: {
    // Soul Resonance: the two souls beat together and the wave doubles outward.
    resonance: {
      back: () => { for (let i = 0; i < 3; i++) { ripple(HIT + i * 0.11, -18, -8, X.purple, 52); ripple(HIT + i * 0.11 + 0.04, 18, -8, X.ice, 52); } },
      front: () => { const g = so(0.02, HIT); F(1 - s(0.66, 0.9), () => { const d = 54 - 40 * g, b = 1 + 0.18 * sin(u * 30); soul(-d, -8, 11 * b); soul(d, -8, 9 * b); let p0 = [-d, -8]; for (let i = 1; i <= 14; i++) { const n = [-d + 2 * d * i / 14, -8 + (i % 2 ? -1 : 1) * 10 * sin(PI * i / 14) * sin(u * 24)]; B(...p0, ...n, 2.6, WHITE); p0 = n; } }); scythe(0, 8, 0.2, 0.7 * up(0.1, 0.24, 0.6, 0.86)); contact(0.34, 0, -8, 17); },
    },
    // Genie Hunter: the scythe is flung spinning, its eye open, and comes back.
    genie: {
      back: () => { fade(0.14, () => { O(-2, -6, 34 * so(0.14, 0.3), 3, X.purple, 0.8); }); },
      front: () => { const f = so(0.02, 0.24), b = si(0.42, 0.8), x = -88 + 90 * f - 88 * b, y = -6 - 26 * sin(PI * f) + 24 * b * (1 - b) * 4; F(1 - s(0.76, 0.94), () => { for (let i = 1; i < 4; i++) F(0.3 - i * 0.06, () => scythe(x - i * 9 * (1 - b * 2), y, u * 26 - i * 0.9, 0.85)); scythe(x, y, u * 26, 0.95); }); if (u > 0.2 && u < 0.5) arc(0, -6, 32, 30, u * 14, u * 14 + 4, 7, 0.2, X.red, X.black); contact(0.23, 2, -6, 14); spark(0.25, 2, -6, X.red, X.purple, 14, 64); },
    },
    // Grigori Soul Wings: feathered soul-wings open wide behind her scythe.
    soulWings: {
      back: () => { hush(up(0, 0.12, 0.6, 0.9)); F(1 - s(0.66, 0.94), () => wings(so(0.04, 0.24), -8, 66)); },
      front: () => { const f = si(0.2, 0.32); F(1 - s(0.56, 0.8), () => { scythe(-10 + 6 * f, -6, -0.9 + 2.3 * f, 1.2); soul(-34, -30, 7); }); slash(-40, -36, 34, 20, 13, 0.27, X.red, X.black); contact(0.31, 2, -6, 16); thrown(0.32, 10, -PI / 2, TAU, 56, (x, y, i, g) => petal(x, y, i + g * 6, 9, 2.8, i % 2 ? X.ice : X.purple, WHITE), { y: -6, fall: 34 }); },
    },
  },
  aurora_valkyrie: {
    // Linear: the first technique, one straight needle from the hilt through the target.
    linear: {
      back: () => { fade(0.2, () => { for (let i = 0; i < 3; i++) O(10 + i * 14, -8, (16 - i * 4) * so(0.2 + i * 0.03, 0.34 + i * 0.03), 1.8, i % 2 ? X.ice : X.pink); }); },
      front: () => { const f = si(0.08, HIT + 0.02); F(1 - s(0.4, 0.6), () => rapier(-52 + 56 * f, -8)); needle(-96, -8, 68, -8, HIT - 0.04); needle(-70, -14, 20, -14, HIT - 0.02); needle(-70, -2, 20, -2, HIT); contact(HIT + 0.02, 6, -8, 15); cross(36, -8, 13, HIT + 0.08); spark(HIT + 0.04, 6, -8, X.ice, X.pink, 10, 60); },
    },
    // Flashing Penetrator: a whole charge, a comet in a cloak of light.
    penetrator: {
      back: () => { const f = si(0.04, 0.28); F(1 - s(0.42, 0.7), () => { swath((k) => [-116 + 118 * f * k, -6], 40, 0.2, 1, X.purple, X.pink, C[0], 12); swath((k) => [-106 + 108 * f * k, -6], 20, 0.3, 1, X.ice, WHITE, X.blue, 10); }); ripple(0.28, 6, -6, X.ice, 58); },
      front: () => { const f = si(0.04, 0.28), x = -92 + 98 * f; F(1 - s(0.36, 0.56), () => { rapier(x + 14, -6); for (const d of [-1, 1]) L(x + 20, -6, x - 26, -6 + d * 24, WHITE); }); contact(0.28, 6, -6, 19); cross(8, -6, 26, 0.34); thrown(0.29, 16, 0, 1.8, 92, (px, py, i, g) => star(px, py, 4 * (1 - g) + 1, g * 4, i % 2 ? X.pink : X.ice, 4, 0.3), { y: -6 }); },
    },
    // Star Splash: eight thrusts, each mark left standing until they make a star.
    splash: {
      back: () => fade(0.48, () => { const V = Array.from({ length: 8 }, (_, i) => at(4, -8, i * 3 * TAU / 8, 27)); for (let i = 0; i < 8; i++) L(...V[i], ...V[(i + 1) % 8], X.pink); }),
      front: () => { for (let i = 0; i < 8; i++) { const [x, y] = at(4, -8, i * 3 * TAU / 8, 27), t0 = 0.04 + i * 0.048; needle(-78, y - 6 + (i % 3) * 6, x, y, t0); if (u > t0 + 0.04) F(1 - s(0.66, 0.92), () => { star(x, y, 6, i, X.pink, 4, 0.25); D(x, y, 2, WHITE); }); dot(x, y, 12, t0 + 0.04); } F(1 - s(0.4, 0.56), () => rapier(-50 + 6 * sin(u * 80), -8)); cross(4, -8, 30, 0.46); contact(0.46, 4, -8, 15); },
    },
    // Rapier Comet: the point drops out of the sky with its star tail.
    comet: {
      back: () => { const f = si(0.04, 0.26); F(1 - s(0.4, 0.66), () => swath((k) => [-70 + 72 * f * k, -96 + 90 * f * k], 24, 0.25, 1, X.purple, X.ice, C[0], 12)); fade(0.26, () => scar(0.26, -34, 40, 4)); },
      front: () => { const f = si(0.04, 0.26); F(1 - s(0.46, 0.66), () => rapier(-64 + 70 * f, -88 + 84 * f, 0.9)); thrown(0.04, 10, -2.3, 0.7, 44, (x, y, i, g) => star(x, y, 5 * (1 - g) + 1, g * 4, i % 2 ? X.ice : X.pink, 5, 0.42), { x: -20, y: -34, fall: 0 }); contact(0.26, 6, -2, 18); cross(6, -2, 24, 0.3); roll(0.28, 0, 7, 64, X.purple, X.pink); spark(0.27, 6, -4, X.ice, X.pink, 12, 62); },
    },
  },
  spiral_ninja: {
    // Flying Thunder God: one marked kunai thrown past the target, and he is there before it lands.
    raijin: {
      back: () => { fade(0.3, () => { for (let i = 0; i < 3; i++) L(-90 + i * 8, -18 + i * 12, 10, -18 + i * 12, X.gold, 0.5); }); },
      front: () => { const f = s(0.02, 0.2), x = -86 + 96 * f; F(1 - s(0.72, 0.92), () => kunai(x, -16 + 30 * si(0.2, 0.34), 0.1 + 1.5 * si(0.2, 0.34), 1.5)); flash(-90, 2, 2, -12, 0.2); F(up(0.22, 0.26, 0.5, 0.66), () => swirl(-2, -6, 14, u * 30)); contact(0.28, -4, -6, 16); thrown(0.28, 12, 0, 6.2, 52, (px, py, i) => R(px, py, 3, 7, i % 2 ? X.gold : X.bone), { x: -4, y: -6 }); },
    },
    // Kunai Barrage: a fan of three-pronged kunai stakes the floor round the target.
    barrage: {
      back: () => { fade(0.3, () => { for (let i = 0; i < 8; i++) { const x = -56 + i * 16; E(x, 25, 6 * so(0.3, 0.46), 2, X.gold, 0.8); } }); },
      front: () => { for (let i = 0; i < 8; i++) { const t0 = 0.04 + i * 0.035, f = si(t0, t0 + 0.15), x1 = -56 + i * 16, x = -92 + (x1 + 92) * f, y = -30 - 20 * sin(PI * f) + 46 * f * f; if (f > 0) F(1 - s(0.72, 0.92), () => kunai(x, y, f < 1 ? -0.7 + 2.3 * f : PI / 2 + (i % 2 ? 0.2 : -0.2), 1.1)); if (f >= 1 && u < t0 + 0.24) star(x1, 18, 9, i, X.gold, 4, 0.22); } for (let i = 0; i < 4; i++) flash(-56 + i * 32, 14, -56 + (i + 1) * 32 - 16, -10, 0.42 + i * 0.05); contact(0.46, 0, -6, 14); },
    },
    // Flying Raijin Slash: from mark to mark, a cut at every arrival.
    raijinSlash: {
      back: () => { fade(0.06, () => { for (const [x, y] of [[-40, -30], [40, -34], [44, 14], [-42, 16]]) kunai(x, y, Math.atan2(-6 - y, -x), 1); }); },
      front: () => { const V = [[-40, -30], [44, 14], [40, -34], [-42, 16], [-40, -30]]; for (let i = 0; i < 4; i++) { const t0 = 0.08 + i * 0.09; flash(...V[i], ...V[i + 1], t0); const [x, y] = V[i + 1]; slash(-x * 0.6, -6 - (y + 6) * 0.6, x * 0.6, -6 + (y + 6) * 0.6, 8, t0 + 0.03, X.gold, X.blue, WHITE, 0.2); contact(t0 + 0.06, 0, -6, 9); } swirl(0, -6, 15 * up(0.42, 0.48, 0.62, 0.82), u * 34); },
    },
    // Space-Time Barrier: a square frame folds space in front of the target and swallows the blow.
    barrier: {
      back: () => { const g = so(0.04, 0.2); F(1 - s(0.64, 0.92), () => { for (let i = 0; i < 3; i++) W(0, -6, g * (1 - i * 0.26), i * 0.3 + u * 2.2, () => { for (let j = 0; j < 4; j++) W(0, 0, 1, j * PI / 2, () => { B(-36, -36, 36, -36, 5, i % 2 ? X.blue : X.gold); L(-34, -36, 34, -36, WHITE); }); }); }); },
      front: () => { fade(0.08, () => { for (const [x, y] of [[-40, -46], [40, -46], [40, 34], [-40, 34]]) { const g = so(0.04, 0.2); kunai(x * g, -6 + (y + 6) * g, Math.atan2(-6 - y, -x), 1); } }); F(up(0.16, 0.24, 0.44, 0.62), () => swirl(0, -6, 17, -u * 26)); contact(0.44, 0, -6, 17); ripple(0.46, 0, -6, X.gold, 58); spark(0.46, 0, -6, X.gold, X.ice, 14, 64); },
    },
  },
  ki_master: {
    // Galick Gun: hands together at his side, a violet column twisting across.
    galick: {
      back: () => { rocks(0.08); },
      front: () => { const g = so(0.02, 0.14), f = so(0.14, 0.24), w = 1 - s(0.42, 0.66); F(1 - s(0.56, 0.74), () => { hand(-82, -6, -1, 1.2); hand(-82, 8, 1, 1.2); }); if (u < 0.16) ki(-70, 1, 3 + 8 * g); else if (w > 0) { beam(-70, 1, -70 + 118 * f, 1 - 6 * f, 15 * w); for (let i = 0; i < 16; i++) { const k = i / 16; if (k < f) D(-70 + 118 * k, 1 - 6 * k + sin(k * 16 - u * 40) * 13 * w, 3, X.purple); } } contact(0.24, 2, -4, 18); ripple(0.25, 4, -4, X.purple, 56); spark(0.25, 4, -4, X.gold, X.purple, 12, 66); },
    },
    // Pride Kick: the white-tipped boot drives up under the target.
    prideKick: {
      back: () => { fade(HIT, () => { for (let i = 0; i < 5; i++) Z((i - 2) * 6, 8, (i - 2) * 24, 24, 5, i + 5, 1, X.purple); }); rocks(HIT, 10); },
      front: () => { const f = si(0.02, HIT); F(1 - s(0.46, 0.66), () => W(-70 + 62 * f, 32 - 30 * f, 1.4, -0.55, () => { B(-34, 4, -8, 0, 12, X.blue); B(-8, 0, 12, -1, 12, X.bone); P([[10, -7], [24, -4], [26, 5], [10, 5]], X.bone); P([[18, -5], [25, -3], [26, 4], [18, 4]], X.gold); })); arc(-34, 34, 46, 48, -2.2, -0.35, 8, 0.08, X.purple, X.black, X.gold); contact(HIT, 0, -2, 17); beam(0, -4, 4, -4 - 62 * so(HIT, 0.34), 12 * up(HIT, 0.2, 0.36, 0.56)); },
    },
    // Final Impact: a fist buried in the target, then the blast at no distance at all.
    impact: {
      back: () => { const g = so(0.36, 0.5); F(1 - s(0.62, 0.9), () => { if (g > 0) { for (let i = 0; i < 14; i++) { const an = i * TAU / 14; P([at(0, -4, an - 0.14, 14), at(0, -4, an, 66 * g * (0.7 + 0.3 * h(i))), at(0, -4, an + 0.14, 14)], i % 2 ? X.purple : X.gold); } } }); rocks(0.34); },
      front: () => { const f = si(0.02, HIT); F(1 - s(0.3, 0.4), () => W(-84 + 72 * f, -4, 1.4, 0, () => { B(-28, 2, -2, 0, 10, X.blue); D(4, 0, 9, X.bone); for (let i = 0; i < 3; i++) L(7, -5 + i * 5, 13, -5 + i * 5, X.iron); })); contact(HIT, -4, -4, 11); if (u > 0.2) F(1 - s(0.6, 0.86), () => ki(-4, -4, 4 + 20 * so(0.2, 0.36))); contact(0.36, 0, -4, 20); ripple(0.38, 0, -4, X.gold, 64); },
    },
    // Consecutive Energy Blast: two palms pumping, ball after ball, each popping on the target.
    volley: {
      back: () => { fade(0.3, () => { for (let i = 0; i < 6; i++) puff((i - 2.5) * 15, 20 - (i % 2) * 6, 4 + 8 * so(0.3, 0.7), X.iron, X.steel); }); },
      front: () => { F(1 - s(0.64, 0.82), () => { for (const d of [-1, 1]) hand(-84 + 7 * max(0, sin(u * 62 * 1 + (d > 0 ? PI : 0))), d * 11 - 2, d, 1.1); }); for (let i = 0; i < 14; i++) { const t0 = 0.04 + i * 0.038, f = s(t0, t0 + 0.13), d = i % 2 ? 1 : -1, y1 = -4 + ((i * 0.618) % 1 - 0.5) * 42; if (f > 0 && f < 1) { const x = -70 + 72 * f, y = d * 11 - 2 + (y1 - d * 11 + 2) * f - sin(PI * f) * 14 * d; B(x - 12, y, x, y, 5, X.purple); ki(x, y, 4.4); } else if (f >= 1) { const l = s(t0 + 0.13, t0 + 0.3); if (l < 1) { star(3, y1, 6 + 8 * l, i, X.gold, 8, 0.45); D(3, y1, 5 * (1 - l), WHITE); O(3, y1, 4 + 12 * l, 2 * (1 - l) + 0.4, X.purple, 1 - l); } } } },
    },
  },
  water_breather: {
    // Flowing Dance: one unbroken S of water with the blade at its head.
    flow: {
      back: () => { const g = so(0.04, 0.34), q = s(0.36, 0.8); if (g > q) swath((k) => [-90 + 130 * k, -6 + 30 * sin(k * TAU * 1.1 - 0.4)], 15, q, g, X.blue, X.ice, X.black, 24); },
      front: () => { const g = so(0.04, 0.34); for (let i = 1; i < 5; i++) { const k = i / 5, x = -90 + 130 * k, y = -6 + 30 * sin(k * TAU * 1.1 - 0.4); if (g > k && u < 0.74) F(1 - s(0.5, 0.74), () => wave(x, y - 8, 0.42 + 0.1 * i, i % 2 ? 1 : -1)); } if (g < 1) katana(-90 + 130 * g, -6 + 30 * sin(g * TAU * 1.1 - 0.4), 0.5 * cos(g * 7), X.wine, 34); contact(0.2, 0, -6, 13); spark(0.24, 0, -8, X.ice, WHITE, 12, 56); },
    },
    // Constant Flux: a water dragon, gathering size with every turn of the blade.
    flux: {
      back: () => { fade(0.1, () => { E(0, 25, 46 * so(0.1, 0.4), 6, X.blue, 0.7); O(0, 24, 30 * so(0.2, 0.5), 1.4, X.ice); }); },
      front: () => { const f = so(0.02, 0.36); const path = (k) => [-92 + 104 * k, -4 - 30 * sin(k * PI * 2.3) * (1 - k * 0.5)]; F(1 - s(0.6, 0.9), () => { for (let i = 0; i < 16; i++) { const k = f - (15 - i) * 0.045; if (k < 0) continue; const [x, y] = path(k), r = 3 + i * 0.5; D(x, y, r + 2, X.black); D(x, y, r, X.blue); crescent(x, y, r * 0.7, -PI / 2, r * 0.3, X.ice, WHITE); } if (f > 0.05) { const [x, y] = path(f); W(x, y, 1.25, 0.15, () => { P([[-6, -10], [10, -9], [22, -3], [8, 0], [20, 6], [4, 10], [-8, 8]], X.black); P([[-4, -8], [10, -7], [18, -3], [4, 0], [16, 6], [2, 8], [-6, 6]], X.blue); D(6, -5, 2, WHITE); for (let i = 0; i < 3; i++) B(-6 + i * 3, -8, -14 + i * 3, -16, 2.4, X.ice); for (let i = 0; i < 3; i++) P([[8 + i * 4, -1], [10 + i * 4, 3], [12 + i * 4, -1]], WHITE); }); } }); contact(0.34, 8, -8, 15); spark(0.36, 8, -8, X.ice, WHITE, 14, 62); },
    },
    // Striking Tide: breaker after breaker rolls in from his side.
    tide: {
      back: () => { fade(0.06, () => { for (let i = 0; i < 6; i++) L(-92 + i * 26, 25, -76 + i * 26, 25, X.ice); }); for (let i = 0; i < 3; i++) { const t0 = 0.04 + i * 0.12, f = so(t0, t0 + 0.24); if (f > 0) F(1 - s(t0 + 0.34, t0 + 0.52), () => wave(-82 + 82 * f, 9 - i * 8, 0.75 + i * 0.3)); } },
      front: () => { for (let i = 0; i < 3; i++) { const t0 = 0.2 + i * 0.12; slash(-38, 14 - i * 20, 38, -8 - i * 14, 8, t0, X.ice, X.blue, WHITE, 0.14); contact(t0 + 0.04, 0, 6 - i * 12, 10); spark(t0 + 0.04, 0, 6 - i * 12, X.ice, WHITE, 6, 46); } },
    },
    // Waterfall Basin: the blade comes down as a whole waterfall into a still pool.
    basin: {
      back: () => { const g = so(0.06, 0.24); F(1 - s(0.6, 0.9), () => { E(0, 25, 58 * g, 8, X.black); E(0, 25, 54 * g, 6, X.blue); for (let i = 0; i < 7; i++) { const x = -27 + i * 9, y1 = -86 + 108 * g; B(x, -86, x + sin(u * 20 + i) * 2, y1, 10, i % 2 ? X.blue : X.ice, 0.85); for (let j = 0; j < 4; j++) { const y = -86 + ((u * 3 + j * 0.25 + h(i)) % 1) * 108 * g; L(x, y, x, y + 9, WHITE); } } }); },
      front: () => { if (u < 0.3) katana(4, -84 + 92 * si(0.06, 0.24), PI / 2, X.wine, 34); contact(0.24, 0, 14, 17); for (const d of [-1, 1]) F(up(0.24, 0.3, 0.5, 0.78), () => wave(d * (24 + 26 * so(0.24, 0.6)), 12, 0.9, d)); spark(0.25, 0, 18, WHITE, X.ice, 14, 58); ripple(0.3, 0, 22, X.ice, 58); },
    },
  },
  three_sword: {
    // Oni Giri: three cuts at once, the third from the sword in his teeth.
    oniSlash: {
      back: () => { hush(up(0, 0.1, 0.4, 0.66)); fade(0.22, () => { slash(-50, -42, 50, 34, 6, 0.2, C[2], C[0], X.bone, 0.5); slash(-50, 34, 50, -42, 6, 0.2, C[2], C[0], X.bone, 0.5); slash(-64, -4, 64, -4, 6, 0.2, C[2], C[0], X.bone, 0.5); }); },
      front: () => { const f = si(0.04, 0.2), x = -92 + 74 * f; F(1 - s(0.24, 0.4), () => { katana(x - 16, -30, 0.6, X.red); katana(x - 16, 22, -0.6, X.purple); katana(x - 6, -6, 0, X.bone, 50); B(x - 8, -7, x + 4, -7, 6, X.green); }); contact(0.22, 0, -4, 19); spark(0.24, 0, -4, C[3], X.bone, 14, 72); },
    },
    // Tora Gari: the tiger leaps, three swords for its fangs.
    tora: {
      back: () => { const f = so(0.04, 0.24); F(1 - s(0.5, 0.74), () => W(-84 + 76 * f, -6 - 18 * sin(PI * f), 1.15, 0, () => { for (const [g, c] of [[3, C[0]], [0, C[2]]]) { P([[-30 - g, -8], [-18, -24 - g], [-10, -16], [4, -20 - g], [8, -30 - g], [15, -17], [26 + g, -10], [30 + g, 0], [18, 2], [24 + g, 14], [8, 18 + g], [-8, 10], [-28 - g, 16], [-22, 2], [-42 - g, -2]], c); } for (let i = 0; i < 4; i++) B(-22 + i * 9, -14, -18 + i * 9, 0, 3, C[0]); D(16, -8, 2.8, X.gold); D(16, -8, 1.2, X.black); for (let i = 0; i < 3; i++) P([[18 + i * 4, 2], [20 + i * 4, 9], [22 + i * 4, 2]], X.bone); for (let i = 0; i < 3; i++) B(20, 8 + i * 3, 30, 12 + i * 4, 2, X.bone); })); },
      front: () => { for (const [y, i] of [[-24, 0], [-6, 1], [12, 2]]) slash(-34, y - 12, 34, y + 16, 8, 0.24 + i * 0.02, C[2], C[0], X.bone, 0.36); contact(0.26, 2, -4, 16); spark(0.28, 2, -4, C[3], X.gold, 12, 62); },
    },
    // King of Hell Enma: nine blades fan out behind a three-headed shadow.
    enma: {
      back: () => { hush(up(0, 0.12, 0.6, 0.9)); const g = so(0.02, 0.2); F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 9; i++) { const an = -PI + 0.15 + i * (PI - 0.3) / 8; katana(cos(an) * 24 * g, -10 + sin(an) * 22 * g, an, [X.red, X.purple, X.bone][i % 3], 40 * g); } for (const d of [-1, 0, 1]) { D(d * 17, -38 + abs(d) * 5, 8 * g, C[0]); D(d * 17 - 3, -38 + abs(d) * 5, 1.6 * g, X.red); D(d * 17 + 3, -38 + abs(d) * 5, 1.6 * g, X.red); } }); },
      front: () => { for (let i = 0; i < 9; i++) { const an = -1.1 + i * 0.28; slash(-cos(an) * 46, -4 - sin(an) * 36, cos(an) * 46, -4 + sin(an) * 36, 5, 0.26 + (i % 3) * 0.05, C[2], C[0], X.bone, 0.24); } contact(0.3, 0, -4, 17); spark(0.36, 0, -4, C[3], X.bone, 16, 74); },
    },
    // Rengoku Oni Giri: the three-sword cut burning green-black as he passes through.
    rengoku: {
      back: () => { fade(0.18, () => { for (let i = 0; i < 9; i++) flame(-56 + i * 14, 16 - (i % 3) * 5, 6 + 4 * sin(u * 20 + i), u * 22 + i); }); },
      front: () => { const f = si(0.04, 0.24), x = -96 + 150 * f; F(1 - s(0.34, 0.5), () => { katana(x - 30, -26, 0.4, X.red); katana(x - 30, 18, -0.4, X.purple); katana(x - 22, -4, 0, X.bone, 50); }); for (let i = 0; i < 3; i++) { arc(-6 + i * 8, -6, 36 - i * 4, 38 - i * 5, -1.5 + i * 2.1, 1.3 + i * 2.1, 10, 0.18 + i * 0.05, C[2], X.black, X.gold, 0.3); } contact(0.24, 0, -4, 17); thrown(0.26, 12, -PI / 2, 2.6, 58, (px, py, i, g) => flame(px, py, 5 * (1 - g) + 1, i), { y: -4, fall: -10 }); },
    },
  },
  sky_scout: {
    // Nape Cut: the hook bites above, both blades carve a wedge out of the nape.
    nape: {
      back: () => { fade(0.02, () => { cable(-90, 16, 16, -34); }); },
      front: () => { const f = si(0.06, 0.24), x = -84 + 96 * f, y = 14 - 42 * f; F(1 - s(0.3, 0.46), () => { scout(x, y, -0.4); blade(x + 12, y + 4, 0.9, 28); }); slash(-20, -36, 8, -10, 9, 0.22, X.bone, X.black, WHITE, 0.4); slash(34, -36, 6, -10, 9, 0.26, X.bone, X.black, WHITE, 0.4); contact(0.28, 7, -12, 15); thrown(0.28, 12, -PI / 2, 2, 56, (px, py, i) => D(px, py, 2.4, i % 3 ? X.red : X.wine), { x: 7, y: -12 }); for (let i = 0; i < 5; i++) { const g = s(0.3 + i * 0.03, 0.8); if (g > 0 && g < 1) F(0.7 * (1 - g), () => puff(8 + i * 5, -16 - 26 * g - i * 3, 3 + 5 * g, X.steel, X.bone)); } },
    },
    // Humanity's Strongest: cable to cable, a zigzag of passes faster than the eye.
    zigzag: {
      back: () => { fade(0.04, () => { cable(-96, 20, 44, -44); cable(-96, -30, 46, 20); cable(50, -10, -46, -46); }); },
      front: () => { const V = [[-82, 14], [36, -34], [-34, -30], [38, 12], [-40, 6], [34, -20]]; for (let i = 0; i < 5; i++) { const t0 = 0.05 + i * 0.075, [x0, y0] = V[i], [x1, y1] = V[i + 1]; slash(x0, y0, x1, y1, 6, t0, X.steel, X.green, WHITE, 0.14); const g = s(t0, t0 + 0.08); if (g > 0 && g < 1) scout(x0 + (x1 - x0) * g, y0 + (y1 - y0) * g, Math.atan2(y1 - y0, abs(x1 - x0))); contact(t0 + 0.05, (x0 + x1) / 2, (y0 + y1) / 2, 8); } blade(-10, 4, -2.4 + 3 * s(0.5, 0.8), 30 * up(0.46, 0.52, 0.66, 0.86)); blade(10, -16, 0.7 + 3 * s(0.5, 0.8), 30 * up(0.46, 0.52, 0.66, 0.86)); },
    },
    // Blade Storm: spent blades whirl off the grips in a ring of steel.
    whirl: {
      back: () => { fade(0.08, () => { for (let i = 0; i < 2; i++) arc(0, -4 + i * 8, 42 - i * 8, 20 - i * 4, u * 20 + i * PI, u * 20 + i * PI + 4.2, 6, 0.08, X.steel, X.green, WHITE, 0.5); }); },
      front: () => { for (let i = 0; i < 9; i++) { const t0 = 0.04 + i * 0.03, f = so(t0, t0 + 0.2), l = si(t0 + 0.34, t0 + 0.5); if (f <= 0) continue; const an = i * TAU / 9 + u * 9, r = 46 * (1 - l) + 4; const x = -92 * (1 - f) + cos(an) * r * f, y = -4 + sin(an) * r * 0.55 * f; F(1 - s(0.7, 0.9), () => blade(x, y, an + u * 30, 24)); } contact(0.5, 0, -4, 17); spark(0.5, 0, -4, X.bone, X.steel, 16, 70); for (let i = 0; i < 6; i++) { const g = s(0.02 + i * 0.03, 0.5); if (g > 0 && g < 1) F(1 - g, () => puff(-84 + i * 5 - 14 * g, 4 + (i % 2) * 9, 4 + 5 * g, X.steel, X.bone)); } },
    },
    // Ackerman Descent: gas burst high, then straight down the back with both blades reversed.
    dive: {
      back: () => { fade(0.02, () => cable(-80, -66, -4, 22)); for (let i = 0; i < 7; i++) { const g = s(0.04 + i * 0.025, 0.7); if (g > 0 && g < 1) F(1 - g, () => puff(-44 + i * 6, -76 + i * 8 - 8 * g, 4 + 6 * g, X.steel, X.bone)); } },
      front: () => { const f = si(0.08, 0.28), x = -52 + 52 * f, y = -80 + 80 * f; F(1 - s(0.4, 0.58), () => { scout(x, y, 1.1); blade(x - 4, y + 8, 1.75, 28); blade(x + 12, y + 2, 1.4, 28); }); slash(-12, -52, -4, 22, 9, 0.24, X.bone, X.black, WHITE, 0.3); slash(14, -52, 8, 22, 9, 0.27, X.bone, X.black, WHITE, 0.3); contact(0.28, 2, 0, 17); thrown(0.3, 12, -PI / 2, TAU, 54, (px, py, i) => D(px, py, 2.4, i % 3 ? X.red : X.wine), { y: 0 }); roll(0.3, 0, 7, 60, X.steel, X.bone); },
    },
  },
};

// ---- The three first stars that were still borrowing a picture.
export const crimsonMoonStar1 = move("crimson moon star 1", {
  is: "Bản nhạc chiến đấu: khuông nhạc đỏ đen chạy qua boss, cặp đại đao nối xích quay theo phách, mỗi nốt là một hạt nổ", d: 1.2,
  back: () => { hush(up(0, 0.1, 0.7, 0.94)); F(up(0, 0.14, 0.7, 0.94), () => { for (let i = 0; i < 5; i++) { let p0 = null; for (let x = -100; x <= 76; x += 11) { const n = [x, -34 + i * 11 + 6 * sin(x * 0.05 + u * 7 + i * 0.2)]; if (p0) B(...p0, ...n, 2.6, i % 2 ? X.red : X.black); p0 = n; } } }); for (let i = 0; i < 3; i++) ripple(0.3 + i * 0.17, 0, -8, X.red, 62); },
  front: () => {
    const f = so(0, 0.3), an = u * 15, cx = -80 + 80 * f;
    F(1 - s(0.72, 0.9), () => { const dx = cos(an) * 36, dy = sin(an) * 27; chain(cx - dx, -8 - dy, cx + dx, -8 + dy, 7); cleaver(cx + dx, -8 + dy, an + 1.4, 1.25); cleaver(cx - dx, -8 - dy, an + 4.5, 1.25); });
    for (let i = 0; i < 10; i++) { const x = -54 + i * 12, y = -26 + ((i * 7) % 5) * 9, t0 = 0.2 + i * 0.052; if (u > 0.06 + i * 0.02 && u < t0) { E(x, y, 4.6, 3.4, X.black); E(x, y, 3, 2, X.red); B(x + 4, y, x + 4, y - 13, 2, X.black); } burst(x, y, t0, 13); }
    contact(0.72, 0, -8, 20); burst(0, -8, 0.72, 28);
  },
}, 7711);

export const solarFluxStar1 = move("solar flux star 1", {
  is: "Cruel Sun: mặt trời giữa trưa nâng trên lòng tay, lăn tới đè lên boss, sàn nứt nóng chảy và rìu Rhitta cắm lại", d: 1.25,
  tell: () => { const g = so(0, 0.8); F(1, () => { hand(-72, 10, 1, 1.3); sun(-66, -8, 4 + 13 * g, u * 4); }); },
  back: () => { hush(up(0, 0.1, 0.7, 0.94)); fade(0.32, () => { for (let i = 0; i < 9; i++) { const x = -64 + i * 16; Z(0, 25, x, 20 + (i % 3) * 5, 6, i + 31, so(0.32, 0.46), X.orange); } E(0, 25, 50 * so(0.32, 0.5), 6, X.orange); E(0, 25, 30 * so(0.32, 0.5), 3.4, X.gold); }); },
  front: () => {
    const f = si(0.02, 0.34), x = -68 + 68 * f, y = -30 + 22 * f;
    F(1 - s(0.62, 0.86), () => sun(x, y + 3 * sin(u * 10), 18 + 10 * f + 6 * so(0.34, 0.5), u * 3));
    contact(0.34, 0, -8, 22); ripple(0.36, 0, -8, X.gold, 70); ripple(0.44, 0, -8, X.orange, 70);
    if (u > 0.56) { const g = si(0.56, 0.68); F(1 - s(0.86, 1), () => axe(-38, -74 + 80 * g, 1.95, 1.2)); contact(0.68, -30, 18, 11); }
    spark(0.36, 0, -8, X.gold, X.orange, 18, 82); roll(0.4, 0, 9, 86, X.orange, X.gold);
  },
}, 7712);

export const steelVanguardStar1 = move("steel vanguard star 1", {
  is: "Đại Kiếm: phiến sắt cao hơn người nhấc lên rồi bổ xuống cày một rãnh dài, đá đen và máu văng, dấu ấn đỏ rỉ sau lưng boss", d: 1.2,
  tell: () => { const g = so(0, 0.8); slab(-64, 6 - 14 * g, -0.6 - 1.2 * g, 1.3); thrown(0.3, 6, -PI / 2, 1, 30, (x, y) => D(x, y, 1.8, X.red), { x: -64, y: 10 }); },
  back: () => {
    hush(up(0, 0.1, 0.6, 0.9));
    fade(0.04, () => { const g = so(0.04, 0.3); W(0, -34, g, 0, () => { B(0, -24, 0, 26, 6, X.wine); B(-15, -18, 0, -4, 5, X.wine); B(15, -18, 0, -4, 5, X.wine); B(0, -24, 0, 26, 2, X.red); B(-15, -18, 0, -4, 2, X.red); B(15, -18, 0, -4, 2, X.red); }); });
    fade(0.3, () => { scar(0.3, -86, 66, 11); for (let i = 0; i < 9; i++) { const x = -74 + i * 16, k = so(0.3, 0.42); P([[x - 7, 25], [x - 2, 25 - (10 + 13 * h(i)) * k], [x + 8, 25]], i % 2 ? X.iron : X.black); } });
  },
  front: () => {
    const f = si(0.1, 0.3), an = -2.2 + 3.45 * f;
    F(1 - s(0.72, 0.92), () => slab(-36 + 44 * f, 18 - 52 * sin(PI * f * 0.8) - 6, an, 1.75));
    arc(-20, 14, 56, 66, -2.4, 0.2, 18, 0.18, X.steel, X.black, WHITE, 0.26);
    contact(0.3, 6, 6, 22); stones(0.3, 6, 18); gore(0.32, 0); roll(0.32, 0, 11, 88, X.iron, X.steel); ripple(0.32, 6, 10, X.bone, 62);
  },
}, 7713);
