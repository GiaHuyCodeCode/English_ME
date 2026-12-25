// Emilia (frost_spirit) after her first star: a picture for every technique, the later finishers and the line of icicles.
// Everything is something made of ice, and it is always cut in the same three tones: rim, shaded face, lit face.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, petal, W, F, dances, move, sin, cos, PI, abs, max, TAU, WHITE, clamp } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, swath } from "../heroes/_blow.js";
import { flake } from "./_ice.js";

const IN = 0.28;
/** A spike of ice from (x, y), pointing along an. */
const spike = (x, y, an, len, w) => { if (len < 3) return; W(x, y, 1, an, () => { P([[0, -w - 2], [len * 0.6, -w * 0.7 - 1.6], [len + 4, 0], [len * 0.6, w * 0.7 + 1.6], [0, w + 2]], C[1]); P([[0, -w], [len * 0.6, -w * 0.7], [len, 0], [0, w * 0.1]], X.ice); P([[0, w], [len * 0.6, w * 0.7], [len, 0], [0, w * 0.1]], C[2]); L(2, -w * 0.4, len * 0.7, -w * 0.3, WHITE); }); };
/** Splinters thrown by a blow. */
const chips = (t0, n = 12, dir = -PI / 2, spread = 3, v = 66, y = 0) => thrown(t0, n, dir, spread, v, (x, Y, i, q) => P([at(x, Y, i + q * 7, 8), at(x, Y, i + q * 7 + 2.2, 4.6), at(x, Y, i + q * 7 + 4, 4.6)], i % 3 ? X.ice : C[2]), { fall: 60, y });
/** Frost standing up along the floor from x0 to x1. */
const rime = (g, x0, x1, n, H, seed = 0) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), x = x0 + (x1 - x0) * k, g1 = clamp(g * 1.7 - abs(k - 0.5)), l = H * (0.55 + 0.45 * h(i + seed)) * g1; if (l > 3) spike(x, 27, -PI / 2 + (x / 160), l, 5 + 2 * h(i + seed + 9)); } };
/** A folding fan of ice, its rivet at the origin, opened by g. */
const fan = (r, g, n = 9) => { const span = 2.5 * g, a0 = -span / 2; for (let i = 0; i < n; i++) { const a = a0 + (i * span) / n, b = a0 + ((i + 1) * span) / n; P([at(0, 0, a, r * 0.26), at(0, 0, a, r + 3), at(0, 0, b, r - 4), at(0, 0, b, r * 0.26)], C[1]); P([at(0, 0, a, r * 0.3), at(0, 0, a, r), at(0, 0, b, r - 6), at(0, 0, b, r * 0.3)], i % 2 ? C[2] : X.ice); L(...at(0, 0, a, r * 0.3), ...at(0, 0, a, r), WHITE); } for (const q of [0.3, 0.62]) for (let i = 0; i < n; i++) B(...at(0, 0, a0 + (i * span) / n, r * q), ...at(0, 0, a0 + ((i + 1) * span) / n, r * q), 2.6, q < 0.5 ? C[1] : C[3]); for (let i = 0; i <= n; i += 2) B(0, 0, ...at(0, 0, a0 + (i * span) / n, r * 0.3), 3, C[1]); D(0, 0, 5, C[1]); D(0, 0, 2.6, WHITE); };
/** One of the little spirits: a round cat of light with a tail of cold. */
const spirit = (x, y, r, dir = 1, c = C[3]) => { P([[x - dir * r * 0.4, y - r * 0.8], [x - dir * r * 3.4, y + r * 0.2], [x - dir * r * 0.4, y + r]], C[1]); D(x, y, r + 2, C[1]); P([[x - r, y - r * 0.3], [x - r * 0.9, y - r * 1.7], [x - r * 0.1, y - r * 0.8]], C[1]); P([[x + r, y - r * 0.3], [x + r * 0.9, y - r * 1.7], [x + r * 0.1, y - r * 0.8]], C[1]); D(x, y, r, c); D(x - r * 0.36, y - r * 0.1, r * 0.2, C[0]); D(x + r * 0.36, y - r * 0.1, r * 0.2, C[0]); };
/** A tree seen flat: trunk, then paired branches. */
const pine = (x, y, H, tiers = 5) => { B(x, y, x, y - H, 7, C[1]); B(x, y, x, y - H * 0.95, 3.4, X.ice); for (let i = 0; i < tiers; i++) { const k = i / tiers, Y = y - H * (0.2 + 0.72 * k), w = H * 0.42 * (1 - k * 0.8), t = H * 0.3; P([[x - w - 3, Y + 3], [x, Y - t - 3], [x + w + 3, Y + 3]], C[1]); P([[x - w, Y], [x, Y - t], [x, Y]], C[2]); P([[x, Y], [x, Y - t], [x + w, Y]], C[0]); P([[x - w * 0.5, Y - t * 0.5], [x, Y - t], [x + w * 0.5, Y - t * 0.5], [x + w * 0.2, Y - t * 0.38], [x - w * 0.15, Y - t * 0.55]], WHITE); } };
/** A branch in winter: it grows by g, with a bud of ice at every fork. */
const branch = (g) => { const V = [[-84, 27], [-52, 10], [-26, 2], [0, -14], [24, -36], [40, -66]]; for (const [w, c] of [[12, C[1]], [7.4, C[2]], [2.2, X.ice]]) for (let i = 0; i < 5; i++) { const k = clamp(g * 5 - i); if (k > 0) B(...V[i], V[i][0] + (V[i + 1][0] - V[i][0]) * k, V[i][1] + (V[i + 1][1] - V[i][1]) * k, w * (1 - i * 0.12), c); } for (let i = 1; i < 5; i++) for (const d of [-1, 1]) { const k = clamp(g * 5 - i - 0.3); if (k <= 0) continue; const an = -0.7 + d * 0.95, q = at(...V[i], an, 27 * k); B(...V[i], ...q, 6, C[1]); B(...V[i], ...q, 3, X.ice); for (let j = 0; j < 5; j++) petal(...q, (j * TAU) / 5 + i, 10 * k, 4, j % 2 ? WHITE : C[3], C[2]); D(...q, 2.4, C[1]); } };

const pictures = {
  // Paper Ice Knife: a sheet of ice folds itself into a knife, three times.
  knife: {
    back: () => { const g = so(IN, 0.46); if (g > 0.01) F(1 - s(0.64, 0.9), () => W(6, -4, 1, 0, () => fan(78 * g, 1, 9))); },
    front: () => { for (let i = 0; i < 3; i++) { const t = i * 0.09, f = si(t, t + 0.1), y = [-20, 12, -4][i], q = s(0.5 + i * 0.03, 0.72); if (f > 0) F(1 - q, () => W(-92 + 100 * f, y, 1, [0.14, -0.14, 0][i], () => { P([[8, 0], [-34, -17], [-62, -6], [-54, 0], [-62, 6], [-34, 17]], C[1]); P([[4, 0], [-33, -13], [-56, -4], [-20, 0]], X.ice); P([[4, 0], [-33, 13], [-56, 4], [-20, 0]], C[2]); P([[4, 0], [-20, 0], [-33, -5]], WHITE); L(-56, -4, -20, 0, C[1]); L(-56, 4, -20, 0, C[1]); })); contact(t + 0.1, 8, y, 8 + 2 * i); } chips(IN, 12, 0, 5, 62, -4); },
  },
  // Rime Fan: it snaps open across the target and the air behind it freezes in the same curve.
  fan: {
    back: () => { const g = so(0.2, 0.44); if (g > 0.01) F(1 - s(0.6, 0.86), () => { for (let i = 0; i < 9; i++) spike(-30, 4, -1.15 + i * 0.29, (92 + 10 * (i % 2)) * g, 8); }); },
    front: () => { const g = so(0, 0.24), t = -0.5 + 0.7 * so(0.12, 0.34); if (g > 0.01) F(1 - s(0.58, 0.8), () => W(-58, 8, 1, t * 0.6, () => fan(76, g, 10))); contact(0.24, 2, -6, 14); for (let i = 0; i < 10; i++) { const k = s(0.24 + 0.02 * i, 0.7); if (k > 0 && k < 1) F(1 - k, () => flake(...at(-58, 8, -1 + i * 0.22, 78 + 34 * k), 7, k * 4 + i)); } },
  },
  // Spirit Ring: eight little cats run round the target until the ring is a wall.
  ring: {
    back: () => cats(-1),
    front: () => { cats(1); contact(0.36, 0, -4, 15); chips(0.37, 12, -PI / 2, 5, 60, -6); },
  },
  // Frost Lily: six petals taller than the target, and they close.
  lily: {
    back: () => { const g = so(0.02, 0.26), c = si(0.3, 0.42); if (g > 0.01) F(1 - s(0.66, 0.9), () => { for (let i = 0; i < 5; i++) { const an = -PI / 2 + (i - 2) * (0.52 - 0.22 * c); petal(0, 27, an, 98 * g, 19, C[1]); petal(0, 27, an, 90 * g, 14, i % 2 ? X.ice : C[2], C[3]); } }); },
    front: () => { const g = so(0.06, 0.28), c = si(0.3, 0.4); if (g > 0.01) F(1 - s(0.62, 0.84), () => { for (const i of [0, 3, 1, 2]) { const an = -PI / 2 + (i - 1.5) * (0.95 - 0.5 * c); petal(0, 28, an, 72 * g, 16, C[1]); petal(0, 28, an, 65 * g, 11.6, i % 2 ? C[2] : X.ice, WHITE); } }); contact(0.4, 0, -14, 15); chips(0.4, 14, -PI / 2, 1.8, 84, -10); rime(so(0.36, 0.5) * (1 - s(0.7, 0.9)), -60, 60, 8, 24); },
  },
  // Snowball Flurry: six of them, packed hard, and the snowman who was helping.
  snowball: {
    back: () => { const g = so(0.08, 0.28), y = 40 * (1 - g) + 3 * abs(sin(u * 30)); if (g > 0.01) F(1 - s(0.7, 0.92), () => W(34, 27 + y, 1, 0.08, () => { for (const [Y, r] of [[-18, 26], [-54, 20], [-82, 14]]) { D(0, Y, r + 2, C[1]); D(0, Y, r, X.ice); D(-r * 0.24, Y - r * 0.2, r * 0.68, WHITE); } P([[-3, -83], [-26, -79], [-3, -78]], X.orange); D(-7, -88, 2, C[0]); D(4, -88, 2, C[0]); B(-16, -66, 16, -64, 6, C[2]); B(-18, -58, -44, -74, 3.4, X.brown); })); },
    front: () => { for (let i = 0; i < 6; i++) { const t = i * 0.055, k = s(t, t + 0.12), y = [-26, 6, -10, 16, -32, -6][i], x = [-6, 8, -10, 2, 10, 0][i]; if (k > 0 && k < 1) { const X0 = -96 + (96 + x) * k, Y = y - 34 * k * (1 - k); D(X0 - 9, Y + 1, 7, C[2]); D(X0, Y, 11, C[1]); D(X0, Y, 9, X.ice); D(X0 - 2, Y - 2, 6, WHITE); } const g = so(t + 0.12, t + 0.24); if (g > 0) F(1 - s(0.58 + i * 0.02, 0.84), () => { for (let j = 0; j < 7; j++) { const an = (j * TAU) / 7 + i; P([at(x, y, an - 0.3, 7 * g), at(x, y, an, (17 + 7 * h(i * 7 + j)) * g), at(x, y, an + 0.3, 7 * g)], j % 2 ? X.ice : C[2]); } D(x, y + 6 * s(0.4, 0.8), 10 * g, X.ice); D(x - 2, y - 2, 7 * g, WHITE); }); } chips(0.36, 10, -PI / 2, 4, 58, -6); },
  },
  // Frozen Bell: it drops over the target like a lid and is struck once.
  bell: {
    back: () => { const g = s(0.3, 0.6); if (g > 0 && g < 1) for (let i = 0; i < 3; i++) { const k = clamp(g * 1.4 - i * 0.2); if (k > 0 && k < 1) O(0, -20, 30 + 66 * k, 6 * (1 - k) + 1, i % 2 ? C[2] : X.ice, 1 - k); } roll(IN, 0, 8, 80, C[1], X.ice); },
    front: () => { const f = si(0, IN), w = 0.16 * sin(u * 40) * up(IN, 0.32, 0.36, 0.7); F(1 - s(0.62, 0.82), () => { W(0, -58 - 90 * (1 - f), 1, w, () => { const o = [[-11, 0], [11, 0], [23, 14], [30, 48], [41, 76], [-41, 76], [-30, 48], [-23, 14]]; D(0, -5, 9, C[1]); D(0, -5, 5, C[0]); P(o, C[1]); P([[-9, 3], [0, 3], [0, 73], [-36, 73], [-27, 47], [-20, 16]], X.ice); P([[0, 3], [9, 3], [20, 16], [27, 47], [36, 73], [0, 73]], C[2]); P([[-7, 6], [-3, 6], [-12, 50], [-20, 66], [-25, 66], [-19, 46]], WHITE); B(-30, 52, 30, 52, 3.4, C[1]); B(-22, 20, 22, 20, 3, C[1]); for (let i = 0; i < 6; i++) spike(-34 + i * 13.6, 75, PI / 2, 9 + 6 * (i % 2), 4); }); }); contact(IN, 0, 14, 16); chips(IN, 14, -PI / 2, 3, 72, 14); },
  },
  // Twin Ice Fans: one from each side, and they cross on the target.
  fans: {
    back: () => { const g = so(IN, 0.42); if (g > 0.01) F(1 - s(0.62, 0.88), () => { for (let i = 0; i < 10; i++) spike(0, -6, (i * TAU) / 10 + 0.3, (62 + 22 * (i % 2)) * g, 9); }); },
    front: () => { const f = si(0, IN), z = 1 - s(0.56, 0.78); for (const d of [-1, 1]) F(z, () => W(d * (104 - 50 * f), -52 + 30 * f, 1, -0.7 + 1 * f, () => fan(64, so(0, 0.2), 8), 1, d > 0)); contact(IN, 0, -8, 16); chips(IN, 14, PI / 2, 5, 66, -10); },
  },
  // Silver Footprints: she walked past, and the floor remembers every step upwards.
  steps: {
    back: () => { const g = so(0.34, 0.52); if (g > 0.01) F(1 - s(0.66, 0.9), () => rime(g, -34, 70, 8, 92, 4)); },
    front: () => { F(1 - s(0.64, 0.86), () => { for (let i = 0; i < 6; i++) { const t = i * 0.055, g = so(t, t + 0.12), x = -92 + i * 19; if (g <= 0) continue; E(x, 24 - (i % 2) * 4, 10 * g, 3.4 * g, X.ice); E(x - 11, 24 - (i % 2) * 4, 4.4 * g, 2.6 * g, WHITE); spike(x - 5, 24, -PI / 2 + 0.24, (14 + i * 8) * g, 5 + i * 0.7); } spike(-14, 28, -1.15, 74 * so(0.28, 0.38), 10); spike(16, 28, -1.95, 66 * so(0.3, 0.4), 10); spike(0, 28, -PI / 2, 88 * so(0.32, 0.42), 12); }); contact(0.36, 0, -16, 16); chips(0.36, 12, -PI / 2, 2, 74, -4); },
  },
  // Winter Branch: a bough whips up out of the snow and flowers in ice.
  branch: {
    back: () => { const g = so(0.2, 0.4); if (g > 0.01) F(1 - s(0.66, 0.9), () => { D(10, -28, 44 * g, C[1]); D(10, -28, 40 * g, C[3]); D(-2, -38, 6 * g, X.ice); D(24, -18, 8 * g, X.ice); }); },
    front: () => { F(1 - s(0.66, 0.86), () => branch(so(0, 0.32))); contact(IN, 0, -14, 14); thrown(0.3, 16, -0.9, 3.4, 66, (x, y, i, g) => petal(x, y, g * 7 + i, 10, 4, i % 3 ? C[3] : C[2], C[1]), { fall: 50, y: -18 }); rime(so(0.05, 0.3) * (1 - s(0.66, 0.86)), -88, 40, 9, 26, 2); },
  },
  // Pine Under Snow: the tree comes up faster than the snow comes down.
  pine: {
    back: () => { F(1 - s(0.66, 0.9), () => { for (const [x, k, t] of [[-58, 0.7, 0.14], [-34, 0.9, 0.1], [40, 0.95, 0.12], [64, 0.7, 0.16]]) { const g = so(t, t + 0.2); if (g > 0.05) pine(x, 28, 92 * k * g, 4); } }); },
    front: () => { const g = so(0.04, IN); if (g > 0.01) F(1 - s(0.62, 0.84), () => { if (g > 0.05) pine(0, 30, 98 * g, 5); }); contact(IN, 0, -12, 15); const f = si(0.34, 0.6); if (f > 0) F(1 - s(0.72, 0.9), () => { for (let i = 0; i < 9; i++) { const x = -40 + i * 10, y = -50 + 74 * clamp(f * 1.3 - 0.3 * h(i)); D(x, y, 8, C[2]); D(x, y - 1, 6.4, WHITE); } }); roll(0.44, 0, 8, 72, X.ice, WHITE); },
  },
  // Skating Heel: one boot, one edge, two turns of ice.
  skate: {
    back: () => { orbitIce(-1); },
    front: () => { orbitIce(1); const f = so(0, 0.3), an = -2.4 + 2.4 * f; if (f > 0.01) F(1 - s(0.54, 0.76), () => W(-30 + 26 * f, -28 + 14 * f, 1, an * 0.5, () => { P([[-15, -34], [11, -36], [12, -2], [34, 8], [35, 20], [-16, 20]], C[1]); P([[-12, -31], [8, -33], [9, 0], [31, 10], [32, 17], [-13, 17]], C[3]); P([[-12, -31], [-4, -32], [-5, 17], [-13, 17]], C[2]); for (let i = 0; i < 3; i++) L(3, -24 + i * 9, 11, -21 + i * 9, C[1]); P([[-22, 21], [42, 21], [47, 26], [38, 32], [-20, 32]], C[1]); P([[-18, 23], [40, 23], [43, 26], [37, 30], [-17, 30]], X.ice); L(-16, 29, 38, 29, WHITE); })); contact(0.3, 6, 2, 15); chips(0.3, 14, -0.8, 3.6, 72, 8); },
  },
  // Rose Window: a cathedral's worth of stained ice, kicked through.
  rose: {
    back: () => { const g = so(0, 0.24), z = 1 - s(0.36, 0.5); if (g > 0.01) F(z, () => rosette(g)); },
    front: () => { const f = si(0.1, IN); F(1 - s(0.5, 0.7), () => { spike(0, -98 + 16 * f, PI / 2, 98 * f, 14); }); contact(IN, 0, 0, 17); if (u > IN) for (let i = 0; i < 16; i++) { const k = s(IN, 0.72 + 0.2 * h(i)), an = (i * TAU) / 16 + 0.1, d = 26 + 54 * so(IN, 0.7) * (0.6 + 0.4 * h(i + 2)); if (k < 1) F(1 - k * k, () => W(...at(0, -18 + 46 * k * k, an, d), 1, an + k * 4, () => { P([[-13, -9], [14, -5], [8, 12], [-9, 9]], C[1]); P([[-10, -7], [11, -3], [6, 9], [-7, 7]], [X.ice, C[2], C[3], X.purple][i % 4]); L(-8, -5, 8, -2, WHITE); })); } },
  },
};
/** The cats that run round the target; side -1 is the far half of the track. */
function cats(side) {
  const g = so(0, 0.1), c = si(0.24, 0.38), z = 1 - s(0.6, 0.82), r = 64 - 26 * c; if (g > 0.01) F(g * z, () => { for (const [dy, w] of [[8, 9], [-16, 7]]) swath((k) => { const an = (side > 0 ? 0 : PI) + k * PI; return [cos(an) * r, dy + sin(an) * r * 0.3]; }, w * (1 + c), 0, 1, dy > 0 ? X.ice : C[2], WHITE, C[1], 12); for (let i = 0; i < 8; i++) { const an = (i * TAU) / 8 + u * 11, y = sin(an); if (y > 0 !== side > 0) continue; spirit(cos(an) * r, (i % 2 ? -22 : 0) + y * r * 0.3 - 4, 9 + 2 * y, y > 0 ? -1 : 1, i % 2 ? C[3] : X.ice); } });
}
/** The rut two turns of a skate leave in the air. */
function orbitIce(side) { const f = so(0, 0.34), z = 1 - s(0.52, 0.8); for (let j = 0; j < 2; j++) F(z, () => swath((k) => { const an = (side > 0 ? 0 : PI) + k * PI + 0.2 * j, r = 74 - 18 * j; return [cos(an) * r, 6 - 24 * j + sin(an) * r * 0.34]; }, 17 - 4 * j, 0, clamp(f * 2 - (side > 0 ? 0 : 0.7)), j ? C[2] : X.ice, WHITE, C[1], 14)); }
function rosette(g) { const r = 74 * g; D(0, -20, r + 4, C[1]); for (let i = 0; i < 12; i++) { const an = (i * TAU) / 12; P([at(0, -20, an + 0.04, r * 0.42), at(0, -20, an + 0.04, r * 0.84), at(0, -20, an + 0.26, r * 0.98), at(0, -20, an + 0.48, r * 0.84), at(0, -20, an + 0.48, r * 0.42)], [C[2], X.ice, X.purple][i % 3]); } for (let i = 0; i < 6; i++) petal(0, -20, (i * TAU) / 6, r * 0.4, 8 * g, i % 2 ? C[3] : C[2], WHITE); D(0, -20, 6 * g, WHITE); }

const strike = dances("frost_spirit", "Mỗi đòn là một món bằng băng: dao gấp giấy, quạt, vòng mèo tinh linh, hoa huệ, chuông, cành đông, cây thông, giày trượt, cửa kính hoa hồng", pictures, "fans", 6010);

const star2 = move("frost_spirit star 2", {
  is: "Một hàng trụ băng chạy từ chân cô ấy qua sàn, trụ sau cao hơn trụ trước, trụ cuối đâm xuyên trời ngay dưới con mồi rồi cả hàng đổ vỡ lần lượt", d: 1.1,
  tell: () => { // a crack of frost runs along the floor and stops under the target
    const f = so(0, 0.7); if (f > 0.01) F(up(0, 0.05, 0.86, 1), () => { B(-104, 25, -104 + 104 * f, 25, 6, C[1]); B(-104, 24.4, -104 + 104 * f, 24.4, 2.6, X.ice); for (let i = 0; i < 9; i++) if (f > i / 9) spike(-98 + i * 12, 26, -PI / 2 + 0.3 * (i % 2 ? 1 : -1), 8 + 3 * h(i), 3); if (f > 0.9) for (let i = 0; i < 6; i++) L(0, 24, ...at(0, 24, PI + (i * PI) / 5, 24 * so(0.66, 0.9)), WHITE); });
  },
  back: () => { hush(up(0, 0.1, 0.5, 0.86)); F(1 - s(0.8, 0.96), () => { for (let i = 0; i < 6; i++) { const t = 0.02 + i * 0.03, g = so(t, t + 0.12); if (g > 0) spike(-80 + i * 18, 28, -PI / 2 + 0.12, (34 + i * 11) * g, 9); } const g = so(HIT, HIT + 0.16); for (const [x, an, l] of [[26, 0.34, 84], [50, 0.5, 62], [70, 0.62, 40], [14, 0.1, 104]]) spike(x, 28, -PI / 2 + an, l * g, 12); }); },
  front: () => {
    F(1 - s(0.86, 1), () => { for (let i = 0; i < 6; i++) { const t = i * 0.026, g = so(t, t + 0.09), q = s(0.5 + i * 0.045, 0.68 + i * 0.045); if (g > 0 && q < 1) F(1 - q, () => spike(-92 + i * 15, 28 + 18 * q, -PI / 2 + 0.2, (20 + i * 10) * g * (1 - 0.4 * q), 8 + i * 0.8)); } const g = so(HIT - 0.02, HIT + 0.07), q = si(0.74, 0.96); W(0, 28 + 30 * q, 1, 0, () => { spike(-18, 0, -PI / 2 - 0.26, 70 * g, 12); spike(20, 0, -PI / 2 + 0.26, 64 * g, 12); spike(0, 0, -PI / 2, 108 * g, 19); }); });
    contact(HIT, 0, -10, 18); chips(HIT, 14, -PI / 2, 2.6, 84, 6); for (let i = 0; i < 5; i++) contact(0.52 + i * 0.05, -80 + i * 18, 10, 7); chips(0.74, 14, -PI / 2, 4, 56, -20);
  },
}, 6011);

const finish2 = move("frost_spirit finish 2", {
  is: "Hai nửa viên ngọc giao ước từ hai phía ập vào, khép lại thành một quanh con mồi", back: () => { const g = so(0.28, 0.44); if (g > 0.01) F(1 - s(0.68, 0.9), () => { for (const d of [-1, 1]) for (let i = 0; i < 5; i++) spike(d * (16 + i * 13), 28, -PI / 2 + d * (0.08 + 0.09 * i), (100 - i * 13) * g, 9); }); },
  front: () => { const f = si(0, 0.28), z = s(0.6, 0.8), o = 78 * (1 - f) + 26 * si(0.56, 0.8); F(1 - z, () => { for (const d of [-1, 1]) W(d * o, -14 + 16 * z, 1, d * 0.3 * (1 - f), () => { const q = (V) => V.map(([x, y]) => [d * x, y]); P(q([[-1, -56], [20, -46], [40, -16], [34, 14], [0, 46], [-1, 30], [6, 10], [-3, -10], [5, -30]]), C[1]); P(q([[2, -51], [18, -42], [35, -15], [10, -12], [2, -10], [9, -29]]), d < 0 ? WHITE : C[3]); P(q([[35, -15], [30, 12], [3, 40], [3, 30], [10, 10], [2, -10], [10, -12]]), d < 0 ? X.ice : C[2]); L(d * 35, -15, d * 10, -12, C[1]); L(d * 10, -12, d * 4, 38, C[1]); }); }); contact(0.28, 0, -12, 18); if (u > 0.3) F(1 - s(0.52, 0.6), () => { const V = [[0, -70], [5, -44], [-3, -24], [6, -4], [0, 32]]; for (let i = 0; i < 4; i++) B(...V[i], ...V[i + 1], 3, WHITE); }); chips(0.29, 14, -PI / 2, 5.6, 72, -12); chips(0.58, 12, -PI / 2, 5, 50, -8); },
}, 6012);

const finish3 = move("frost_spirit finish 3", {
  is: "Khu rừng bạch dương trắng mọc kín sau lưng, mọi cành cùng quất mũi băng vào một điểm", back: () => { F(1 - s(0.7, 0.92), () => { for (let i = 0; i < 7; i++) { const x = -66 + i * 22, t = 0.02 * i, g = so(t, t + 0.2), H = 104 * g; P([[x - 7, 28], [x - 5, 28 - H], [x + 5, 28 - H], [x + 7, 28]], C[1]); P([[x - 5, 28], [x - 3.4, 28 - H], [x + 3.4, 28 - H], [x + 5, 28]], i % 2 ? WHITE : X.ice); for (let j = 0; j < 6; j++) if (g > j / 6) L(x - 4 + (j % 2) * 3, 16 - j * 15, x + 1 + (j % 2) * 3, 15 - j * 15, C[0]); } }); },
  front: () => { const z = s(0.56, 0.76); for (let i = 0; i < 9; i++) { const an = PI + (i * PI) / 8, t = 0.12 + 0.012 * i, f = si(t, t + 0.1); if (f > 0) F(1 - z, () => { const d = 96 - 88 * f, q = at(0, -6, an, d); W(...q, 1, an + PI, () => { spike(-62, 0, 0, 60, 8); for (const b of [-1, 1]) { B(-40, 0, -56, b * 13, 4, C[1]); B(-40, 0, -56, b * 13, 1.8, X.ice); } }); }); } contact(0.3, 0, -6, 18); const g = so(0.3, 0.44); if (g > 0.01) F(1 - s(0.7, 0.88), () => rime(g, -58, 58, 9, 34, 7)); chips(0.31, 16, -PI / 2, 5, 76, -8); },
}, 6013);

const finish4 = move("frost_spirit finish 4", {
  is: "Tà váy băng của nữ hoàng xoay một vòng quanh con mồi rồi đông cứng, vương miện khổng lồ sáng sau lưng", back: () => { const g = so(0.24, 0.42); if (g > 0.01) F(1 - s(0.7, 0.92), () => { W(0, -20, g, 0, () => { P([[-60, 34], [-70, -20], [-42, 4], [-30, -42], [-10, 0], [0, -56], [10, 0], [30, -42], [42, 4], [70, -20], [60, 34]], C[1]); P([[-55, 30], [-63, -10], [-40, 11], [-29, -30], [-10, 8], [0, -44], [10, 8], [29, -30], [40, 11], [63, -10], [55, 30]], X.ice); P([[-54, 30], [54, 30], [55, 18], [-55, 18]], C[2]); for (const [x, y] of [[-70, -22], [-30, -44], [0, -58], [30, -44], [70, -22]]) { D(x, y, 6, C[1]); D(x, y, 4, WHITE); } }); }); },
  front: () => {
    const g = so(0, 0.24), c = so(0.24, 0.36), z = si(0.6, 0.84), tw = u * 12 * (1 - c); if (g > 0.01) F(1 - s(0.66, 0.86), () => { const n = 9, top = -30, R0 = 13, R1 = 70 * g - 10 * c; for (let i = 0; i < n; i++) { const a0 = (i / n) * PI, a1 = ((i + 1) / n) * PI, w = 5 * sin(i * 2.1 + tw * 2), q = [[cos(a0) * R0, top], [cos(a1) * R0, top], [cos(a1) * R1, 22 + 7 * sin(a1) + w * 0.4 + 14 * z], [cos((a0 + a1) / 2) * R1 * 1.05, 28 + 14 * z], [cos(a0) * R1, 22 + 7 * sin(a0) + w * 0.4 + 14 * z]]; P(q, [C[2], X.ice, C[3]][(i + ((tw * 1.6) | 0)) % 3]); L(...q[0], ...q[4], C[1]); } B(-R0 - 1, top, R0 + 1, top, 6, C[1]); B(-R0, top, R0, top, 2.6, WHITE); });
    for (const d of [0, PI]) { const f = s(0, 0.3); if (u < 0.5) F(1 - s(0.36, 0.5), () => swath((k) => { const an = d + k * 7; return [cos(an) * (76 - 34 * k), 18 - 76 * k + sin(an) * 9]; }, 8, max(0, f - 0.5), f, X.ice, WHITE, C[1], 14)); }
    contact(0.3, 0, -8, 18); const r = so(0.32, 0.46); if (r > 0.01) F(1 - s(0.72, 0.9), () => { for (let i = 0; i < 7; i++) spike(-60 + i * 20, 30, -PI / 2 + (i - 3) * 0.2, (30 + 9 * (i % 2)) * r, 8); }); chips(0.32, 16, -PI / 2, 4, 78, -4);
  },
}, 6014);

export const frostSpiritStrike = strike;
export const frostSpiritStar2 = star2;
export const frostSpiritFinish2 = finish2;
export const frostSpiritFinish3 = finish3;
export const frostSpiritFinish4 = finish4;
