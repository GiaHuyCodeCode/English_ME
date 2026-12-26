// Batch 10 (heroes 136-150): openings for every ultimate, own pictures for the higher stars and the last shared payoffs.
// Drawn around the point of contact; the hero's hand is at about x = -80 and the floor is y = 25.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, R, S as P, G, W, F, move, pictures, star, petal, flame, heart, sin, cos, PI, min, max, TAU, WHITE } from "./_kit.js";
import { contact, hush, swath, thrown } from "./_blow.js";
import { d, shock, burst } from "./std-d3-kit.js";

const IN = 0.28;
const fade = (fn, x = 0.8, y = 0.97) => F(1 - s(x, y), fn);
const ring = (n, r, fn, rot = 0, flat = 1) => { for (let i = 0; i < n; i++) { const an = rot + (i * TAU) / n; fn(cos(an) * r, sin(an) * r * flat, i, an); } };
const dim = (r = 80) => hush(up(0, 0.08, 0.66, 0.92), r);
const frame = (pts, w, c) => pts.forEach((q, i) => B(...q, ...pts[(i + 1) % pts.length], w, c));
const zap = (x0, y0, x1, y1, seed, c, w = 4) => { let px = x0, py = y0; for (let i = 1; i <= 6; i++) { const k = i / 6, j = i < 6 ? (h(seed * 7 + i + ((u * 16) | 0)) - 0.5) * 16 : 0, x = x0 + (x1 - x0) * k + j, y = y0 + (y1 - y0) * k + j * 0.5; B(px, py, x, y, w, c); L(px, py, x, y, WHITE); px = x; py = y; } };
/** A pointed blade from hilt (x, y) along an. */
const blade = (x, y, an, len, c = X.steel, w = 4, hilt = X.gold) => { const q = (l, n) => [x + cos(an) * l - sin(an) * n, y + sin(an) * l + cos(an) * n]; P([q(-2, w + 1.6), q(len * 0.82, w + 1.2), q(len + 3, 0), q(len * 0.82, -w - 1.2), q(-2, -w - 1.6)], X.black); P([q(0, w), q(len * 0.82, w * 0.8), q(len, 0), q(len * 0.82, -w * 0.8), q(0, -w)], c); L(...q(2, -w * 0.4), ...q(len * 0.85, -w * 0.3), WHITE); B(...q(0, -w - 3), ...q(0, w + 3), 3.4, hilt); B(...q(-1, 0), ...q(-13, 0), 4.4, X.black); };

// ---- Hinata: the eyes, the eight trigrams with their sixty-four points, the soft palm, the twin lions
const trigrams = (r, k = 1) => { if (r < 6) return; for (const f of [1, 0.62]) frame([...Array(8)].map((_, i) => at(0, 0, (i * TAU) / 8 + PI / 8, r * f)).map(([x, y]) => [x, 25 + y * 0.22]), 2, X.purple); for (let i = 0; i < 64 * k; i++) { const an = (i * TAU * 4) / 64, q = r * (0.34 + (0.62 * i) / 64); D(cos(an) * q, 25 + sin(an) * q * 0.22, 1.5, i % 2 ? X.ice : WHITE); } };
const eye = (x, y, k) => W(x, y, k, 0, () => { P([[-15, 0], [-6, -8], [8, -8], [16, 0], [7, 7], [-7, 7]], X.black); P([[-12, 0], [-5, -5.6], [7, -5.6], [13, 0], [6, 5], [-6, 5]], WHITE); O(0, 0, 4.4, 1.4, C[2]); for (const q of [-1, 1]) for (let i = -1; i <= 1; i++) { L(q * 16, i * 3, q * 23, i * 8, X.ice); L(q * 20, i * 6, q * 24, i * 5, X.ice); } });
const softPalm = (x, y, k) => W(x, y, k, 0, () => { B(-22, 3, -8, 1, 10, X.black); B(-22, 3, -8, 1, 7, X.skin); E(-2, 2, 8, 10, X.black); E(-2, 2, 6, 8, X.skin); for (let i = 0; i < 4; i++) { B(2, -5 + i * 4.4, 13, -8 + i * 4.8, 4.4, X.black); B(2, -5 + i * 4.4, 12, -8 + i * 4.8, 2.4, X.skin); } D(2, 2, 3.4, X.ice); });
const lionHead = (x, y, k, jaw) => W(x, y, k, 0, () => { for (let i = 0; i < 9; i++) { const an = PI * 0.45 + (i * PI * 1.25) / 8, [x0, y0] = at(-6, 0, an, 14); P([[-6 + cos(an - 0.3) * 9, sin(an - 0.3) * 9], [x0 + cos(an) * 12 - 6, y0 + sin(an) * 12 + 2 * sin(u * 30 + i)], [-6 + cos(an + 0.3) * 9, sin(an + 0.3) * 9]], i % 2 ? X.purple : X.blue); } P([[-10, -12], [6, -13], [20, -5 - jaw * 3], [8, -1], [-4, 2], [-12, -2]], X.ice); P([[-10, 4], [4, 3 + jaw * 3], [17, 7 + jaw * 7], [4, 12 + jaw * 4], [-10, 11]], X.blue); for (let i = 0; i < 3; i++) P([[6 + i * 4, -1.6], [8 + i * 4, 3.4], [10 + i * 4, -2]], WHITE); D(3, -7, 2.4, WHITE); P([[-8, -12], [-6, -21], [1, -13]], X.ice); });
const hinataTaps = d(
  () => { fade(() => { for (let i = 0; i < 7; i++) { const t = 0.04 + i * 0.055; if (u < t) continue; const x = -10 + (i % 3) * 10, y = -28 + ((i * 17) % 40); if (u - t < 0.1) softPalm(x - 12 + (u - t) * 60, y, 0.9); D(x, y, 3.4, X.purple); D(x, y, 1.6, WHITE); O(x, y, 4 + 60 * min(0.14, u - t), 1.6, X.ice, 1 - s(t, t + 0.2)); } }, 0.62, 0.86); contact(0.44, 0, -8, 12); },
  () => { dim(70); fade(() => trigrams(56 * so(0, 0.2), so(0, 0.5))); },
);
const hinataLions = d(
  () => { const f = si(0.06, IN); fade(() => { lionHead(-64 + 42 * f, -16, 1.2, 1 - s(IN, IN + 0.05)); W(64 - 42 * f, 6, 1, 0, () => lionHead(0, 0, 1.2, 1 - s(IN, IN + 0.05)), 1, true); }, 0.62, 0.86); contact(IN + 0.04, 0, -6, 17); shock(IN + 0.04, 0, -6, 46, X.ice, 5); },
  () => { dim(84); fade(() => trigrams(58 * so(0, 0.2))); },
);
const hinataTurn = d(
  () => { const g = so(0, 0.3); fade(() => { for (let j = 0; j < 4; j++) swath((k) => { const an = u * 17 + j * 1.6 + k * 2.6; return [cos(an) * 40 * g, -6 + sin(an) * 30 * g * (j % 2 ? 1 : 0.55) + (j - 1.5) * 8]; }, 4.4, 0, 1, j % 2 ? X.ice : X.purple, WHITE, X.blue, 12); }, 0.64, 0.9); },
  () => { dim(88); fade(() => { O(0, -6, 42 * so(0, 0.3), 3, X.ice); trigrams(52 * so(0, 0.2)); }); },
);
const hinataOmen = d(
  () => { fade(() => { eye(-30, -50, 1.25 * so(0, 0.2)); eye(30, -50, 1.25 * so(0, 0.2)); softPalm(-52 + 6 * sin(u * 9), -4, 1.7 * so(0.1, 0.34)); }, 0.82, 0.98); },
  () => { dim(92); fade(() => trigrams(66 * so(0, 0.4), so(0.1, 0.7)), 0.82, 0.98); },
);
const hinataStar3 = {
  front: () => { const f = si(0.14, 0.38); fade(() => { swath((k) => [-86 + (-34 + 60 * f + 86) * k, -20 + 6 * sin(k * 9 - u * 18)], 7, 0, 1, X.blue, X.ice, X.black, 12); swath((k) => [-86 + (-34 + 60 * f + 86) * k, 8 + 6 * sin(k * 9 + u * 18)], 7, 0, 1, X.purple, X.ice, X.black, 12); lionHead(-58 + 38 * f, -22, 1.6, 1 - s(0.36, 0.42)); lionHead(-58 + 38 * f, 10, 1.4, 1 - s(0.36, 0.42)); }, 0.64, 0.86); contact(0.4, 0, -6, 20); burst(0.4, 0, -6, 70, 12, X.ice, 5); if (u > 0.4) fade(() => ring(8, 16 + 40 * so(0.4, 0.6), (x, y) => { D(x, -6 + y, 3, X.purple); D(x, -6 + y, 1.4, WHITE); }), 0.6, 0.82); },
  back: () => { dim(100); fade(() => trigrams(70 * so(0, 0.3))); shock(0.4, 0, -6, 80, X.ice, 6); },
};

// ---- Uta: two-tone hair, the microphone stand, the balloon knight, the demon of the forbidden song
const note = (x, y, k, c) => W(x, y, k, 0, () => { E(-3, 8, 7, 5, X.black); B(2, 8, 2, -14, 4.4, X.black); B(2, -14, 11, -8, 4.4, X.black); E(-3, 8, 5, 3.4, c); B(2, 6, 2, -13, 2, c); B(2, -13, 10, -8, 2.4, c); });
const hair = (from, to) => { for (let i = 0; i < 6; i++) swath((k) => [-84 + 150 * k, -52 + i * 5 + 34 * sin(k * PI * 1.1 + u * 3) + i * 2 * k], 8, from, to, i < 3 ? X.red : X.bone, i < 3 ? X.pink : WHITE, X.wine, 16); };
const balloon = (x, y, r, c) => { E(x, y, r + 1.4, r * 1.2 + 1.4, X.black); E(x, y, r, r * 1.2, c); D(x - r * 0.3, y - r * 0.4, r * 0.24, WHITE); L(x, y + r * 1.2, x + 2, y + r * 1.2 + 5, X.bone); };
const knight = (x, y, k) => W(x, y, k, 0, () => { balloon(-4, 2, 11, X.red); balloon(0, -16, 8, X.bone); balloon(-16, -2, 6, X.gold); balloon(8, -2, 6, X.pink); R(-3, -19, 11, 2.4, X.black); balloon(-12, 16, 5, X.bone); balloon(6, 16, 5, X.red); P([[8, -4], [44, -1], [8, 2]], X.gold); P([[8, -9], [16, -1], [8, 7]], X.wine); P([[0, -24], [-10, -36], [3, -28]], X.red); });
const utaKnight = d(
  () => { const f = si(0.04, IN); fade(() => knight(-78 + 34 * f, -4 + 3 * sin(u * 24), 1.25), 0.6, 0.86); contact(IN, -8, -6, 12); thrown(IN, 10, 0, TAU, 58, (x, y, i) => balloon(x, y, 4, i % 2 ? X.red : X.bone), { y: -8, fall: -30 }); },
  () => { dim(74); fade(() => { balloon(-44, -30 - 16 * u, 7, X.gold); balloon(42, -22 - 20 * u, 8, X.red); balloon(56, -44 - 12 * u, 5, X.bone); }); },
);
const utaHair = d(
  () => { const g = so(0.04, IN + 0.1); fade(() => hair(max(0, g - 0.7), g), 0.56, 0.8); contact(IN, 0, -10, 12); thrown(IN, 10, 0, TAU, 56, (x, y, i) => note(x, y, 0.6, i % 2 ? X.red : X.bone), { y: -8, fall: 20 }); },
  () => { dim(72); },
);
const micStand = (x, y, an, k) => W(x, y, k, an, () => { B(0, -34, 0, 30, 3.4, X.black); B(0, -32, 0, 28, 1.6, X.steel); E(0, -40, 8, 10, X.black); E(0, -40, 6, 8, X.steel); L(-5, -43, 5, -43, X.iron); L(-6, -39, 6, -39, X.iron); P([[-10, 34], [0, 27], [10, 34]], X.black); });
const utaOmen = d(
  () => { fade(() => { hair(0, so(0, 0.4)); micStand(-58, -10, 0.25 * sin(u * 7), 1.2 * so(0, 0.16)); note(48, -34 + 5 * sin(u * 11), 2 * so(0.1, 0.3), X.red); note(-28, -50, 1.3 * so(0.2, 0.4), X.bone); }, 0.82, 0.98); },
  () => { dim(96); fade(() => { for (let i = 0; i < 5; i++) L(-90, -34 + i * 7, 70, -34 + i * 7 + 6 * sin(u * 8 + i), X.wine); }, 0.82, 0.98); },
);
const utaStar4 = {
  front: () => { const k = so(0.18, 0.4); fade(() => { micStand(-66, -6, -1.2 + 1.6 * so(0.14, 0.38), 1.2); if (u > 0.36) for (let i = 0; i < 7; i++) { const t = so(0.36 + i * 0.02, 0.56 + i * 0.02), x = -54 + i * 18, y = -70 + 86 * t; if (i !== 3) note(x, y, 1.5, i % 2 ? X.red : X.bone); } }, 0.74, 0.96); contact(0.4, 0, -10, 18); shock(0.4, 0, -10, 70, X.red, 6); for (let i = 0; i < 12; i++) { const x = -60 + i * 10.5, ht = 9 * k * (1 - s(0.82, 0.96)); if (ht > 1) { R(x, 25 - ht, 9, ht, X.bone); if (i % 3) R(x - 2.4, 25 - ht, 4.6, ht * 0.6, X.black); } } },
  back: () => { dim(108); const g = so(0.04, 0.34); fade(() => W(0, -36 + 30 * (1 - g), 1.5 * g, 0, () => { P([[-34, 30], [-22, -6], [22, -6], [34, 30], [12, 16], [0, 30], [-12, 16]], X.black); E(0, -14, 18, 16, X.black); E(0, -13, 15, 13, X.wine); P([[-24, -22], [0, -46], [24, -22]], X.black); R(-28, -25, 56, 5, X.black); P([[-16, -26], [0, -41], [16, -26]], X.red); for (const q of [-1, 1]) { P([[q * 12, -18], [q * 3, -13], [q * 11, -11]], X.gold); B(q * 24, -2, q * 40, 4 + 6 * sin(u * 12 + q), 5, X.black); for (let i = 0; i < 3; i++) B(q * 40, 4 + 6 * sin(u * 12 + q), q * (46 + i * 3), -4 + i * 6, 2.4, X.wine); } for (let i = -3; i <= 3; i++) R(i * 4 - 1.4, -6, 2.8, 4 + (i % 2) * 2, X.bone); }), 0.72, 0.95); },
};

// ---- Megumin: the wide hat, the staff with its red orb, the stacked circles, the blast and the fall on her face
const hat = (x, y, k, an = 0) => W(x, y, k, an, () => { E(0, 6, 22, 6, X.black); E(0, 5, 19, 4, X.brown); P([[-12, 5], [-5, -14], [4, -22], [18, -18], [9, -13], [12, 5]], X.black); P([[-9.6, 3], [-3, -13], [4, -19.6], [12, -17.6], [6, -13], [9.6, 3]], X.wine); R(-11, -1, 22, 4, X.gold); D(0, 1, 2.6, X.red); });
const staff = (x, y, an, k, glow = 1) => W(x, y, k, an, () => { B(0, 22, 0, -20, 5, X.black); B(0, 21, 0, -19, 3, X.brown); O(0, -26, 8, 3, X.gold); D(0, -26, 5.4, X.red); D(-1.6, -28, 1.8, WHITE); if (glow > 0) G(0, -26, 17 * glow, X.orange, 0.8); for (const q of [-1, 1]) B(q * 3, -19, q * 9, -30, 2.4, X.gold); });
const circles = (x, y, r, g, n = 3) => { for (let i = 0; i < n; i++) { const rr = r * (1 - i * 0.2) * so(i * 0.09, i * 0.09 + 0.22) * g, yy = y - i * 13; if (rr < 4) continue; for (const [f, c] of [[1, X.red], [0.7, X.orange]]) frame([...Array(14)].map((_, j) => [x + cos((j * TAU) / 14 + u * (i % 2 ? 5 : -5)) * rr * f, yy + sin((j * TAU) / 14 + u * (i % 2 ? 5 : -5)) * rr * f * 0.26]), 1.8, c); ring(6, rr * 0.85, (dx, dy) => R(x + dx - 1.4, yy + dy - 1.4, 2.8, 2.8, X.gold), u * 4, 0.26); } };
const blast = (x, y, r) => { if (r < 3) return; [[X.wine, 1.16], [X.red, 1], [X.orange, 0.76], [X.gold, 0.5], [WHITE, 0.24]].forEach(([c, f], j) => P([...Array(18)].map((_, i) => at(x, y, (i * TAU) / 18 + j, r * f * (i % 2 ? 0.74 : 1))), c)); };
const meguPose = d(
  () => { const g = so(0, 0.2); fade(() => { staff(-40 + 14 * so(0.1, IN), -10, -0.7 + 1.5 * so(0.1, IN), 1.15); hat(-58, -40, 1.1 * g, -0.2 + 0.1 * sin(u * 9)); }, 0.6, 0.86); contact(IN, 0, -10, 10); burst(IN, 0, -10, 40, 10, X.orange, 4); },
  () => { dim(70); fade(() => circles(0, 22, 34, 1, 1)); },
);
const meguCape = d(
  () => { fade(() => { staff(-56, -4, 0.5, 1); }, 0.5, 0.7); const g = so(IN, IN + 0.2); if (g > 0) fade(() => blast(0, -12, 20 * g), 0.46, 0.64); contact(IN, 0, -12, 14); thrown(IN + 0.1, 8, -PI / 2, 3, 46, (x, y, i) => D(x, y, 3 + (i % 3), X.iron), { y: -14, fall: -10 }); },
  () => { dim(76); fade(() => circles(0, -38, 36, 1, 2)); },
);
const meguRings = d(
  () => { fade(() => { staff(-60, 0, 0.8, 1.2); L(-44, -18, -6, -52, X.gold); D(-44 + 38 * s(0.04, IN), -18 - 34 * s(0.04, IN), 3, WHITE); }, 0.4, 0.6); contact(IN + 0.14, 0, -12, 12); burst(IN + 0.14, 0, -12, 46, 12, X.red, 4); },
  () => { dim(90); const drop = si(IN, IN + 0.14); fade(() => circles(0, -38 + 48 * drop, 40, 1 - 0.4 * drop)); },
);
const meguFall = d(
  () => { fade(() => blast(0, -10, 24 * so(0, 0.2) * (1 - 0.5 * s(0.3, 0.6))), 0.3, 0.55); const g = si(0.1, 0.55); fade(() => { hat(-44 - 14 * g, -44 + 62 * g, 1.1, 2.8 * g); staff(-66, -6 + 26 * g, 1.57 * g, 1, 0); }, 0.8, 0.98); },
  () => { dim(70); },
);
const meguOmen = d(
  () => { fade(() => { staff(-56, -2, 0.55, 1.5 * so(0, 0.18), 0.5 + 0.5 * sin(u * 24)); hat(-60, -46, 1.25 * so(0.05, 0.25), -0.15); thrown(0.2, 12, -PI / 2, 5, 40, (x, y) => D(x, y, 2.4, X.gold), { x: -40, y: -36, fall: -20 }); }, 0.82, 0.98); },
  () => { dim(96); fade(() => circles(8, -32, 52, 1), 0.82, 0.98); },
);
const meguStar2 = {
  front: () => { fade(() => { staff(-72, -6, 0.5 + 0.5 * so(0.1, 0.3), 1.4); hat(-84, -42, 0.9, -0.3); }, 0.6, 0.8); const g = so(0.4, 0.56); if (u > 0.2 && u < 0.4) { const f = si(0.2, 0.4); zap(-56, -36, -56 + 56 * f, -36 - 26 * sin(f * PI) + 36 * f, 3, X.orange, 3); } contact(0.4, 0, -6, 22); if (g > 0) fade(() => { blast(-24, 8, 17 * g); blast(26, 6, 19 * g); blast(0, -46, 30 * g); }, 0.6, 0.86); thrown(0.44, 14, -PI / 2, 4.6, 76, (x, y, i) => D(x, y, 4, i % 2 ? X.iron : X.brown), { y: 16, fall: 90 }); },
  back: () => { dim(108); fade(() => circles(0, -30, 64, 1 - s(0.4, 0.5), 4)); const g = so(0.4, 0.52); if (g > 0) fade(() => { R(-16 * g, -90, 32 * g, 115, X.red); R(-10 * g, -90, 20 * g, 115, X.orange); R(-4 * g, -90, 8 * g, 115, X.gold); E(0, 25, 84 * g, 11 * g, X.wine); E(0, 25, 58 * g, 7 * g, X.orange); }, 0.6, 0.9); shock(0.4, 0, -6, 90, X.gold, 7); },
};

// ---- Erza: the armour changed in a flash, the flower of flying swords
const armour = (x, y, k) => W(x, y, k, 0, () => { P([[-14, -12], [-4, -8], [4, -8], [14, -12], [10, 12], [0, 18], [-10, 12]], X.black); P([[-11, -8], [-3, -5], [3, -5], [11, -8], [8, 10], [0, 15], [-8, 10]], X.steel); L(0, -5, 0, 14, X.gold); D(0, 0, 3, X.red); for (const q of [-1, 1]) { P([[q * 11, -12], [q * 24, -14], [q * 18, -3]], X.black); P([[q * 13, -11], [q * 21, -12], [q * 17, -6]], X.steel); for (let i = 0; i < 4; i++) P([[q * 14, -6 + i * 5], [q * (36 - i * 4), -22 + i * 9], [q * 15, -1 + i * 5]], i % 2 ? X.steel : WHITE); } });
const bloom = (n, r, inward, rot) => { for (let i = 0; i < n; i++) { const an = rot + (i * TAU) / n, [x, y] = at(0, -8, an, r); blade(x, y, inward ? an + PI : an, 24, i % 2 ? X.steel : X.bone, 3.4, i % 2 ? X.gold : X.red); } };
const erzaRequip = d(
  () => { const g = so(0.02, 0.16); fade(() => armour(-52, -12, 1.2 * g), 0.52, 0.72); if (u > IN - 0.06) { const sw = so(IN - 0.06, IN + 0.06); fade(() => { blade(-24, -14, -2.2 + 2.6 * sw, 46, X.steel, 5); swath((k) => at(-24, -14, -2.2 + 2.6 * k, 40), 8, 0, sw, X.red, X.gold, X.wine, 10); }, 0.56, 0.8); } contact(IN + 0.04, 6, -8, 13); },
  () => { dim(76); fade(() => { R(-62, -90, 20 * (1 - s(0, 0.3)), 115, WHITE); burst(0, -52, -12, 34, 10, X.gold, 3); }, 0.5, 0.7); },
);
const erzaBloom = d(
  () => { const f = si(IN - 0.04, IN + 0.14); fade(() => bloom(8, 52 - 30 * f, true, u * 3), 0.56, 0.82); contact(IN + 0.14, 0, -8, 14); thrown(IN + 0.14, 10, 0, TAU, 50, (x, y, i) => petal(x, y, i + u * 8, 8, 3, i % 2 ? X.red : X.pink), { y: -8, fall: 30 }); },
  () => { dim(84); fade(() => ring(8, 30 * so(0.04, 0.3), (x, y, i, an) => petal(x, -8 + y, an, 24 * so(0.1, 0.36), 8, X.wine), u * 2)); },
);
const erzaOmen = d(
  () => { fade(() => { armour(-54, -14, 1.5 * so(0, 0.2)); for (let i = 0; i < 9; i++) { const g = so(0.1 + i * 0.03, 0.22 + i * 0.03), an = PI + (i * PI) / 8, [x, y] = at(0, -6, an, 52); if (g > 0) blade(x, y, -PI / 2 + (i - 4) * 0.16, 26 * g, i % 2 ? X.steel : X.bone, 3.4); } }, 0.82, 0.98); },
  () => { dim(96); fade(() => ring(12, 58, (x, y) => star(x, -8 + y, 5 * so(0, 0.3), u * 5, X.gold, 4, 0.3), u), 0.82, 0.98); },
);
const erzaStar3 = {
  front: () => { const f = si(0.34, 0.5); fade(() => { armour(-70, -14, 1.3 * so(0, 0.16)); bloom(10, 58 - 32 * f, true, u * 4); }, 0.68, 0.88); contact(0.5, 0, -8, 20); burst(0.5, 0, -8, 70, 14, X.gold, 5); thrown(0.5, 18, 0, TAU, 74, (x, y, i) => petal(x, y, i + u * 8, 10, 4, i % 3 ? X.red : X.pink), { y: -8, fall: 30 }); },
  back: () => { dim(108); fade(() => { const g = so(0.04, 0.3); O(0, -8, 62 * g, 3, X.gold); O(0, -8, 54 * g, 1.4, X.red); bloom(16, 70 * g, false, -u * 3); }, 0.68, 0.9); shock(0.5, 0, -8, 82, X.red, 6); },
};

// ---- Chisato: the pistol of red rubber rounds that open like flowers, the cafe tray and cup
const gun = (x, y, k, an = 0) => W(x, y, k, an, () => { R(-14, -8, 32, 10, X.black); R(-12, -6, 28, 6, X.steel); P([[-12, 0], [-2, 0], [-6, 16], [-16, 14]], X.black); P([[-10, 1], [-4, 1], [-8, 13], [-13, 12]], X.iron); R(-2, 2, 7, 4, X.black); R(14, -5, 3, 3, X.red); });
const redBloom = (x, y, r) => { if (r < 3) return; for (let i = 0; i < 9; i++) { const an = (i * TAU) / 9 + r * 0.02; petal(x, y, an, r * (i % 2 ? 1 : 0.74), r * 0.2, i % 2 ? X.red : X.wine); const [ex, ey] = at(x, y, an + 0.3, r * 1.25); L(x, y, ex, ey, X.red); D(ex, ey, 1.6, X.pink); } D(x, y, r * 0.24, X.gold); };
const cup = (x, y, k) => W(x, y, k, 0, () => { E(2, 14, 18, 4.4, X.black); E(2, 13, 15, 2.6, X.bone); P([[-11, -6], [11, -6], [8, 12], [-8, 12]], X.black); P([[-9, -4], [9, -4], [6, 10], [-6, 10]], X.bone); O(12, 2, 4.4, 2.6, X.bone); E(0, -5, 9, 2.6, X.brown); for (let i = -1; i <= 1; i++) swath((q) => [i * 5 + 3 * sin(q * 7 + u * 14 + i), -9 - 18 * q], 2.6, 0, 1, X.bone, WHITE, X.iron, 8); });
const shot = (t, y0, x1, y1, r) => { const f = s(t, t + 0.1); if (f > 0 && f < 1) { const x = -52 + (x1 + 52) * f, y = y0 + (y1 - y0) * f; B(x - 14, y - (y1 - y0) * 0.2, x, y, 3, X.pink); D(x, y, 3.6, X.red); } const g = so(t + 0.1, t + 0.22); if (g > 0) fade(() => redBloom(x1, y1, r * g), t + 0.42, t + 0.66); };
const chisatoShot = d(
  () => { fade(() => { gun(-66, -12, 1.2, -0.3 * up(0.1, 0.13, 0.16, 0.24)); }, 0.6, 0.8); contact(0.1, -44, -16, 8); shot(0.1, -14, -6, -14, 20); },
  () => { dim(70); },
);
const chisatoDodge = d(
  () => { fade(() => { for (let i = 0; i < 3; i++) { const g = s(i * 0.05, i * 0.05 + 0.1), x = -66 + i * 20; F(g * (0.4 + i * 0.3), () => { D(x + 12, -26, 7, X.wine); P([[x + 6, -20], [x + 17, -17], [x + 3, 8], [x - 9, 6]], X.red); B(x - 4, 7, x - 12, 25, 5, X.wine); B(x, 7, x + 8, 24, 5, X.wine); }); } for (let i = 0; i < 4; i++) { const k = (u * 4 + i * 0.27) % 1; L(20 - 110 * k, -40 + i * 7, 34 - 110 * k, -42 + i * 7, X.gold); } gun(-20 + 6 * so(0.1, IN), -10, 1); }, 0.5, 0.7); contact(IN + 0.06, -2, -10, 13); if (u > IN + 0.06) fade(() => redBloom(0, -10, 22 * so(IN + 0.06, IN + 0.2)), 0.6, 0.84); },
  () => { dim(70); },
);
const chisatoBouquet = d(
  () => { fade(() => gun(-68, -8, 1.2), 0.62, 0.82); shot(0.06, -10, -18, -30, 15); shot(0.15, -10, 16, 6, 16); shot(0.24, -10, -6, -6, 21); contact(0.34, -6, -6, 13); },
  () => { dim(76); },
);
const chisatoOmen = d(
  () => { fade(() => { cup(-48, -26, 1.7 * so(0, 0.2)); gun(50, -40, 1.4 * so(0.12, 0.32), PI - 0.25 + u); E(-48, 8, 28 * so(0, 0.2), 6, X.black); E(-48, 6, 25 * so(0, 0.2), 4, X.steel); for (let i = 0; i < 4; i++) D(30 + i * 9, -8 + 12 * sin(u * 9 + i), 3.6, X.red); }, 0.82, 0.98); },
  () => { dim(92); },
);
const chisatoStar3 = {
  front: () => { const kick = sin(u * 90) * up(0.12, 0.16, 0.5, 0.56); fade(() => gun(-78 + 2 * kick, -12, 1.5, -0.08 * kick), 0.66, 0.84); shot(0.14, -18, -22, -26, 17); shot(0.22, -18, 20, -36, 15); shot(0.3, -18, -18, 8, 16); shot(0.38, -18, 26, 4, 18); shot(0.48, -18, 0, -10, 32); contact(0.58, 0, -10, 18); thrown(0.58, 16, -PI / 2, 5, 62, (x, y, i) => petal(x, y, i + u * 9, 8, 3, X.red), { y: -12, fall: 60 }); },
  back: () => { dim(104); shock(0.58, 0, -10, 80, X.red, 6); },
};

// ---- Raiden: the blade drawn from her chest, the eye, the sky cut in two, electric cherry blossom
const sakura = (x, y, r) => { if (r < 2) return; for (let i = 0; i < 5; i++) { const an = (i * TAU) / 5 + u * 3; petal(x, y, an, r, r * 0.42, i % 2 ? X.pink : X.purple); } D(x, y, r * 0.24, WHITE); };
const purpleEye = (x, y, k, open) => W(x, y, k, 0, () => { const o = max(0.08, open); P([[-28, 0], [-8, -13 * o], [12, -12 * o], [28, -3], [10, 10 * o], [-10, 10 * o]], X.black); P([[-23, 0], [-7, -10 * o], [11, -9 * o], [23, -2], [9, 7.4 * o], [-8, 7.4 * o]], WHITE); E(0, -1, 9, 9 * o, X.purple); E(0, -1, 2.4, 7 * o, X.black); D(-3, -4 * o, 2, WHITE); L(-30, -8, 26, -14, X.purple); });
const tomoe = (x, y, r) => ring(3, r, (dx, dy, i, an) => { D(x + dx, y + dy, r * 0.28, X.purple); B(x + dx, y + dy, ...at(x, y, an + 1.1, r * 1.15), r * 0.14, X.purple); });
const raidenBlossom = d(
  () => { const g = so(0.06, IN + 0.04); fade(() => { if (g > 0) { zap(-72, 8, -72 + 96 * g, 8 - 34 * g, 2, X.purple, 5); blade(-80 + 46 * g, 11 - 17 * g, -0.34, 52, X.purple, 4); } }, 0.54, 0.76); contact(IN + 0.04, 6, -16, 12); thrown(IN + 0.04, 9, 0, TAU, 56, (x, y, i) => sakura(x, y, 6 + (i % 3)), { y: -14, fall: 40 }); },
  () => { dim(82); fade(() => { sakura(-44, -40, 13 * so(0, 0.2)); sakura(40, -30, 10 * so(0.1, 0.3)); }); },
);
const raidenDraw = d(
  () => { const g = so(0.04, IN - 0.04), sw = so(IN - 0.02, IN + 0.08); fade(() => { G(-62, -8, 18, X.purple, 0.9); D(-62, -8, 7 * (1 - sw) + 1, WHITE); tomoe(-62, -8, 10); blade(-62, -8, -2.4 + 2.8 * sw, 76 * g, X.purple, 5); zap(-62, -8, ...at(-62, -8, -2.4 + 2.8 * sw, 80 * g), 5, X.purple, 2.4); if (sw > 0) swath((k) => at(-62, -8, -2.4 + 2.8 * k, 72), 10, 0, sw, X.purple, X.pink, X.black, 14); }, 0.52, 0.74); contact(IN + 0.06, 4, -8, 14); },
  () => { dim(84); },
);
const cleave = (t, x0, y0, x1, y1) => { const g = so(t, t + 0.08); if (g <= 0) return; fade(() => { const x = x0 + (x1 - x0) * g, y = y0 + (y1 - y0) * g; B(x0, y0, x, y, 9, X.black); B(x0, y0, x, y, 5.4, X.purple); L(x0, y0, x, y, WHITE); }, t + 0.3, t + 0.54); };
const raidenEye = d(
  () => { cleave(IN, -58, -46, 46, 22); contact(IN + 0.05, 0, -12, 12); thrown(IN + 0.08, 8, 0, TAU, 48, (x, y, i) => sakura(x, y, 5), { y: -12 }); },
  () => { dim(90); fade(() => purpleEye(0, -52, 1.3, so(0, 0.2)), 0.6, 0.82); },
);
const raidenOmen = d(
  () => { fade(() => { purpleEye(0, -52, 1.7 * so(0, 0.16), so(0.08, 0.3)); G(-60, -4, 20, X.purple, 0.9); blade(-60, -4, -1.9, 66 * so(0.26, 0.6), X.purple, 5); tomoe(-60, -4, 12 * so(0.1, 0.3)); }, 0.82, 0.98); },
  () => { dim(100); fade(() => { ring(6, 62, (x, y) => tomoe(x, -8 + y * 0.8, 7 * so(0.1, 0.4)), u * 2); }, 0.82, 0.98); },
);
const raidenStar2 = {
  front: () => { const g = si(0.26, 0.38); fade(() => { blade(-70, -20, -1.9 + 2.9 * so(0.2, 0.4), 62, X.purple, 5); if (g > 0) { const y = -96 + 121 * g; B(-4, -96, 4, y, 12, X.black); B(-4, -96, 4, y, 8, X.purple); B(-4, -96, 4, y, 2.6, WHITE); } }, 0.66, 0.86); contact(0.38, 2, -6, 18); thrown(0.4, 16, 0, TAU, 76, (x, y, i) => sakura(x, y, 6 + (i % 3)), { y: -8, fall: 40 }); },
  back: () => { dim(108); const g = so(0.4, 0.56); fade(() => { purpleEye(0, -56, 1.5, so(0.04, 0.2) * (1 - g)); if (g > 0) { const o = 22 * g; P([[-4 - o, -96], [-30 - o, -60], [-52 - o, -14], [-34 - o, 25], [4 - o, 25]], X.wine, 0.75); P([[-4 + o, -96], [24 + o, -58], [50 + o, -18], [30 + o, 25], [4 + o, 25]], X.purple, 0.75); zap(-4 - o, -96, 4 - o, 25, 7, X.pink, 4); zap(-4 + o, -96, 4 + o, 25, 9, X.pink, 4); } }, 0.7, 0.94); },
};

// ---- Keqing: the jade hairpin thrown as a mark, the blink to it, the net of swords
const pin = (x, y, an, k = 1) => W(x, y, k, an, () => { B(-16, 0, 10, 0, 4.4, X.black); B(-15, 0, 9, 0, 2.4, X.gold); P([[10, -4], [22, 0], [10, 4]], X.purple); D(-17, 0, 5, X.black); D(-17, 0, 3.4, X.purple); for (const q of [-1, 1]) petal(-17, 0, PI + q * 0.6, 11, 3, X.purple, X.gold); });
const sigil = (x, y, r) => { if (r < 2) return; frame([[x, y - r], [x + r * 0.7, y], [x, y + r], [x - r * 0.7, y]], 2.4, X.purple); star(x, y, r * 0.6, 0, X.gold, 4, 0.3); };
const keqingBlink = d(
  () => { const f = si(0.02, 0.18); fade(() => { if (f < 1) pin(-78 + 92 * f, -24 + 6 * f, 0.07, 1.1); sigil(14, -18, 18 * so(0.18, 0.3)); }, 0.4, 0.5); if (u > IN + 0.06) { fade(() => zap(-78, -10, 12, -18, 4, X.purple, 6), 0.4, 0.56); fade(() => { blade(30, -30, PI - 0.5, 40, X.purple, 3.4); swath((k) => [26 - 56 * k, -40 + 44 * k], 9, 0, so(IN + 0.06, IN + 0.16), X.purple, X.gold, X.black, 10); }, 0.56, 0.82); } contact(IN + 0.1, 0, -14, 14); },
  () => { dim(80); },
);
const keqingRain = d(
  () => { fade(() => { for (let i = 0; i < 6; i++) { const x = -46 + i * 18, t = 0.04 + i * 0.035, f = si(t, t + 0.16); if (u > t) blade(x, -84 + 84 * f, PI / 2, 26, X.purple, 3.4); } const g = s(IN + 0.14, IN + 0.26); if (g > 0) F(g, () => { for (let i = 0; i < 4; i++) { zap(-46 + i * 18, 6, -46 + (i + 2) * 18, 20, i + 3, X.purple, 2); zap(-46 + i * 18, 20, -46 + (i + 2) * 18, 6, i + 11, X.purple, 2); } }); }, 0.6, 0.86); contact(IN, 0, -10, 10); },
  () => { dim(84); },
);
const keqingOmen = d(
  () => { fade(() => { pin(-50, -30, -0.6 + 0.2 * sin(u * 10), 2 * so(0, 0.2)); ring(5, 46, (x, y, i) => blade(x, -10 + y * 0.8, (i * TAU) / 5 + u * 3, 18 * so(0.1 + i * 0.05, 0.3 + i * 0.05), X.purple, 3), u * 2); sigil(44, -40, 14 * so(0.3, 0.5)); }, 0.82, 0.98); },
  () => { dim(94); fade(() => { for (let i = 0; i < 16; i++) star(-70 + 140 * h(i), -70 + 70 * h(i + 9), 4 * so(0, 0.3), u * 3, i % 2 ? X.gold : X.purple, 4, 0.3); }, 0.82, 0.98); },
);
const points5 = [...Array(5)].map((_, i) => at(0, -10, -PI / 2 + (i * TAU) / 5, 46));
const keqingStar2 = {
  front: () => { fade(() => { pin(-72, -26, -0.2, 1.3 * (1 - s(0.16, 0.2))); points5.forEach(([x, y], i) => { const t = 0.14 + i * 0.05; if (u > t) { pin(x, y, -PI / 2 + (i * TAU) / 5 + PI, 0.9); sigil(x, y, 9 * so(t, t + 0.1)); if (u < t + 0.08) zap(...points5[(i + 3) % 5], x, y, i, X.purple, 4); } }); }, 0.66, 0.88); contact(0.46, 0, -10, 18); if (u > 0.46) fade(() => points5.forEach((q, i) => zap(...q, ...points5[(i + 2) % 5], i + 2, X.purple, 3.4)), 0.64, 0.86); if (u > 0.5) fade(() => { for (let i = 0; i < 5; i++) blade(-44 + i * 22, -88 + 82 * si(0.5 + i * 0.02, 0.66 + i * 0.02), PI / 2, 22, X.purple, 3); }, 0.82, 0.96); },
  back: () => { dim(108); shock(0.46, 0, -10, 80, X.gold, 6); },
};

// ---- Misaka: iron sand and scrap pulled by the field, the coin
const coin = (x, y, r, sq) => { if (r < 2) return; E(x, y, r * sq + 1.6, r + 1.6, X.black); E(x, y, r * sq, r, X.gold); E(x, y, r * sq * 0.66, r * 0.66, X.straw); L(x, y - r * 0.5, x, y + r * 0.5, WHITE); };
const sparks = (x, y, r, n = 4) => { for (let i = 0; i < n; i++) zap(x, y, ...at(x, y, (i * TAU) / n + h(i + ((u * 12) | 0)), r), i + 1, X.blue, 2.6); };
const sand = d(
  () => { const g = so(0.04, IN + 0.06); fade(() => { swath((k) => [-78 + 92 * k, -6 - 30 * sin(k * PI) * (1 - 1.6 * s(IN, IN + 0.14))], 9, 0, g, X.black, X.iron, X.blue, 18); for (let i = 0; i < 26; i++) { const k = h(i) * g, x = -78 + 92 * k; P([at(x, -6 - 30 * sin(k * PI), i + u * 20, 7), at(x + 3, -6 - 30 * sin(k * PI), i + 2 + u * 20, 3), at(x - 3, -4 - 30 * sin(k * PI), i + 4, 3)], i % 3 ? X.black : X.iron); } sparks(-78, -6, 16); }, 0.58, 0.82); contact(IN + 0.04, 4, -10, 12); thrown(IN + 0.04, 14, 0, 2.4, 56, (x, y) => R(x - 2, y - 2, 4, 4, X.black), { y: -8, fall: 40 }); },
  () => { dim(78); },
);
const manhole = (x, y, k, spin) => W(x, y, k, 0, () => { const sq = 0.3 + 0.7 * abs(cos(spin)); E(0, 0, 20 * sq + 2, 22, X.black); E(0, 0, 20 * sq, 20, X.iron); E(0, 0, 14 * sq, 14, X.steel); E(0, 0, 11 * sq, 11, X.iron); for (let i = -1; i <= 1; i++) L(-9 * sq, i * 6, 9 * sq, i * 6, X.black); });
const abs = Math.abs;
const scrap = d(
  () => { const f = si(0.1, IN + 0.02), g = s(IN + 0.02, 0.6); fade(() => manhole(-66 + 50 * f - 14 * g, -6 - 18 * sin(f * PI) - 36 * g, 1.15, u * 22), 0.56, 0.8); fade(() => sparks(-70 + 48 * f, -6, 22, 5), 0.3, 0.44); contact(IN + 0.02, -4, -8, 14); thrown(IN + 0.02, 12, 0, TAU, 60, (x, y, i) => (i % 3 ? R(x - 4, y - 1.6, 8, 3.2, X.iron) : O(x, y, 3.4, 2, X.steel)), { y: -8 }); },
  () => { dim(76); },
);
const misakaOmen = d(
  () => { fade(() => { coin(-56, -24 - 26 * sin(min(1, u * 1.6) * PI), 14 * so(0, 0.14), abs(cos(u * 30))); sparks(-56, -2, 24, 6); zap(-56, -2, 40, -60, 9, X.blue, 3); zap(-56, -2, 50, -30, 13, X.blue, 2.6); }, 0.82, 0.98); },
  () => { dim(96); fade(() => { O(0, -10, 56 * so(0, 0.4), 2.4, X.blue); ring(8, 56 * so(0, 0.4), (x, y, i) => sparks(x, -10 + y, 8, 3), u * 3); }, 0.82, 0.98); },
);

// ---- Kaguya: the long bow of kyudo, the folding fan that cuts the wind, one arrow
const bow = (x, y, k, draw) => W(x, y, k, 0, () => { const up0 = [[6, -40], [-4, -34], [-9, -20], [-4, -8], [-6, 0], [-4, 8], [-9, 16], [-4, 22], [3, 26]]; for (let i = 0; i < up0.length - 1; i++) { B(...up0[i], ...up0[i + 1], 4.4, X.black); B(...up0[i], ...up0[i + 1], 2.4, X.brown); } L(6, -40, 8 - 22 * draw, -6, X.bone); L(8 - 22 * draw, -6, 3, 26, X.bone); R(-9, -3, 7, 7, X.red); });
const arrow = (x, y, k) => W(x, y, k, 0, () => { B(-34, 0, 4, 0, 3.4, X.black); B(-33, 0, 3, 0, 1.8, X.bone); P([[2, -4.4], [14, 0], [2, 4.4]], X.steel); for (const q of [-1, 1]) P([[-34, 0], [-28, q * 7], [-20, q * 1.4]], q < 0 ? WHITE : X.red); });
const kamon = (x, y, r) => { if (r < 3) return; O(x, y, r, 2.4, X.gold); ring(4, r * 0.5, (dx, dy, i, an) => petal(x + dx * 0.3, y + dy * 0.3, an, r * 0.64, r * 0.3, X.red, X.bone), PI / 4); D(x, y, r * 0.16, X.gold); };
const fanShape = (x, y, k, open, an) => W(x, y, k, an, () => { for (let i = 0; i < 7; i++) { const a0 = -1.2 * open + (i * 2.4 * open) / 7, a1 = a0 + (2.4 * open) / 7; P([[0, 0], at(0, 0, a0, 30), at(0, 0, a1, 30)], i % 2 ? X.bone : WHITE); L(0, 0, ...at(0, 0, a0, 30), X.brown); } const rim = [...Array(9)].map((_, i) => at(0, 0, -1.2 * open + (i * 2.4 * open) / 8, 30)); for (let i = 0; i < 8; i++) B(...rim[i], ...rim[i + 1], 3, X.red); D(0, 0, 3, X.gold); });
const gale = (t0, t1, y, k) => { const f = s(t0, t1); if (f <= 0 || f >= 1) return; const x = -62 + 88 * f; for (const [dx, w, c] of [[0, 7, WHITE], [-9, 4.4, X.bone], [-16, 2.4, X.steel]]) swath((q) => { const a0 = -1.2 + 2.4 * q; return [x + dx + cos(a0) * 16 * k, y + sin(a0) * 28 * k]; }, w * k, 0, 1, c, WHITE, X.wine, 10); };
const kyudo = d(
  () => { const rel = s(IN - 0.06, IN - 0.04); fade(() => { bow(-72, -6, 1.15, so(0, 0.16) * (1 - rel)); arrow(rel ? -56 + 62 * si(IN - 0.05, IN + 0.02) : -58 - 10 * so(0, 0.16), -13, 1.1); }, 0.62, 0.84); contact(IN + 0.02, 6, -13, 10); shock(IN + 0.02, 0, -10, 40, X.bone, 4); },
  () => { dim(76); fade(() => kamon(0, -48, 15 * so(0.1, 0.3))); },
);
const archerOmen = d(
  () => { fade(() => { bow(-58, -12, 1.5 * so(0, 0.2), so(0.2, 0.7)); arrow(-42 - 14 * so(0.2, 0.7), -21, 1.3); kamon(46, -38, 19 * so(0.1, 0.34)); fanShape(30, 20, 0.9, so(0.2, 0.5), -PI / 2); }, 0.82, 0.98); },
  () => { dim(92); fade(() => { for (const r of [50, 36, 22]) O(0, -8, r * so(0, 0.3), 2.4, r === 36 ? X.wine : X.bone); }, 0.82, 0.98); },
);
const archerStar1 = {
  front: () => { const snap = so(0.12, 0.22); fade(() => fanShape(-72, -6, 1.3, snap, -0.6 + 1.1 * so(0.28, 0.4)), 0.68, 0.88); gale(0.22, 0.42, -26, 1); gale(0.3, 0.5, 6, 1); gale(0.38, 0.56, -10, 1.6); contact(0.54, 4, -10, 16); if (u > 0.54) fade(() => { const g = so(0.54, 0.62); for (const [x0, y0, x1, y1] of [[-28, -38, 30, 16], [30, -34, -26, 18], [-36, -6, 36, -14]]) { B(x0, y0, x0 + (x1 - x0) * g, y0 + (y1 - y0) * g, 3.4, WHITE); } }, 0.68, 0.88); thrown(0.54, 12, 0, TAU, 60, (x, y, i) => petal(x, y, i + u * 8, 8, 3, i % 2 ? X.red : X.pink), { y: -8 }); },
  back: () => { dim(96); fade(() => kamon(0, -46, 24 * so(0.1, 0.34))); },
};
const archerStar4 = {
  front: () => { const rel = s(0.34, 0.36), x = rel ? -48 + 56 * si(0.35, 0.46) : -48 - 14 * so(0.1, 0.32); fade(() => { bow(-68, -10, 1.6, so(0.06, 0.32) * (1 - rel)); arrow(x, -19, 1.7); if (rel && u < 0.56) { B(-60, -19, x - 30, -19, 6, X.bone); L(-70, -19, x, -19, WHITE); } }, 0.72, 0.92); contact(0.46, 8, -18, 20); burst(0.46, 8, -18, 74, 14, X.bone, 5); thrown(0.46, 14, 0, TAU, 66, (x0, y0, i) => star(x0, y0, 4.4, i + u * 5, i % 2 ? X.gold : WHITE, 4, 0.3), { y: -16 }); },
  back: () => { dim(108); const g = so(0, 0.3); fade(() => { D(8, -38, 34 * g, X.bone); D(8, -38, 30 * g, WHITE); D(-1, -46, 7 * g, X.bone); D(20, -30, 5 * g, X.bone); kamon(8, -38, 20 * so(0.46, 0.6)); }, 0.72, 0.94); shock(0.46, 0, -16, 80, X.gold, 6); },
};

// ---- Mikasa: the long red scarf, the straight fall, the broken blades, the gas
const scarf = (path, from = 0, to = 1, w = 9) => swath(path, w, from, to, X.red, X.pink, X.wine, 16);
const flutter = (x0, y0, x1, y1, amp = 8) => (k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + amp * sin(k * 9 - u * 22) * (1 - k)];
const gear = (x, y, an, len = 34) => blade(x, y, an, len, X.steel, 3.4, X.iron);
const steam = (x, y, g) => { for (let i = 0; i < 6; i++) D(x - i * 8 * g, y + 4 * sin(i * 2 + u * 9), (3 + i * 1.6) * g, i % 2 ? X.bone : X.steel, 1 - i * 0.13); };
const scarfGas = d(
  () => { const [x, f] = [-70 + 74 * si(0.04, IN), si(0.04, IN)]; fade(() => { steam(x - 22, 2, f); scarf(flutter(x - 62, -28, x - 8, -18, 11)); gear(x - 18, -10, -0.15); gear(x - 14, 2, 0.12); }, 0.46, 0.66); contact(IN, 2, -8, 12); if (u > IN) fade(() => { const g = so(IN, IN + 0.1); B(-26, -32, -26 + 54 * g, -32 + 40 * g, 4, WHITE); B(28, -34, 28 - 54 * g, -34 + 42 * g, 4, WHITE); }, 0.46, 0.68); },
  () => { dim(74); },
);
const scarfHook = d(
  () => { const g = so(0, 0.12), f = si(0.14, IN + 0.04); fade(() => { L(-78, -12, -78 + 96 * g, -12 - 36 * g, X.black); P([[12, -52], [24, -50], [16, -42]], X.iron); const x = -68 + 64 * f, y = -10 - 26 * f; scarf(flutter(-84, 14, x - 8, y - 4, 10)); gear(x, y, -0.2 + u * 20 * f, 30); }, 0.52, 0.74); contact(IN + 0.04, 0, -30, 11); thrown(IN + 0.04, 8, 0, 3, 46, (x, y) => R(x - 2, y - 2, 4, 4, X.gold), { y: -28 }); },
  () => { dim(74); },
);
const scarfDrop = d(
  () => { const f = si(0.06, IN); fade(() => { scarf(flutter(-10, -92, -6, -70 + 62 * f, 14), 0, 1, 11); gear(-2, -62 + 46 * f, PI / 2, 42); }, 0.5, 0.7); if (u > IN - 0.04) fade(() => { const g = so(IN - 0.04, IN + 0.08); B(0, -74, 0, -74 + 99 * g, 9, X.wine); B(0, -74, 0, -74 + 99 * g, 4, WHITE); }, 0.52, 0.76); contact(IN + 0.04, 0, -8, 13); thrown(IN + 0.06, 10, -PI / 2, 3, 46, (x, y) => R(x - 3, y - 2, 6, 4, X.brown), { y: 20 }); },
  () => { dim(82); },
);
const shards = d(
  () => { fade(() => scarf(flutter(-96, -20, -54, -12, 9)), 0.6, 0.82); for (let i = 0; i < 5; i++) { const t = 0.02 + i * 0.035, f = s(t, t + 0.16); if (f > 0) fade(() => { const x = -68 + 68 * f, y = -18 + i * 7 - 8; P([[x - 10, y + 3], [x + 2, y - 4], [x + 12, y - 1], [x - 2, y + 4]], X.black); P([[x - 7, y + 2], [x + 2, y - 2], [x + 9, y - 1], [x - 2, y + 2]], X.steel); L(x - 22, y, x - 10, y, WHITE); }, 0.5 + i * 0.02, 0.7); } contact(0.2, 2, -12, 11); },
  () => { dim(70); },
);
const scarfOmen = d(
  () => { fade(() => { scarf(flutter(-92, -52, 52, -36, 18), 0, so(0, 0.4), 13); scarf(flutter(-84, -22, -8, -44, 10), 0, so(0.1, 0.45), 7); gear(-60, -2, -1.2 - 0.2 * sin(u * 8), 46 * so(0.2, 0.4)); gear(-48, 8, -0.6, 46 * so(0.25, 0.45)); steam(-62, 20, so(0.2, 0.6)); }, 0.82, 0.98); },
  () => { dim(92); },
);
const scarfStar2 = {
  front: () => { const g = so(0, 0.3); fade(() => { const an = u * 22; for (let i = 0; i < 2; i++) { const q = an + i * PI, [x, y] = [cos(q) * 40, -8 + sin(q) * 16]; if (sin(q) > 0) { gear(x, y, q + 1.4, 30); } } for (let j = 0; j < 3; j++) scarf((k) => { const a0 = an * 0.7 + j * 2 + k * 3.4; return [cos(a0) * (20 + 26 * k) * g, 14 - j * 19 + sin(a0) * 11]; }, 0, 1, 7); }, 0.7, 0.9); contact(0.36, 0, -8, 16); if (u > 0.36) fade(() => { for (let i = 0; i < 4; i++) { const k = so(0.36 + i * 0.05, 0.44 + i * 0.05), an = -0.7 + i * 1.3; L(-cos(an) * 30 * k, -8 - sin(an) * 30 * k, cos(an) * 30 * k, -8 + sin(an) * 30 * k, WHITE); B(-cos(an) * 30 * k, -8 - sin(an) * 30 * k, cos(an) * 30 * k, -8 + sin(an) * 30 * k, 2.4, X.bone); } }, 0.66, 0.86); },
  back: () => { dim(104); fade(() => { for (let j = 0; j < 3; j++) scarf((k) => { const a0 = u * 15 + j * 2 + PI + k * 2.6; return [cos(a0) * 52, 8 - j * 22 + sin(a0) * 12]; }, 0, so(0, 0.3), 8); }, 0.7, 0.9); },
};
const spear = (x, y, an) => W(x, y, 1, an, () => { B(-22, 0, 12, 0, 7, X.black); B(-21, 0, 11, 0, 4.4, X.steel); P([[12, -6], [26, 0], [12, 6]], X.black); P([[13, -3.4], [22, 0], [13, 3.4]], X.gold); R(-8, -4, 5, 8, X.red); flame(-24, 0, 9, -1.57 + 0.2 * sin(u * 40)); });
const scarfStar3 = {
  front: () => { const f = si(0.14, 0.36); fade(() => { scarf(flutter(-104, -26, -68, -14, 10)); gear(-70, 2, -0.3, 30); }, 0.62, 0.82); if (u > 0.1 && u < 0.4) fade(() => { for (const [y0, y1] of [[-24, -20], [6, 2]]) { const x = -54 + 58 * f, y = y0 + (y1 - y0) * f; steam(x - 24, y, 0.8); spear(x, y, 0.05); } }, 0.39, 0.4); if (u >= 0.4 && u < 0.52) { spear(-4, -20, 0.05); spear(-4, 2, 0.05); D(-20, -24, 3 * (((u * 30) | 0) % 2), X.red); } contact(0.52, 0, -8, 24); if (u > 0.52) fade(() => { const g = so(0.52, 0.66); blast(-18, -18, 16 * g); blast(20, 6, 18 * g); blast(14, -40, 13 * g); }, 0.64, 0.86); thrown(0.52, 16, 0, TAU, 72, (x, y, i) => R(x - 2.4, y - 2.4, 4.8, 4.8, i % 2 ? X.iron : X.orange), { y: -8 }); },
  back: () => { dim(104); shock(0.52, 0, -8, 84, X.gold, 7); const g = so(0.54, 0.8); if (g > 0) fade(() => ring(7, 20 + 34 * g, (x, y, i) => D(x, -10 + y * 0.8, 11 * g, i % 2 ? X.iron : X.steel)), 0.74, 0.96); },
};

// ---- Maki: the glasses, the red three-section staff, one clean cut with no aura at all
const specs = (x, y, k) => W(x, y, k, 0, () => { for (const q of [-9, 9]) { E(q, 0, 9, 7, X.black); E(q, 0, 6.4, 4.4, X.bone); L(q - 4, 2, q + 1, -3, WHITE); } B(-2, -2, 2, -2, 2.4, X.black); L(-18, -2, -24, -6, X.black); L(18, -2, 24, -6, X.black); });
const sansetsu = (x, y, an) => { let px = x, py = y; for (let i = 0; i < 3; i++) { const q = an + (i - 1) * 0.9 * sin(u * 13 + 1), [nx, ny] = at(px, py, q, 22); B(px, py, nx, ny, 7.4, X.black); B(px, py, nx, ny, 4.6, X.red); D(px, py, 3, X.gold); D(nx, ny, 3, X.gold); const [lx, ly] = at(nx, ny, q + 0.5, 6); L(nx, ny, lx, ly, X.steel); px = lx; py = ly; } };
const zeninOmen = d(
  () => { fade(() => { specs(-52, -44, 1.6 * so(0, 0.2)); sansetsu(-78, 14, -1.1 + 0.4 * sin(u * 6)); blade(48, 24, -PI / 2 + 0.12, 54 * so(0.1, 0.34), X.steel, 4); blade(62, 24, -PI / 2 + 0.3, 42 * so(0.2, 0.44), X.bone, 3.4); }, 0.82, 0.98); },
  () => { dim(96); },
);
const zeninStar3 = {
  front: () => { const sw = so(0.3, 0.38); fade(() => { specs(-80 - 12 * sw, -34 + 30 * si(0.36, 0.7), 1.1); blade(-58 + 80 * sw, -30 + 30 * sw, -2.3 + 2.7 * sw, 58, X.steel, 4.4); }, 0.66, 0.86); if (u > 0.34) fade(() => { const g = so(0.34, 0.42); B(-64, -46, -64 + 130 * g, -46 + 76 * g, 5, X.black); L(-64, -46, -64 + 130 * g, -46 + 76 * g, WHITE); }, 0.7, 0.9); contact(0.42, 0, -8, 15); thrown(0.46, 10, PI / 2, 2.4, 40, (x, y) => R(x - 2, y - 2, 4, 4, X.bone), { y: -8, fall: 40 }); },
  back: () => { dim(108); const g = so(0.42, 0.56); if (g > 0) fade(() => { const o = 12 * g; P([[-20 - o, -28 - o], [18 - o, -5 - o], [-20 - o, 18 - o]], X.bone, 0.7); P([[20 + o, 10 + o], [-18 + o, -13 + o], [20 + o, -34 + o]], X.iron, 0.8); }, 0.72, 0.94); },
};

// ---- Nezuko: the bamboo in her mouth, the pink blood flame, the kick
const tube = (x, y, k, an) => W(x, y, k, an, () => { B(-16, 0, 16, 0, 13, X.black); B(-15, 0, 15, 0, 9.4, X.leaf); L(-14, -2.6, 14, -2.6, WHITE); for (const q of [-8, 8]) B(q, -5.4, q, 5.4, 2.4, X.green); E(16, 0, 2.6, 4.6, X.straw); B(-16, -2, -28, -9 + 3 * sin(u * 20), 3, X.red); B(-16, 2, -27, 10, 3, X.red); });
const pyre = (x, y, r) => { if (r < 3) return; W(x, y, 1, 0, () => { for (const [dx, k, c] of [[-r * 0.5, 0.7, X.wine], [r * 0.5, 0.75, X.wine], [0, 1, X.pink]]) petal(dx, 0, -PI / 2 + 0.2 * sin(u * 24 + dx), r * 1.6 * k, r * 0.5 * k, c); petal(0, 0, -PI / 2, r * 0.9, r * 0.28, X.bone); E(0, 0, r * 0.66, r * 0.3, X.pink); }); };
const leg = (x, y, an) => W(x, y, 1, an, () => { B(-30, 0, 2, 0, 11, X.black); B(-29, 0, 1, 0, 7.4, X.pink); B(-6, 0, 10, 0, 8, X.black); B(-5, 0, 9, 0, 5, X.skin); P([[8, -6], [20, -5], [20, 3], [8, 5]], X.black); P([[9, -4], [18, -3], [18, 1], [9, 3]], X.brown); });
const nezukoKick = d(
  () => { const sw = so(0.04, IN + 0.06), an = 1.3 - 2.6 * sw; fade(() => { const [x, y] = at(-30, -6, an, 30); leg(x, y, an); swath((k) => at(-30, -6, 1.3 - 2.6 * k, 46), 9, max(0, sw - 0.6), sw, X.pink, X.bone, X.wine, 14); for (let i = 0; i < 4; i++) { const k = sw - i * 0.14; if (k > 0) pyre(...at(-30, -6, 1.3 - 2.6 * k, 46), 9); } }, 0.52, 0.74); contact(IN, 2, -12, 13); if (u > IN) fade(() => { pyre(-18, 20, 13 * so(IN, IN + 0.1)); pyre(20, 22, 15 * so(IN, IN + 0.1)); }, 0.6, 0.86); },
  () => { dim(80); },
);
const nezukoClaw = d(
  () => { const g = so(IN - 0.06, IN + 0.06); fade(() => { for (let i = 0; i < 3; i++) { swath((k) => [-36 + 62 * k + i * 4, -46 + i * 12 + 46 * k * k], 5.4, 0, g, X.pink, X.bone, X.wine, 14); } if (u < IN) { W(-44 + 60 * g, -38 + 30 * g, 1, 0, () => { D(-6, -2, 8, X.skin); for (let i = 0; i < 4; i++) { B(-2, -8 + i * 5, 10, -6 + i * 5, 3, X.skin); L(10, -6 + i * 5, 16, -3 + i * 5, X.pink); } }); } }, 0.56, 0.8); contact(IN, 0, -14, 12); thrown(IN, 9, 0, TAU, 50, (x, y, i) => flame(x, y, 8, i * 0.4), { y: -12, fall: -20 }); },
  () => { dim(78); },
);
const nezukoOmen = d(
  () => { fade(() => { tube(-48, -30, 1.8 * so(0, 0.2), 0.1 * sin(u * 9)); for (const [x, t] of [[-62, 0.1], [-44, 0.16], [44, 0.22], [60, 0.28]]) pyre(x, 24, 16 * so(t, t + 0.25)); W(40, -40, so(0.1, 0.3), 0, () => { R(-14, -12, 28, 30, X.black); R(-11, -9, 22, 24, X.brown); for (const q of [-4, 4]) L(q, -9, q, 15, X.straw); R(-11, -2, 22, 3, X.black); }); }, 0.82, 0.98); },
  () => { dim(94); },
);
const nezukoStar2 = {
  front: () => { fade(() => { tube(-72, -30, 1.1, 0); for (let i = 0; i < 6; i++) { const t = 0.08 + i * 0.03, f = s(t, t + 0.2); if (f > 0 && f < 1) { const x = -66 + (60 + i * 10) * f, y = -18 - 30 * sin(f * PI) + (i % 3) * 8 * f; D(x, y, 3.6, X.red); D(x - 1, y - 1, 1.2, X.bone); } } }, 0.5, 0.66); contact(0.44, 0, -8, 18); const g = so(0.44, 0.58); if (g > 0) fade(() => { pyre(-26, 22, 20 * g); pyre(28, 22, 22 * g); pyre(-12, -30, 9 * g); pyre(16, -14, 8 * g); }, 0.74, 0.96); thrown(0.46, 14, -PI / 2, 4, 60, (x, y, i) => petal(x, y, i + u * 9, 8, 3, i % 2 ? X.pink : X.bone), { y: -16, fall: 30 }); },
  back: () => { dim(108); const g = so(0.44, 0.6); if (g > 0) fade(() => { pyre(0, 26, 46 * g); E(0, 25, 66 * g, 9 * g, X.wine); }, 0.74, 0.96); shock(0.44, 0, -8, 76, X.pink, 6); },
};

// ---- Power: horns and weapons clotted out of blood
const horn = (x, y, k, flip) => W(x, y, k, 0, () => { P([[-6, 8], [-4, -8], [6, -20], [4, -6], [7, 8]], X.black); P([[-3.6, 6], [-2, -7], [4, -16], [2, -5], [4.6, 6]], X.red); }, 1, flip);
const gore = (x, y, r, seed) => { if (r < 2) return; P([...Array(12)].map((_, i) => at(x, y, (i * TAU) / 12, r * (0.55 + 0.6 * h(i + seed)))), X.wine); D(x, y, r * 0.5, X.red); D(x - r * 0.2, y - r * 0.2, r * 0.14, WHITE); };
const maul = (x, y, k, an) => W(x, y, k, an, () => { B(0, 0, 40, 0, 7, X.black); B(0, 0, 40, 0, 4, X.wine); P([[34, -20], [48, -17], [58, -22], [62, 0], [56, 22], [48, 16], [34, 20], [38, 0]], X.black); P([[37, -16], [48, -13], [55, -17], [58, 0], [53, 17], [47, 12], [37, 16], [41, 0]], X.red); for (let i = 0; i < 3; i++) D(46 + i * 3, -8 + i * 8, 2.6, X.wine); });
const powerOmen = d(
  () => { fade(() => { horn(-24, -48, 1.7 * so(0, 0.2)); horn(24, -48, 1.7 * so(0, 0.2), true); maul(-76, 18, 1.1 * so(0.1, 0.4), -1.3 + 0.2 * sin(u * 9)); thrown(0.3, 14, PI / 2, 2.4, 34, (x, y, i) => gore(x, y, 4, i), { x: -44, y: -30 }); }, 0.82, 0.98); },
  () => { dim(94); fade(() => { E(0, 25, 62 * so(0, 0.5), 8 * so(0, 0.5), X.wine); E(0, 25, 46 * so(0.1, 0.6), 5 * so(0.1, 0.6), X.red); }, 0.82, 0.98); },
);
const powerStar4 = {
  front: () => { fade(() => { horn(-72, -40, 1.2); horn(-56, -40, 1.2, true); [[-48, 0.1], [-30, 0.16], [30, 0.2], [50, 0.14], [-14, 0.26], [14, 0.3]].forEach(([x, t], i) => { const f = si(t, t + 0.2), y = -90 + 112 * f; if (u < t) return; if (i < 4) { if (i % 2) blade(x, y - 30, PI / 2, 30, X.red, 5, X.wine); else maul(x, y - 58, 0.8, PI / 2); } else blade(x * 1.4, y - 40, PI / 2 - x * 0.012, 34, X.wine, 4, X.red); }); }, 0.72, 0.9); contact(0.5, 0, -8, 20); burst(0.5, 0, -8, 70, 14, X.red, 5); thrown(0.5, 18, -PI / 2, 5.4, 70, (x, y, i) => gore(x, y, 3 + (i % 3) * 2, i), { y: 4, fall: 70 }); },
  back: () => { dim(108); const g = so(0.3, 0.6); fade(() => { E(0, 25, 78 * g, 11 * g, X.wine); E(0, 25, 58 * g, 7 * g, X.red); for (let i = 0; i < 9; i++) { const x = -56 + i * 14, ht = (16 + 22 * h(i)) * so(0.46, 0.56); P([[x - 5, 25], [x + 3, 25 - ht], [x + 5, 25]], i % 2 ? X.red : X.wine); } }, 0.74, 0.96); },
};

// ---- Makima: the finger pistol with no bullet, the ringed eyes, the chains out of the shadow
const bang = (x, y, k) => W(x, y, k, 0, () => { B(-26, 4, -10, 2, 13, X.black); R(-20, -3, 8, 13, X.bone); E(-4, 2, 9, 9, X.black); E(-4, 2, 7, 7, X.skin); B(0, -2, 22, -2, 6.4, X.black); B(0, -2, 21, -2, 3.8, X.skin); B(-6, -5, -2, -16, 6.4, X.black); B(-6, -5, -2, -15, 3.8, X.skin); for (let i = 0; i < 2; i++) B(-2, 4 + i * 4, 6, 4 + i * 4, 3.4, X.skin); });
const ringEye = (x, y, r) => { if (r < 3) return; E(x, y, r * 1.6, r + 2, X.black); E(x, y, r * 1.4, r, X.straw); for (const f of [0.82, 0.54, 0.28]) O(x, y, r * f, 1.6, X.wine); D(x, y, r * 0.1 + 1, X.black); };
const chain = (x0, y0, x1, y1, g, c = X.steel) => { const n = (Math.hypot(x1 - x0, y1 - y0) / 7) | 0; for (let i = 0; i < n * g; i++) { const k = i / n, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k + 2 * sin(i + u * 14); if (i % 2) B(x - 2.6, y, x + 2.6, y, 2.4, c); else O(x, y, 4, 2, c); } };
const collar = (x, y, r, k = 1) => { if (r < 4) return; for (let i = 0; i < 20; i++) { const a0 = (i * TAU) / 20, a1 = ((i + 1) * TAU) / 20; if (i < 20 * k) B(x + cos(a0) * r, y + sin(a0) * r * 0.34, x + cos(a1) * r, y + sin(a1) * r * 0.34, 5, i % 2 ? X.wine : X.black); } D(x, y + r * 0.34 + 4, 3.4, X.gold); };
const controlBang = d(
  () => { fade(() => bang(-62, -12 - 4 * up(IN, IN + 0.03, IN + 0.06, IN + 0.16), 1.4), 0.6, 0.82); if (u > IN) fade(() => { const g = so(IN, IN + 0.1); for (let i = 0; i < 3; i++) O(-32 + i * 14, -14, 5 + 8 * g * (i + 1) * 0.6, 1.8, i % 2 ? X.red : X.bone, 1 - g * 0.5); for (let i = -2; i <= 2; i++) { const x = i * 11; B(x, -62, x, -62 + 34 * g, 4.4, X.wine); P([[x - 5, -62 + 34 * g], [x, -54 + 34 * g], [x + 5, -62 + 34 * g]], X.wine); } }, 0.48, 0.7); contact(IN + 0.04, 0, -4, 12); shock(IN + 0.04, 0, 20, 50, X.red, 5); },
  () => { dim(84); },
);
const controlEyes = d(
  () => { contact(IN + 0.08, 0, -10, 10); if (u > IN) fade(() => { for (let i = 0; i < 3; i++) { const k = s(IN + i * 0.07, IN + 0.26 + i * 0.07); if (k > 0 && k < 1) O(0, -10, 44 * (1 - k) + 6, 3, i % 2 ? X.gold : X.red); } }); },
  () => { dim(92); fade(() => ringEye(0, -50, 17 * so(0, 0.2))); },
);
const controlOmen = d(
  () => { fade(() => { ringEye(-28, -50, 13 * so(0, 0.2)); ringEye(28, -50, 13 * so(0, 0.2)); bang(-58, -4, 1.5 * so(0.12, 0.34)); chain(-84, 25, -20, 6, so(0.3, 0.7)); chain(70, 25, 22, 8, so(0.35, 0.75)); }, 0.82, 0.98); },
  () => { dim(100); },
);
const controlStar3 = {
  front: () => { fade(() => { bang(-72, -20, 1.3); const g = so(0.14, 0.36), pull = so(0.4, 0.5); chain(-66, 25, 10, -18, g); chain(62, 25, -10, -16, g); chain(-48, -62, 8, 10, so(0.2, 0.42)); chain(48, -64, -8, 12, so(0.2, 0.42)); if (u > 0.36) collar(0, -16 + 6 * pull, 26 - 6 * pull, so(0.36, 0.44)); }, 0.74, 0.94); contact(0.46, 0, -14, 16); shock(0.46, 0, -14, 64, X.gold, 5); },
  back: () => { dim(108); fade(() => { const g = so(0, 0.3); E(0, 25, 64 * g, 9 * g, X.black); P([[-30 * g, 25], [-44 * g, -46 * g], [-22 * g, -34 * g], [0, -52 * g], [22 * g, -34 * g], [44 * g, -46 * g], [30 * g, 25]], X.black, 0.8); ringEye(0, -52, 11 * so(0.2, 0.4)); }, 0.74, 0.94); },
};

// ---- Ai: the six-pointed star in the eye, the lightsticks, the signature
const sixStar = (x, y, r, rot = 0) => { if (r < 2) return; star(x, y, r + 2, rot, X.black, 6, 0.42); star(x, y, r, rot, X.gold, 6, 0.42); star(x, y, r * 0.5, rot, WHITE, 6, 0.42); };
const idolEye = (x, y, k, wink) => W(x, y, k, 0, () => { if (wink) { B(-14, 0, -4, 4, 3.4, X.black); B(-4, 4, 6, 4, 3.4, X.black); B(6, 4, 15, 0, 3.4, X.black); return; } E(0, 0, 14, 12, X.black); E(0, 0, 11.6, 9.6, WHITE); E(0, 1, 9, 9, X.purple); sixStar(0, 1, 7.4); B(-15, -9, 14, -11, 3, X.black); for (let i = 0; i < 3; i++) L(8 + i * 3, -11, 14 + i * 4, -17 + i * 2, X.black); });
const stick = (x, y, an, c, len = 20) => { const [tx, ty] = at(x, y, an, len); B(x, y, ...at(x, y, an, 7), 4.4, X.black); B(...at(x, y, an, 7), tx, ty, 6, c); L(...at(x, y, an, 8), tx, ty, WHITE); };
const sticks = (g, n = 12) => { for (let i = 0; i < n; i++) stick(-84 + (i * 160) / n, 30, -PI / 2 + 0.45 * sin(u * 14 + i * 0.5), i % 3 === 0 ? X.gold : i % 3 === 1 ? X.pink : X.purple, (18 + 8 * h(i)) * g); };
const idolSign = d(
  () => { const g = so(0, 0.14), pen = so(0.06, IN + 0.1); fade(() => W(-50, -30, 1.25 * g, -0.12, () => { R(-24, -18, 48, 38, X.black); R(-21, -15, 42, 32, WHITE); const pts = [[-17, 6], [-10, -9], [-7, 7], [-1, -1], [3, 6], [8, -10], [9, 5], [17, -3], [-14, 12], [16, 9]]; for (let i = 0; i < (pts.length - 1) * pen; i++) B(...pts[i], ...pts[i + 1], 2.2, X.purple); sixStar(15, -11, 6 * so(IN, IN + 0.1)); }), 0.62, 0.84); const f = si(IN - 0.04, IN + 0.1); if (f > 0 && f < 1) sixStar(-34 + 34 * f, -26 + 18 * f, 11, u * 20); contact(IN + 0.1, 0, -8, 12); thrown(IN + 0.1, 10, 0, TAU, 54, (x, y, i) => sixStar(x, y, 4.4, i), { y: -8 }); },
  () => { dim(78); },
);
const idolWink = d(
  () => { const f = si(IN - 0.06, IN + 0.08); fade(() => { idolEye(-34, -46, 1.3, false); idolEye(16, -46, 1.3, u > IN - 0.08); }, 0.54, 0.76); if (f > 0 && f < 1) sixStar(-34 + 34 * f, -44 + 36 * f, 15 - 5 * f, u * 16); contact(IN + 0.08, 0, -8, 14); shock(IN + 0.08, 0, -8, 46, X.pink, 4); },
  () => { dim(86); },
);
const idolSticks = d(
  () => { fade(() => sticks(so(0, 0.2)), 0.7, 0.92); for (let i = 0; i < 3; i++) { const t = 0.1 + i * 0.06, f = si(t, t + 0.18); if (f > 0 && f < 1) stick(-70 + 70 * f, 10 - 40 * sin(f * PI) - 18 * f, u * 30 + i * 2, i % 2 ? X.gold : X.pink, 22); } contact(0.34, 0, -10, 12); thrown(0.34, 8, -PI / 2, 4, 44, (x, y, i) => heart(x, y, 4, i % 2 ? X.pink : X.red), { y: -12, fall: -10 }); },
  () => { dim(80); },
);
const idolOmen = d(
  () => { fade(() => { idolEye(-30, -48, 1.7 * so(0, 0.2), false); idolEye(30, -48, 1.7 * so(0, 0.2), false); sticks(so(0.1, 0.4), 14); sixStar(-62, -8, 11 * so(0.3, 0.5), u * 5); }, 0.82, 0.98); },
  () => { dim(100); fade(() => { for (const q of [-1, 1]) P([[q * 76, -90], [q * 92, -90], [q * 10 - 16, 25], [q * 10 + 16, 25]], q < 0 ? X.purple : X.pink, 0.45); }, 0.82, 0.98); },
);

/** hero id -> the pictures added to its strike (`omen` opens every ultimate). */
const DANCES = {
  byakugan_princess: { taps: hinataTaps, lions: hinataLions, turn: hinataTurn, omen: hinataOmen },
  red_diva: { knight: utaKnight, hair: utaHair, omen: utaOmen },
  crimson_explosion: { pose: meguPose, cape: meguCape, rings: meguRings, fall: meguFall, omen: meguOmen },
  titania_knight: { requip: erzaRequip, bloom: erzaBloom, omen: erzaOmen },
  lycoris_ace: { tray: chisatoShot, dodge: chisatoDodge, bouquet: chisatoBouquet, omen: chisatoOmen },
  electro_archon: { plain: raidenBlossom, draw: raidenDraw, gaze: raidenEye, omen: raidenOmen },
  jade_lightning: { blink: keqingBlink, rain: keqingRain, omen: keqingOmen },
  railgun_ace: { sand, scrap, omen: misakaOmen },
  crimson_archer: { kyudo, omen: archerOmen },
  scarf_sentinel: { gas: scarfGas, hook: scarfHook, drop: scarfDrop, shards, omen: scarfOmen },
  zenin_blade: { omen: zeninOmen },
  bamboo_demon: { kick: nezukoKick, claw: nezukoClaw, omen: nezukoOmen },
  blood_fiend: { omen: powerOmen },
  control_devil: { bang: controlBang, eyes: controlEyes, omen: controlOmen },
  starlight_idol: { autograph: idolSign, wink: idolWink, sticks: idolSticks, omen: idolOmen },
};

let seed = 10000;
const drawn = (name, pic) => move(name, { is: name, d: 1.15, front: pic.front, back: pic.back }, ++seed);
export const byakuganPrincessStar3 = drawn("byakugan_princess star 3", hinataStar3);
export const redDivaStar4 = drawn("red_diva star 4", utaStar4);
export const crimsonExplosionStar2 = drawn("crimson_explosion star 2", meguStar2);
export const titaniaKnightStar3 = drawn("titania_knight star 3", erzaStar3);
export const lycorisAceStar3 = drawn("lycoris_ace star 3", chisatoStar3);
export const electroArchonStar2 = drawn("electro_archon star 2", raidenStar2);
export const jadeLightningStar2 = drawn("jade_lightning star 2", keqingStar2);
export const crimsonArcherStar1 = drawn("crimson_archer star 1", archerStar1);
export const crimsonArcherStar4 = drawn("crimson_archer star 4", archerStar4);
export const scarfSentinelStar2 = drawn("scarf_sentinel star 2", scarfStar2);
export const scarfSentinelStar3 = drawn("scarf_sentinel star 3", scarfStar3);
export const zeninBladeStar3 = drawn("zenin_blade star 3", zeninStar3);
export const bambooDemonStar2 = drawn("bamboo_demon star 2", nezukoStar2);
export const bloodFiendStar4 = drawn("blood_fiend star 4", powerStar4);
export const controlDevilStar3 = drawn("control_devil star 3", controlStar3);

/** Called by index.js once every hero is built. */
export function redrawBatch10(heroines) {
  for (const [id, list] of Object.entries(DANCES)) pictures(heroines[`${id.replace(/_(\w)/g, (_, c) => c.toUpperCase())}Strike`], list);
}
