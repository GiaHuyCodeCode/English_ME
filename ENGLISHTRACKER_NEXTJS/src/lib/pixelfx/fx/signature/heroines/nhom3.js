// Group 3 heroines: Sakura, Erza and Misaka get a first ultimate, a finisher and two techniques; Rin, whose first
// ultimate and finisher were already drawn, gets three techniques. Artoria already has a picture for every blow.
import { u, C, h, X, s, so, si, up, B, L, D, E, O, R, S as P, W, F, Z, firstStar, dances, sin, cos, PI, abs, max, min, TAU, WHITE, clamp } from "../heroes/_kit.js";
import { HIT, contact, hush, thrown, roll, scar, swath } from "../heroes/_blow.js";
import { IN, out, ring, spikes, strikeAt, orb, spike, knuckle, openHand } from "../heroes/nhom1b-kit.js";

const motes = (t0, n, speed, c, c2 = WHITE, y = -4) => thrown(t0, n, -PI / 2, TAU, speed, (x, Y, i, k) => D(x, Y, 3 * (1 - k) + 0.6, i % 2 ? c : c2), { fall: 18, y });
const star5 = (x, y, r, rot, c, rim = X.black) => { if (r < 2) return; const V = (k) => Array.from({ length: 10 }, (_, i) => { const an = rot - PI / 2 + i * PI / 5, d = (i % 2 ? 0.44 : 1) * k; return [x + cos(an) * d, y + sin(an) * d]; }); P(V(r + 2.6), rim); P(V(r), c); D(x, y, r * 0.2, WHITE); };

// ---- Sakura: the star staff and her cards
/** The sealing staff: pink shaft, a gold ring round a star, little wings; head at (x, y), an points from grip to head. */
const staff = (x, y, an, k = 1) => W(x, y, k, an + PI / 2, () => { B(0, 10, 0, 56, 7, X.black); B(0, 10, 0, 56, 4, X.pink); D(0, 58, 4.4, X.gold); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) spike(d * 9, 4, d * (30 - i * 6), -12 + i * 9, 5, WHITE, X.black); O(0, 0, 13, 5, X.black); O(0, 0, 13, 2.8, X.gold); star5(0, 0, 9, 0, X.pink); });
/** A tarot-tall card face on: red back, gold frame, its picture drawn by fn. */
const card = (x, y, k, rot, fn, sq = 1) => W(x, y, k, rot, () => { const w = 15 * sq; P([[-w - 2.4, -27], [w + 2.4, -27], [w + 2.4, 27], [-w - 2.4, 27]], X.black); P([[-w, -24.6], [w, -24.6], [w, 24.6], [-w, 24.6]], X.gold); P([[-w * 0.8, -20], [w * 0.8, -20], [w * 0.8, 20], [-w * 0.8, 20]], X.wine); if (sq > 0.5) fn?.(); });
/** A bird of wind with long tail ribbons, flying along +x. */
const windBird = (x, y, k, flap) => W(x, y, k, 0, () => { for (let i = 0; i < 3; i++) swath((q) => [-12 - 56 * q, (i - 1) * 16 * q + sin(q * 7 + u * 24 + i) * 7 * q], 6, 0, 1, i % 2 ? X.ice : WHITE, WHITE, X.blue, 10); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) spike(2 - i * 6, d * 3, -14 - i * 11, d * (34 - i * 7) * (0.55 + 0.45 * flap), 6, i ? X.ice : WHITE, X.blue); E(2, 0, 17, 9, X.blue); E(3, -1, 14, 6.4, X.ice); D(16, -5, 7, X.blue); D(16, -5, 5, WHITE); spike(20, -5, 32, -4, 3, X.gold, X.black); D(17, -6, 1.6, X.black); });
const feathers = (t0, n, speed, y = -10) => thrown(t0, n, -PI / 2, TAU, speed, (x, Y, i, k) => W(x, Y, 1, k * 7 + i, () => { P([[-8, 0], [0, -3.4], [9, 0], [0, 3.4]], i % 3 ? WHITE : X.pink); L(-8, 0, 7, 0, X.steel); }), { y, fall: 40, life: 0.7 });

const cards = {
  // Wind Card: the card turns over and ribbons of wind wrap the target.
  windy: {
    back: () => { for (const [ph, c, w] of [[0, X.ice, 10], [2.1, WHITE, 6], [4.2, X.blue, 8]]) { const g = so(0.14, IN + 0.08), q = s(0.56, 0.84); if (g > 0 && q < 1) swath((k) => { const an = ph + k * 6.4 + u * 7; return [cos(an) * (48 - 14 * k), 22 - 68 * k + sin(an) * 11]; }, w, q, g, c, WHITE, X.blue, 24); } },
    front: () => { const t = so(0, 0.16); F(out(0.3, 0.46), () => card(-62, -26, 1.05 * t, -0.15, () => { for (let i = 0; i < 3; i++) swath((k) => [-10 + 20 * k, -10 + i * 10 + 4 * sin(k * 6)], 3.4, 0, 1, X.ice, WHITE, X.blue, 8); }, abs(cos((1 - t) * PI * 2)))); const f = so(0.12, IN), q = s(0.34, 0.54); if (f > 0 && q < 1) for (const d of [-1, 1]) swath((k) => [-56 + 62 * k, -26 + 16 * k + d * 20 * sin(k * PI)], 9 * (1 - q), q, f, X.ice, WHITE, X.blue, 12); strikeAt(IN, 2, -10, 13, X.ice); feathers(IN, 10, 64); },
  },
  // Sealing Staff: the key-staff swings down and leaves a star seal.
  seal: {
    back: () => { const g = so(IN, IN + 0.14); F(out(0.6, 0.86), () => { O(0, -10, 50 * g, 4, X.pink); O(0, -10, 40 * g, 2, X.gold); for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + u * 2; star5(cos(an) * 60 * g, -10 + sin(an) * 54 * g, 7, u * 6 + i, i % 2 ? X.gold : X.pink); } }); },
    front: () => { const f = si(0.08, IN), an = -2.5 + 2.6 * f, q = s(0.36, 0.6); const arc = (k) => { const a = -2.5 + 2.6 * k; return [-42 + cos(a) * 44, -4 + sin(a) * 50]; }; if (f > 0 && q < 1) swath(arc, 13 * (1 - q), q, f, X.pink, WHITE, X.wine, 16); F(out(0.56, 0.76), () => staff(...arc(f), an, 1)); strikeAt(IN, 2, -6, 14, X.pink); thrown(IN, 12, -PI / 2, TAU, 70, (x, y, i, k) => star5(x, y, 7 * (1 - k) + 2, k * 8 + i, i % 2 ? X.gold : X.pink), { y: -6, fall: 44 }); },
  },
};
export const cardCaptorStrike = dances("card_captor", "Sakura", cards, "windy", 9301);

const sakura = firstStar("card_captor", { by: "Sakura" }, {
  seeds: 9300,
  tell: () => { // two cards spin up out of nowhere and the staff turns between them
    const k = up(0, 0.1, 0.9, 1), g = so(0, 0.4); F(k, () => { [[-64, -46], [-26, -60]].forEach(([x, y], i) => { const t = so(i * 0.14, 0.4 + i * 0.14); card(x, y + 20 * (1 - t), 0.9 * t, (i - 0.5) * 0.3, () => i ? spike(-8, 8, 10, -12, 5, WHITE, X.blue) : swath((q) => [-10 + 20 * q, 5 * sin(q * 6)], 4, 0, 1, X.ice, WHITE, X.blue, 8), abs(cos((1 - t) * PI * 3))); }); staff(-62, -12, -PI / 2 + u * 9 * (1 - g), g); E(-58, 25, 34 * g, 7, X.pink, 0.6); O(-58, 24, 22 * g, 2, X.gold); });
  },
  ult: {
    is: "The Windy và The Fly: chim gió khổng lồ sải cánh lao qua boss, dải gió xoắn lên trói chặt, lông trắng hồng bay đầy sân", d: 1.05,
    back: () => { hush(up(0, 0.08, 0.6, 0.88), 96); const g = so(HIT, HIT + 0.2), q = s(0.66, 0.92); if (g > 0 && q < 1) for (const [ph, c, w] of [[0, X.ice, 12], [2.1, X.pink, 8], [4.2, X.blue, 9]]) swath((k) => { const an = ph + k * 7.4 + u * 9; return [cos(an) * (58 - 18 * k), 24 - 90 * k + sin(an) * 12]; }, w, q, g, c, WHITE, X.blue, 30); ring(HIT, 0, 24, 96, X.ice, 8, 0.24); },
    front: () => {
      const f = si(0, HIT), out_ = so(HIT + 0.04, 0.56), x = -130 + 100 * f + 150 * out_, y = -54 + 40 * f - 46 * out_; F(out(0.44, 0.56), () => windBird(x, y, 1.25, cos(u * 36)));
      contact(HIT, 0, -12, 18); spikes(HIT, 0, -12, 10, 48, X.ice);
      for (let i = 0; i < 3; i++) { const t = 0.3 + i * 0.09, g = so(t, t + 0.06), q = s(t + 0.1, t + 0.28); if (g > 0 && q < 1) swath((k) => [-64 + 128 * k, -34 + i * 18 + (i % 2 ? -1 : 1) * 24 * (k - 0.5)], 8 * (1 - q), q, g, i % 2 ? X.pink : X.ice, WHITE, X.blue, 12); }
      feathers(HIT, 22, 92, -14); motes(0.56, 14, 70, X.pink, X.gold, -12);
    },
  },
  fin: {
    is: "Trở về hình dạng thật: trượng gõ xuống, thẻ bài hiện phía trên, dòng sáng từ boss cuộn ngược vào thẻ", d: 0.8,
    back: () => { const g = so(0, 0.2); F(out(0.66, 0.9), () => { E(0, 24, 70 * g, 13, X.pink, 0.5); for (const r of [70, 52]) for (let i = 0; i < 20; i++) B(cos(i * TAU / 20 + u * 3) * r * g, 24 + sin(i * TAU / 20 + u * 3) * r * g * 0.2, cos((i + 0.6) * TAU / 20 + u * 3) * r * g, 24 + sin((i + 0.6) * TAU / 20 + u * 3) * r * g * 0.2, 3, i % 2 ? X.gold : X.pink); }); const c = so(0.34, 0.5); F(c * out(0.86, 0.98), () => { for (let i = 0; i < 5; i++) { const x = (i - 2) * 14; swath((k) => [x * (1 - k) + 10 * sin(k * PI * 2 + i + u * 14) * (1 - k), 10 - 72 * k], 5, s(0.6, 0.82), c, i % 2 ? X.pink : X.ice, WHITE, X.wine, 14); } }); },
    front: () => { const f = si(0.06, 0.27), an = -2.2 + 2.5 * f; F(out(0.4, 0.54), () => staff(-42 + cos(an) * 40, -10 + sin(an) * 40, an, 1)); strikeAt(0.28, -2, -8, 15, X.pink); const c = so(0.36, 0.52), shut = so(0.78, 0.9); F(c * out(0.9, 0.99), () => { card(0, -64 + 5 * sin(u * 12), 1.1 * c, 0.1 * sin(u * 8), () => star5(0, 0, 10, u * 4, X.pink)); if (shut > 0) spikes(0.8, 0, -64, 10, 30, X.gold); }); feathers(0.3, 12, 66); },
  },
});
export const cardCaptorStar1 = sakura.star1; export const cardCaptorFinish = sakura.finish;

// ---- Rin: jewels, a curse from the fingertip, and her palm strikes
const gem = (x, y, r, rot, c, hi) => W(x, y, r / 10, rot, () => { P([[-9, -10], [9, -10], [15, 0], [0, 17], [-15, 0]], X.black); P([[-7, -7], [7, -7], [11, 0], [0, 13], [-11, 0]], c); P([[-7, -7], [0, -7], [-3, 0], [-11, 0]], hi); L(-11, 0, 11, 0, X.black); });
const curseShot = (x, y, r, tail) => { P([[x - tail, y], [x, y - r - 3], [x + r + 2, y], [x, y + r + 3]], X.red); D(x, y, r + 2.4, X.red); P([[x - tail * 0.7, y], [x, y - r], [x + r, y], [x, y + r]], X.black); D(x, y, r, X.black); D(x + r * 0.2, y - r * 0.3, r * 0.28, X.pink); };
const jewels = {
  // Gandr: three curses off one finger, rapid.
  gandr: {
    back: () => { const g = up(IN, IN + 0.06, 0.6, 0.84); F(g, () => { for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + u * 3; spike(cos(an) * 18, -12 + sin(an) * 18, cos(an) * 56 * g, -12 + sin(an) * 48 * g, 6, i % 2 ? X.red : X.black, X.wine); } }); },
    front: () => { F(out(0.42, 0.56), () => W(-74, -12, 1, 0, () => { const j = max(0, sin(u * 70)) * 3; P([[-22, -10], [-2, -9], [2, 9], [-22, 12]], X.red); D(2, 0, 10, X.black); D(2, 0, 8, X.skin); B(4 - j, -5, 24 - j, -5, 7, X.black); B(4 - j, -5, 23 - j, -5, 4, X.skin); })); for (let i = 0; i < 3; i++) { const t = 0.08 + i * 0.07, f = s(t, t + 0.13), y = -12 + (i - 1) * 12; if (f > 0 && f < 1) curseShot(-48 + 52 * f, -17 + (y + 17) * f, 8, 24); else contact(t + 0.13, 2, y, 9); } strikeAt(IN + 0.06, 2, -12, 13, X.red); motes(IN, 14, 62, X.red, X.black, -12); },
  },
  // Opal Toss: a fan of jewels that burst one by one in their own colours.
  opal: {
    back: () => { [[X.red, -26, -30, 0], [X.blue, 28, -20, 0.06], [X.green, -4, 8, 0.12]].forEach(([c, x, y, dt]) => { const g = so(IN + dt - 0.04, IN + dt + 0.1); F(out(0.6, 0.86), () => { if (g > 0) { D(x, y, 24 * g, c, 0.7); O(x, y, 30 * g, 4, c); } }); }); },
    front: () => { [[X.red, X.pink, -26, -30, 0], [X.blue, X.ice, 28, -20, 0.06], [X.green, X.leaf, -4, 8, 0.12]].forEach(([c, hi, x, y, dt], i) => { const t = IN + dt - 0.04, f = s(0.02 + dt, t); if (f > 0 && f < 1) gem(-76 + (x + 76) * f, y * f - 10 * (1 - f) - 36 * sin(f * PI), 10, f * 9, c, hi); contact(t, x, y, 11); spikes(t, x, y, 8, 26, hi, i); thrown(t, 6, -PI / 2, TAU, 46, (px, py, j, k) => gem(px, py, 4 * (1 - k) + 1.6, k * 8 + j, c, hi), { x, y, fall: 50 }); }); },
  },
  // Kung Fu Homework: stance, step, a palm into the middle.
  kungfu: {
    back: () => { for (let i = 0; i < 3; i++) ring(IN + i * 0.06, 6, -8, 60 - i * 12, i % 2 ? X.red : X.gold, 7 - i * 2); },
    front: () => { const f = si(0.06, IN), back_ = so(0.54, 0.7), x = -84 + 50 * f - 26 * back_; F(out(0.66, 0.86), () => { if (u < IN) for (let i = 0; i < 5; i++) L(x - 30, -22 + i * 9, x - 62 - 8 * (i % 2), -22 + i * 9, i % 2 ? X.red : WHITE); W(x, 4, 1.05, 0, () => { const limbs = [[[2, -18], [14, -12], [28, -12]], [[1, -18], [-10, -12], [-4, -4]], [[0, 0], [14, 6], [14, 20]], [[0, 0], [-12, 10], [-24, 19]]]; for (const [g, c] of [[3, X.black], [0, X.red]]) { limbs.forEach(([a, b, d], i) => { B(...a, ...b, 6 + g, i > 1 ? (g ? c : X.black) : c); B(...b, ...d, 5 + g, i > 1 ? (g ? c : X.black) : c); }); B(2, -20, 0, 0, 11 + g, c); } D(5, -29, 9, X.black); D(6, -28, 7, X.skin); for (const d of [-1, 1]) spike(0, -34, -16, -30 + d * 12, 5, X.black, X.black); D(4, -35, 7, X.black); openHand(30, -12, 7); }); }); F(up(IN, IN + 0.04, 0.4, 0.56), () => { for (let i = 0; i < 3; i++) E(14 + i * 12, -10, 4, 14 + i * 7, i % 2 ? X.gold : WHITE, 0.85); }); strikeAt(IN, 4, -10, 15, X.gold); thrown(IN, 12, 0, 1.6, 82, (px, py, i, k) => D(px, py, 3.4 * (1 - k) + 0.6, i % 2 ? X.gold : X.red), { y: -10, fall: 40 }); roll(IN, 1, 5, 58, X.iron, X.steel); },
  },
};
export const crimsonMagusStrike = dances("crimson_magus", "Rin", jewels, "opal", 9311);

// ---- Erza: a wheel of swords, armour changed in a flash
/** A broad sword, tip at (x, y) pointing along an. */
const blade = (x, y, an, len = 40, c = X.steel, guard = X.gold) => W(x, y, 1, an, () => { P([[4, 0], [-9, -7], [-len, -6], [-len, 6], [-9, 7]], X.black); P([[0, 0], [-9, -4.4], [-len + 2, -3.6], [-len + 2, 3.6], [-9, 4.4]], c); L(-len + 2, 0, -6, 0, WHITE); P([[-len - 4, -13], [-len + 3, -4], [-len + 3, 4], [-len - 4, 13], [-len - 4, 4], [-len - 4, -4]], guard); B(-len - 3, 0, -len - 16, 0, 5, X.black); D(-len - 17, 0, 3.4, guard); });
const flash = (t0, x, y, r) => { const g = s(t0, t0 + 0.2); if (g > 0 && g < 1) { for (let i = 0; i < 4; i++) { const an = i * PI / 2 + PI / 4; spike(x, y, x + cos(an) * r * (0.5 + g), y + sin(an) * r * (0.5 + g), r * 0.16 * (1 - g), WHITE, X.gold); } D(x, y, r * 0.4 * (1 - g), WHITE); } };
const armory = {
  // Strawberry Cake: the one thing nobody may touch, guarded with a charge.
  cake: {
    back: () => { const g = up(IN, IN + 0.06, 0.62, 0.88); F(g, () => { for (let i = 0; i < 9; i++) { const x = -64 + i * 16; spike(x, 28, x * 1.1, 28 - (36 + 38 * h(i)) * g, 7, i % 2 ? X.red : X.orange, X.wine, X.gold); } }); },
    front: () => { F(out(0.7, 0.92), () => W(-70, -38 - 6 * up(IN, IN + 0.08, 0.4, 0.56), 1.25, 0, () => { E(0, 17, 22, 5, X.black); E(0, 16, 19, 3.6, X.steel); P([[-15, -4], [15, -4], [15, 14], [-15, 14]], X.black); P([[-13, -2], [13, -2], [13, 12], [-13, 12]], X.straw); R(-13, 3, 26, 3.4, X.pink); P([[-15, -6], [15, -6], [13, 1], [8, -2], [3, 2], [-4, -2], [-10, 2], [-15, -1]], WHITE); P([[-6, -10], [0, -16], [6, -10], [0, -3]], X.red); P([[-4, -14], [0, -19], [4, -14]], X.leaf); })); const f = si(0.06, IN), x = -92 + 88 * f, q = s(0.42, 0.66); if (f > 0 && q < 1) { swath((k) => [-92 + (x + 92) * k, -2], 13 * (1 - q), q, 1, X.red, WHITE, X.wine, 10); F(1 - q, () => blade(x + 12, -2, 0, 46)); } strikeAt(IN, 4, -4, 15, X.gold); thrown(IN, 12, -PI / 2, TAU, 68, (px, py, i, k) => (i % 3 ? D(px, py, 4 * (1 - k) + 1, i % 2 ? WHITE : X.pink) : W(px, py, 1, k * 6, () => P([[-4, -2], [0, -6], [4, -2], [0, 5]], X.red))), { y: -4, fall: 56 }); },
  },
  // Black Wing Armour: black wings open and she cuts through from above.
  wing: {
    back: () => { const g = so(0, 0.2), flap = 1 + 0.12 * sin(u * 26); F(out(0.6, 0.86), () => { for (const d of [-1, 1]) for (let i = 0; i < 5; i++) spike(d * 6, -34 + i * 5, d * (84 - i * 11) * g, (-74 + i * 21) * flap * g - 10, 9, i % 2 ? X.purple : X.black, X.wine); }); },
    front: () => { const f = si(0.08, IN), q = s(0.4, 0.66), A = [-64, -62], Z0 = [30, 16]; if (f > 0 && q < 1) { swath((k) => [A[0] + (Z0[0] - A[0]) * k, A[1] + (Z0[1] - A[1]) * k + 8 * sin(k * PI)], 16 * (1 - q), q, f, X.purple, WHITE, X.black, 14); F(1 - q, () => blade(A[0] + (Z0[0] - A[0]) * f, A[1] + (Z0[1] - A[1]) * f, Math.atan2(Z0[1] - A[1], Z0[0] - A[0]), 46, X.iron, X.purple)); } strikeAt(IN, -2, -12, 15, X.purple); thrown(IN, 18, -PI / 2, TAU, 76, (x, y, i, k) => W(x, y, 1, k * 7 + i, () => { P([[-9, 0], [0, -4], [9, 0], [0, 4]], i % 3 ? X.black : X.purple); L(-8, 0, 7, 0, X.steel); }), { y: -14, fall: 46, life: 0.7 }); },
  },
};
export const titaniaKnightStrike = dances("titania_knight", "Erza", armory, "wing", 9321);

const erza = firstStar("titania_knight", { by: "Erza" }, {
  seeds: 9320,
  tell: () => { // the requip: a ring of light climbs and swords appear behind it one by one
    const k = up(0, 0.1, 0.9, 1); F(k, () => { const y = 24 - 90 * so(0, 0.5); E(-62, y, 30 * (1 - s(0.5, 0.64)), 7, WHITE); E(-62, y + 4, 24 * (1 - s(0.5, 0.64)), 5, X.gold); for (let i = 0; i < 7; i++) { const an = PI + 0.2 + i * (PI - 0.4) / 6, t = 0.24 + i * 0.07, g = so(t, t + 0.1); if (g > 0) { const x = -34 + cos(an) * 48, yy = -20 + sin(an) * 50; flash(t, x, yy, 14); blade(x + cos(an) * 14 * g, yy + sin(an) * 14 * g, an, 28 * g); } } });
  },
  ult: {
    is: "Bánh Xe Thiên Luân: mười hai thanh kiếm xếp vòng xoay sau boss, lần lượt phóng vào, rồi đồng loạt bung ra như hoa nở", d: 1.05,
    back: () => { hush(up(0, 0.08, 0.6, 0.88), 96); const g = so(0, HIT); F(out(0.7, 0.92), () => { O(0, -14, 62 * g, 5, X.gold); O(0, -14, 54 * g, 2, WHITE); O(0, -14, 20 * g, 3, X.gold); for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + u * 3; if (u < 0.3 + i * 0.014) blade(cos(an) * 80 * g, -14 + sin(an) * 72 * g, an, 34, X.steel); else L(cos(an) * 20, -14 + sin(an) * 20, cos(an) * 60, -14 + sin(an) * 60, X.straw); } }); },
    front: () => {
      for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + u * 3, f = si(0.3 + i * 0.014, 0.38 + i * 0.014), d = 74 - 64 * f; if (f > 0 && f < 1) blade(cos(an) * d, -14 + sin(an) * d, an + PI, 30); }
      F(up(HIT - 0.06, HIT - 0.02, 0.32, 0.4), () => { const f = si(HIT - 0.06, HIT); blade(-20 * f, -100 + 84 * f, PI / 2, 46); });
      contact(HIT, 0, -16, 17); spikes(HIT, 0, -16, 12, 46, X.gold); contact(0.52, 0, -14, 20);
      const b = so(0.54, 0.76); if (b > 0 && u < 0.9) F(out(0.72, 0.9), () => { for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + 0.3; blade(cos(an) * (26 + 56 * b), -14 + sin(an) * (24 + 50 * b), an, 26, i % 2 ? X.pink : X.bone, X.red); swath((k) => [cos(an) * (10 + 40 * b * k), -14 + sin(an) * (10 + 36 * b * k)], 5, 0, 1, X.pink, WHITE, X.wine, 6); } });
      motes(0.54, 20, 94, X.pink, X.gold, -14); scar(HIT, -44, 44, 4);
    },
  },
  fin: {
    is: "Điều luật số một của hội: hai đại kiếm bắt chéo từ trên giáng xuống, ánh đổi giáp lóe sau lưng", d: 0.8,
    back: () => { const g = so(0, 0.22); F(out(0.62, 0.86), () => { for (let i = 0; i < 8; i++) { const an = -PI / 2 + (i - 3.5) * 0.38; blade(cos(an) * 72 * g, -8 + sin(an) * 72 * g, an, 30, i % 2 ? X.steel : X.bone); } E(0, -8, 30 * g, 40 * g, X.gold, 0.45); }); },
    front: () => { const f = si(0.08, 0.27), q = s(0.42, 0.68); flash(0, -50, -40, 30); for (const d of [-1, 1]) { const A = [d * 68, -66], Z0 = [-d * 34, 22]; if (f > 0 && q < 1) { swath((k) => [A[0] + (Z0[0] - A[0]) * k, A[1] + (Z0[1] - A[1]) * k], 13 * (1 - q), q, f, d < 0 ? X.red : X.orange, WHITE, X.wine, 12); F(1 - q, () => blade(A[0] + (Z0[0] - A[0]) * f, A[1] + (Z0[1] - A[1]) * f, Math.atan2(Z0[1] - A[1], Z0[0] - A[0]), 48)); } } strikeAt(0.28, 0, -20, 17, X.gold); thrown(0.3, 14, -PI / 2, TAU, 80, (x, y, i, k) => W(x, y, 1, k * 8 + i, () => P([[-5, -2], [6, -4], [1, 5]], i % 2 ? X.steel : X.gold)), { y: -20, fall: 80 }); roll(0.3, 0, 8, 76, X.wine, X.orange); },
  },
});
export const titaniaKnightStar1 = erza.star1; export const titaniaKnightFinish = erza.finish;

// ---- Misaka: a coin, current, iron sand
const coin = (x, y, r, spin) => { if (r < 2) return; const w = max(2, r * abs(cos(spin))); E(x, y, w + 2.4, r + 2.4, X.black); E(x, y, w, r, X.gold); E(x, y, w * 0.6, r * 0.66, X.straw); L(x - w * 0.3, y - r * 0.4, x - w * 0.3, y + r * 0.3, WHITE); };
const arcs = (x, y, r, n, seed, c = X.ice) => { for (let i = 0; i < n; i++) { const an = i * TAU / n + h(i + seed) * 2 + ((u * 17) | 0); Z(x + cos(an) * r * 0.25, y + sin(an) * r * 0.25, x + cos(an) * r, y + sin(an) * r, 7, seed + i + ((u * 26) | 0), 1, i % 2 ? c : X.blue); } };
const sand = (t0, n, x, y, speed, fall) => thrown(t0, n, -PI / 2, TAU, speed, (px, py, i, k) => P([[px - 4, py], [px, py - 3], [px + 5, py + 1], [px, py + 3]], i % 4 ? X.black : X.iron), { x, y, fall });
const biri = {
  // Arcade Token: a coin flicked off the thumb, ringing into a small bolt.
  coin: {
    back: () => { ring(IN, 4, -12, 54, X.gold, 6); F(up(IN, IN + 0.04, 0.5, 0.7), () => arcs(4, -12, 52, 6, 3)); },
    front: () => { const f = si(0.18, IN); F(out(0.4, 0.54), () => W(-74, -6, 1, 0, () => knuckle(0, 0, 11))); if (u < 0.18) { const k = s(0, 0.18); coin(-66, -22 - 34 * sin(k * PI), 11, u * 60); arcs(-66, -12, 16, 3, 1); } else if (f < 1) { const x = -64 + 68 * f; swath((k) => [-64 + (x + 64) * k, -12], 12, 0, 1, X.orange, X.straw, X.red, 8); coin(x, -12, 9, 0); } strikeAt(IN, 4, -12, 14, X.gold); thrown(IN, 10, 0, 2.2, 74, (px, py, i, k) => coin(px, py, 4.4 * (1 - k) + 2, k * 14 + i), { y: -12, fall: 66 }); },
  },
  // Vending Machine Kick: the machine is kicked, it rattles and spits cans.
  vending: {
    back: () => { F(out(0.7, 0.92), () => W(-68 - 3 * sin(u * 80) * up(IN, IN + 0.02, 0.4, 0.5), 27, so(0, 0.1), 0.1 * up(IN, IN + 0.04, 0.32, 0.46), () => { P([[-20, -66], [20, -66], [20, 0], [-20, 0]], X.black); P([[-18, -64], [18, -64], [18, -2], [-18, -2]], X.red); P([[-14, -59], [8, -59], [8, -30], [-14, -30]], X.ice); for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) R(-12 + i * 7, -55 + r * 13, 4.4, 8, [X.orange, X.green, X.blue][(i + r) % 3]); R(11, -52, 4, 12, X.black); R(-12, -20, 20, 9, X.black); })); },
    front: () => { F(up(0.14, 0.18, 0.24, 0.3), () => { swath((k) => [-30 - 22 * k, 16 - 26 * sin(k * PI * 0.5)], 9, 0, 1, X.ice, WHITE, X.blue, 8); }); contact(0.18, -52, -8, 10); arcs(-60, -30, 26 * up(0.18, 0.2, 0.4, 0.5), 5, 7); for (let i = 0; i < 4; i++) { const t = 0.19 + i * 0.035, f = s(t, t + IN - 0.18); if (f > 0 && f < 1) W(-50 + 52 * f, -4 - (18 + i * 7) * sin(f * PI) - 6 * f, 1, f * 9 + i, () => { P([[-9, -6], [9, -6], [9, 6], [-9, 6]], X.black); P([[-7, -4], [7, -4], [7, 4], [-7, 4]], [X.orange, X.green, X.blue, X.red][i]); L(-7, -2, 7, -2, WHITE); }); else contact(t + IN - 0.18, 2, -12, 8); } strikeAt(IN, 2, -12, 13, X.gold); thrown(IN, 12, -PI / 2, TAU, 66, (px, py, i, k) => D(px, py, 3.4 * (1 - k) + 0.8, i % 2 ? X.orange : X.ice), { y: -12, fall: 56 }); },
  },
};
export const railgunAceStrike = dances("railgun_ace", "Misaka", biri, "vending", 9331);

const misaka = firstStar("railgun_ace", { by: "Misaka" }, {
  seeds: 9330,
  tell: () => { // the coin goes up, spinning, and the current gathers on the thumb
    const k = up(0, 0.1, 0.92, 1), f = s(0.06, 0.94); F(k, () => { W(-70, -4, 1, 0, () => knuckle(0, 0, 13)); coin(-58, -18 - 50 * sin(f * PI), 13, u * 34); arcs(-62, -8, 16 + 20 * so(0.3, 0.9), 6, 2); if (u > 0.5) for (let i = 0; i < 3; i++) Z(-86 + i * 24, 27, -70 + i * 6, 0, 7, i + ((u * 22) | 0), 1, X.blue); });
  },
  ult: {
    is: "Siêu Điện Từ Pháo: đồng xu lóe lên thành luồng cam trắng quấn sét xanh bắn xuyên boss, sàn cày thành rãnh", d: 0.92,
    back: () => { hush(up(0, 0.06, 0.56, 0.86), 100); const g = so(HIT, HIT + 0.1); F(out(0.5, 0.76), () => { if (g > 0) { for (const r of [30, 46, 62]) E(0, -10, r * 0.34 * g, r * g, r % 4 ? X.blue : X.ice, 0.5); } }); ring(HIT, 0, -10, 88, X.orange, 9); roll(HIT, 1, 8, 90, X.iron, X.orange); },
    front: () => {
      const f = si(HIT - 0.08, HIT), w = 1 - so(0.42, 0.66), x1 = -70 + 200 * f;
      if (u < HIT - 0.08) { coin(-68, -10, 13, u * 40); arcs(-68, -10, 24, 6, 5); }
      else if (w > 0) { B(-70, -10, x1, -10, 25 * w + 3, X.red); B(-70, -10, x1, -10, 18 * w, X.orange); B(-70, -10, x1, -10, 11 * w, X.straw); B(-70, -10, x1, -10, 5 * w, WHITE); D(-70, -10, 19 * w, X.orange); D(-70, -10, 11 * w, WHITE); for (const d of [-1, 1]) Z(-70, -10 + d * 8, x1, -10 + d * 20 * w, 13, d + ((u * 30) | 0), 1, d > 0 ? X.ice : X.blue); }
      contact(HIT, 0, -10, 20); spikes(HIT, 0, -10, 12, 50, X.gold); F(up(HIT, HIT + 0.04, 0.6, 0.8), () => arcs(0, -10, 52, 9, 9));
      sand(HIT, 16, 0, 16, 84, 80); motes(HIT + 0.05, 18, 90, X.orange, X.ice, -10); scar(HIT, -66, 80, 6);
    },
  },
  fin: {
    is: "Cấp Năm: cột sét từ trời giáng xuống, cát sắt cuộn thành lưỡi cưa chém ngược từ sàn", d: 0.8,
    back: () => { hush(up(0.2, 0.28, 0.5, 0.76), 80); const g = so(0, 0.2); F(out(0.6, 0.86), () => { E(0, -78, 44 * g, 11 * g, X.black); E(-20, -74, 22 * g, 9 * g, X.iron); E(22, -73, 24 * g, 9 * g, X.iron); }); F(up(0.26, 0.29, 0.44, 0.56), () => { B(0, -76, 0, 25, 30, X.blue); B(0, -76, 0, 25, 17, X.ice); for (const d of [-1, 0, 1]) Z(d * 10, -76, d * 22, 24, 14, d + ((u * 28) | 0), 1, X.ice); }); ring(0.28, 0, 24, 86, X.ice, 7, 0.26); },
    front: () => { F(up(0, 0.06, 0.24, 0.3), () => { for (let i = 0; i < 4; i++) Z(-30 + i * 20, -74, -36 + i * 24, -50, 6, i + ((u * 24) | 0), 1, X.ice); }); const g = so(0.1, 0.28), q = s(0.46, 0.68); if (g > 0 && q < 1) for (const d of [-1, 1]) { const arc = (k) => [d * (66 - 50 * k), 27 - 52 * sin(k * PI * 0.62)]; swath(arc, 12 * (1 - q), q, g, X.black, X.steel, X.iron, 14); for (let i = 1; i < 6; i++) { const k = i / 6; if (k < g && k > q) { const [x, y] = arc(k); spike(x, y, x + d * 6, y - 13 * (1 - q), 4, X.black, X.iron); } } } strikeAt(0.29, 0, -14, 17, X.ice); sand(0.3, 16, 0, 0, 72, 70); motes(0.3, 14, 74, X.ice, X.gold, -14); scar(0.3, -40, 40, 5); },
  },
});
export const railgunAceStar1 = misaka.star1; export const railgunAceFinish = misaka.finish;
