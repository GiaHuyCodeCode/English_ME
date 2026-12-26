// Group 3 (first half): Edward, DIO, Natsu, Senku and Rimuru. A new first ultimate, a new finisher and two techniques each.
import { u, C, h, X, s, so, si, up, B, L, D, E, O, R, S as P, G, W, F, Z, firstStar, sin, cos, PI, abs, max, min, TAU, WHITE, clamp } from "./_kit.js";
import { HIT, contact, hush, thrown, roll, scar, swath } from "./_blow.js";
import { IN, out, ring, spikes, strikeAt, orb, spike, dress, openHand } from "./nhom1b-kit.js";

const debris = (t0, n, speed, c = X.iron, c2 = X.steel, y = 14) => thrown(t0, n, -PI / 2, 3.2, speed, (x, Y, i, k) => P([[x - 4, Y + 2], [x - 1, Y - 5], [x + 5, Y - 1], [x + 1, Y + 4]], i % 3 ? c : c2), { y, fall: 86 });
const motes = (t0, n, speed, c, c2 = WHITE, y = -4) => thrown(t0, n, -PI / 2, TAU, speed, (x, Y, i, k) => D(x, Y, 3 * (1 - k) + 0.6, i % 2 ? c : c2), { fall: 18, y });
/** A flat circle of alchemy or magic on any squash, with a turning star inside. */
const circle = (x, y, r, sq, turn, c, c2 = WHITE, n = 3) => { if (r < 3) return; const q = (a, d) => [x + cos(a) * d, y + sin(a) * d * sq]; for (const [d, col] of [[r, c], [r * 0.82, c]]) for (let i = 0; i < 24; i++) B(...q(i * TAU / 24, d), ...q((i + 1) * TAU / 24, d), 2.2, col); for (let i = 0; i < n * 2; i++) B(...q(turn + i * PI / n, r * 0.8), ...q(turn + (i + 2) * PI / n, r * 0.8), 1.6, c2); };

// ---- Edward Elric: everything comes out of the floor, after a clap
/** A pillar of dressed stone standing up out of the floor, H high. */
const block = (x, w, H, lean = 0) => { if (H < 3) return; P([[x - w - 2, 28], [x - w * 0.8 + lean - 2, 27 - H], [x + w * 0.8 + lean + 2, 23 - H], [x + w + 2, 28]], X.black); P([[x - w, 28], [x - w * 0.8 + lean, 29 - H], [x + lean, 27 - H], [x, 28]], X.steel); P([[x, 28], [x + lean, 27 - H], [x + w * 0.8 + lean, 25 - H], [x + w, 28]], X.iron); for (let k = 14; k < H - 4; k += 15) L(x - w * 0.9, 27 - k, x + w * 0.9, 24 - k, X.black); };
/** A stone fist, knuckles towards +x, r = half its height. */
const stoneFist = (x, y, r, rot = 0) => W(x, y, r / 20, rot, () => { P([[-24, -16], [6, -22], [24, -13], [25, 13], [8, 22], [-24, 16]], X.black); P([[-21, -13], [5, -19], [20, -11], [21, 11], [7, 19], [-21, 13]], X.iron); P([[-20, -12], [5, -17], [16, -10], [-6, -4]], X.steel); for (const k of [-8, 2, 11]) L(8, k, 22, k, X.black); B(-10, 6, 8, 10, 8, X.black); B(-10, 6, 8, 10, 5, X.steel); L(-12, -12, -4, 2, X.black); L(-4, 2, -9, 12, X.black); });
/** One finger of the giant hand: three tapering joints bending over towards its tips. */
const finger = (x0, y0, x1, y1, x2, y2, w) => { for (const [g, c] of [[4, X.black], [0, X.iron]]) { B(x0, y0, x1, y1, w + g, c); B(x1, y1, x2, y2, w * 0.76 + g, c); D(x1, y1, (w + g) / 2, c); D(x2, y2, (w * 0.76 + g) / 2, c); } B(x0 - w * 0.22, y0, x1 - w * 0.2, y1, w * 0.3, X.steel); L(x1 - w * 0.4, y1, x1 + w * 0.4, y1, X.black); };
const bolts = (n, r, y, seed) => { for (let i = 0; i < n; i++) { const d = (i - (n - 1) / 2) / n * 2 * r; Z(d, y, d + (h(i + seed) - 0.5) * 30, y - 18 - 22 * h(i), 8, seed + i + ((u * 22) | 0), 1, i % 2 ? X.ice : X.blue); } };

const alchemy = {
  // Ground Wall: the clap, and stone slabs shoot up one after another into the target.
  wall: {
    back: () => { circle(0, 25, 66 * so(0, 0.2), 0.24, u * 3, X.ice); F(out(0.7, 0.94), () => { [[30, 9, 62], [50, 10, 78], [68, 9, 50]].forEach(([x, w, H], i) => block(x, w, H * so(0.22 + i * 0.05, 0.34 + i * 0.05), 4)); }); },
    front: () => { F(out(0.7, 0.94), () => { [[-62, 8, 22], [-44, 9, 34], [-27, 9, 46]].forEach(([x, w, H], i) => block(x, w, H * so(0.04 + i * 0.07, 0.14 + i * 0.07), 8 * i / 2)); }); F(up(0, 0.06, 0.3, 0.46), () => bolts(5, 60, 26, 3)); strikeAt(IN, -6, -6, 13, X.ice); debris(IN, 12, 76); roll(IN, 0, 6, 70, X.iron, X.steel); },
  },
  // Stone Fist: a column of the floor grows a fist and punches.
  fist: {
    back: () => { circle(-70, 25, 30 * so(0, 0.16), 0.3, -u * 4, X.ice); ring(IN, 4, -4, 56, X.steel, 6); },
    front: () => { const f = si(0.06, IN), j = so(IN, IN + 0.12), x = -74 + 62 * f - 14 * j; F(out(0.6, 0.86), () => { for (let i = 0; i < 4; i++) block(-84 + i * ((x + 84) / 4), 8, (14 + i * 7) * so(0.02, 0.16), 6); B(-78, 16, x - 14, -4, 24, X.black); B(-78, 16, x - 14, -4, 19, X.iron); B(-76, 11, x - 16, -9, 5, X.steel); stoneFist(x, -4, 19, -0.1); }); F(up(0, 0.05, 0.22, 0.36), () => bolts(4, 26, -2, 9)); strikeAt(IN, 4, -4, 14, X.ice); debris(IN, 12, 80, X.iron, X.steel, -4); },
  },
};

const alchemist = firstStar("steel_alchemist", { by: "Edward" }, {
  seeds: 9100,
  tell: () => { // two palms meet, one of them steel, and the circle answers on the floor
    const c = si(0.1, 0.44), k = up(0, 0.1, 0.88, 1), d = 34 * (1 - c); F(k, () => { W(-60 - d, -26, 1, 0, () => openHand(0, 0, 15)); W(-60 + d, -26, 1, 0, () => { for (const [col, g] of [[X.black, 3], [X.steel, 0]]) { D(4, 0, 10 + g, col); for (let i = 0; i < 4; i++) B(2, -8 + i * 5.4, -15, -13 + i * 8, 4.6 + g, col); } L(0, -6, 10, -6, WHITE); }); if (c >= 1) { spikes(0.44, -60, -26, 10, 26, X.ice); circle(0, 25, 80 * so(0.46, 0.76), 0.24, u * 4, X.ice); bolts(6, 70, 26, 5); } });
  },
  ult: {
    is: "Vỗ tay, chạm đất: một bàn tay đá khổng lồ trồi lên sau lưng boss rồi khép năm ngón bóp xuống, điện xanh chạy khắp kẽ đá", d: 0.95,
    back: () => {
      hush(up(0, 0.08, 0.6, 0.86)); circle(0, 25, 86 * so(0, 0.12), 0.24, u * 3, X.ice);
      const g = so(0, HIT), c = so(HIT + 0.04, 0.42);
      F(out(0.76, 0.96), () => {
        const y = 64 - 50 * g;
        for (let i = 0; i < 4; i++) { const x = -42 + i * 28, bx = x * 1.4, tall = (i % 3 ? 74 : 62) * g; finger(x * 0.9, y - 6, bx - x * 0.1 * c, y - tall * 0.66, x * (1.6 - 1.25 * c), y - tall * (1.05 - 0.22 * c), 19); }
        P([[-54, 28], [-56, y - 14], [56, y - 14], [54, 28]], X.black); P([[-50, 28], [-52, y - 10], [52, y - 10], [50, 28]], X.iron); P([[-50, y - 10], [-18, y - 10], [-32, 28], [-48, 28]], X.steel);
        finger(-50, y + 16, -82, y - 8, -60 + 34 * c, y - 36 + 14 * c, 21);
      });
      roll(HIT, 0, 8, 86, X.iron, X.steel);
    },
    front: () => {
      F(out(0.62, 0.82), () => { for (const d of [-1, 1]) { block(d * 62, 11, 40 * so(0.02, HIT), -d * 8); block(d * 84, 8, 24 * so(0.06, HIT + 0.04), -d * 6); } });
      F(up(HIT, HIT + 0.04, 0.5, 0.7), () => { bolts(6, 66, 24, 11); for (const d of [-1, 1]) Z(d * 58, -58, d * 16, -12, 12, ((u * 26) | 0) + d, 1, X.ice); });
      contact(HIT, 0, -10, 17); contact(0.42, 0, -14, 12); spikes(0.42, 0, -14, 10, 46, X.ice); debris(HIT, 16, 94); motes(0.42, 14, 72, X.ice, WHITE, -14); scar(HIT, -56, 56, 5);
    },
  },
  fin: {
    is: "Trao đổi ngang giá: hai cây giáo đá mọc từ hai bên đâm chéo lên đúng giữa vòng luyện kim đang xoay", d: 0.8,
    back: () => { const g = so(0, 0.2); F(out(0.7, 0.92), () => { circle(0, -16, 60 * g, 1, u * 5, X.blue, X.ice, 3); circle(0, -16, 34 * g, 1, -u * 6, X.blue, X.ice, 2); }); },
    front: () => { const f = so(0.06, 0.28); F(out(0.62, 0.86), () => { for (const d of [-1, 1]) { const x0 = d * 76, x = x0 - d * 70 * f, y = 30 - 38 * f; spike(x0, 30, x, y, 13, X.iron, X.black, X.steel); spike(x0 + d * 8, 30, x0 - d * 26 * f, 30 - 34 * f, 8, X.steel, X.black); } }); F(up(0, 0.06, 0.34, 0.5), () => bolts(6, 70, 27, 2)); strikeAt(0.29, 0, -8, 16, X.ice); debris(0.3, 14, 74); roll(0.3, 0, 8, 76, X.iron, X.steel); },
  },
});
export const steelAlchemistStar1 = alchemist.star1; export const steelAlchemistFinish = alchemist.finish;

// ---- DIO: the clock stops, knives hang in the air, a road roller falls
const knife = (x, y, an, k = 1) => W(x, y, k, an, () => { P([[14, 0], [-2, -5], [-8, -3], [-8, 3], [0, 3]], X.black); P([[11, 0], [-1, -3], [-6, -1.6], [-6, 1.6], [0, 1.6]], X.bone); L(-5, -1, 8, -1, WHITE); B(-9, -5, -9, 5, 3, X.gold); B(-9, 0, -17, 0, 4, X.black); });
const clock = (x, y, r, hand, c = X.gold) => { if (r < 4) return; O(x, y, r, 4, X.black); O(x, y, r - 1, 2, c); for (let i = 0; i < 12; i++) { const an = i * TAU / 12; L(x + cos(an) * (r - 8), y + sin(an) * (r - 8), x + cos(an) * (r - 3), y + sin(an) * (r - 3), c); } B(x, y, x + cos(hand) * r * 0.7, y + sin(hand) * r * 0.7, 3, c); B(x, y, x + cos(hand / 12 - 1) * r * 0.46, y + sin(hand / 12 - 1) * r * 0.46, 4.4, c); D(x, y, 3.4, WHITE); };
/** The roller, its drum resting on y. */
const roller = (x, y) => W(x, y, 1, 0, () => { P([[-42, -44], [34, -44], [40, -26], [-44, -26]], X.black); P([[-40, -42], [32, -42], [37, -28], [-42, -28]], X.gold); P([[-28, -62], [6, -62], [12, -44], [-30, -44]], X.black); P([[-25, -59], [4, -59], [8, -47], [-26, -47]], X.ice); L(-22, -57, -8, -57, WHITE); B(20, -44, 20, -58, 6, X.black); for (const [dx, r] of [[-24, 18], [28, 14]]) { D(dx, -r, r + 2, X.black); D(dx, -r, r, X.steel); O(dx, -r, r * 0.55, 2.4, X.iron); for (let i = 0; i < 4; i++) { const an = i * PI / 2 + u * 4; L(dx, -r, dx + cos(an) * r * 0.9, -r + sin(an) * r * 0.9, X.iron); } } });

const world = {
  // WRYYY: the hand stands still, knives appear one by one in a ring round the target, then all of them go in at once.
  wry: {
    back: () => { F(up(0, 0.08, 0.5, 0.76), () => { clock(0, -14, 52, -PI / 2, X.purple); }); hush(up(0, 0.06, 0.52, 0.8), 80); },
    front: () => { const go = si(IN + 0.06, IN + 0.14); for (let i = 0; i < 14; i++) { const an = i * TAU / 14, t = 0.02 + i * 0.016, d = 56 - 46 * go; if (u > t && go < 1) knife(cos(an) * d * 1.25, -12 + sin(an) * d * 0.82, an + PI, 1.15); } strikeAt(IN + 0.14, 0, -12, 17, X.gold); thrown(IN + 0.16, 16, -PI / 2, TAU, 88, (x, y, i, k) => knife(x, y, k * 8 + i, 0.75), { y: -12, fall: 70 }); ring(IN + 0.15, 0, -12, 84, X.gold, 5); },
  },
  // Road Roller Da: a small one, dropped flat on the head, and the fists after it.
  roller: {
    back: () => { hush(up(0, 0.08, 0.5, 0.8), 70); clock(0, -26, 46 * so(0, 0.2), -PI / 2 + u * 2); },
    front: () => { const f = si(0.02, IN), b = up(IN, IN + 0.1, 0.46, 0.66), y = -74 + 46 * f - 12 * b; F(out(0.6, 0.82), () => W(0, y, 0.82, 0.05 * sin(u * 30), () => roller(0, 0))); if (u > IN && u < 0.66) for (let i = 0; i < 3; i++) { const k = (u * 16 + i / 3) % 1, x = -30 + i * 28; D(x, -52 - k * 6, 8, X.black); D(x, -52 - k * 6, 6, X.gold); spikes(IN + i * 0.1, x, -54, 6, 14, X.gold); } strikeAt(IN, 0, -14, 14, X.gold); roll(IN, 0, 8, 76, X.iron, X.gold); debris(IN, 10, 72); },
  },
};

const dio = firstStar("time_sage", { by: "DIO" }, {
  seeds: 9110,
  tell: () => { // the clock of the world appears and its hand stops dead
    const g = so(0, 0.3), k = up(0, 0.1, 0.88, 1), hand = -PI / 2 + TAU * 2 * so(0, 0.6); F(k, () => { clock(0, -34, 50 * g, hand); for (let i = 0; i < 10; i++) { const an = PI * 0.9 + i * PI * 1.2 / 9; if (u > 0.3 + i * 0.04) knife(cos(an) * 68, -20 + sin(an) * 50, an + PI, 1.1); } if (u > 0.6) { ring(0.6, 0, -34, 110, X.gold, 7); ring(0.66, 0, -34, 90, X.purple, 5); } });
  },
  ult: {
    is: "Thời gian ngưng: vòng vàng quét sân, một loạt dao treo quanh boss rồi xe lu rơi từ trời xuống nện một phát, bật nảy và dao đồng loạt lao vào", d: 1.1,
    back: () => { hush(up(0, 0.06, 0.64, 0.9), 96); ring(0, 0, -14, 130, X.gold, 8, 1, 0.3); F(up(0, 0.08, 0.6, 0.84), () => clock(0, -20, 66, -PI / 2, X.purple)); },
    front: () => {
      const f = si(0.02, HIT), b = up(HIT, HIT + 0.08, 0.34, 0.5), y = -96 + 68 * f - 14 * b;
      for (let i = 0; i < 12; i++) { const an = PI * 0.82 + i * PI * 1.36 / 11, t = 0.06 + i * 0.008, in_ = si(0.48 + (i % 4) * 0.02, 0.56 + (i % 4) * 0.02), d = 62 - 48 * in_; if (s(t, t + 0.04) > 0 && in_ < 1) knife(cos(an) * d * 1.2, -8 + sin(an) * d * 0.7, an + PI, 1.1); }
      F(out(0.54, 0.7), () => roller(0, y));
      contact(HIT, 0, -16, 18); roll(HIT, 0, 10, 92, X.iron, X.gold); debris(HIT, 16, 96); scar(HIT, -60, 60, 5);
      strikeAt(0.57, 0, -6, 17, X.gold); motes(0.58, 18, 88, X.gold, X.purple, -8);
    },
  },
  fin: {
    is: "Toki wo tomare: mặt đồng hồ vàng khựng lại, vòng dao tím vàng khép vào giữa", d: 0.8,
    back: () => { const g = so(0, 0.2); F(out(0.66, 0.9), () => { clock(0, -16, 58 * g, -PI / 2 + TAU * min(u, 0.14) * 5); for (let i = 0; i < 8; i++) { const an = i * TAU / 8; spike(cos(an) * 60 * g, -16 + sin(an) * 60 * g, cos(an) * 84 * g, -16 + sin(an) * 76 * g, 5, X.purple, X.black); } }); },
    front: () => { const f = si(0.18, 0.3), g = so(0, 0.14); for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + 0.3, d = 68 - 56 * f; if (g > 0 && u < 0.32) knife(cos(an) * d, -10 + sin(an) * d * 0.8, an + PI, g); } strikeAt(0.3, 0, -10, 17, X.gold); thrown(0.31, 10, -PI / 2, TAU, 76, (x, y, i, k) => knife(x, y, k * 9 + i, 0.8), { y: -10, fall: 60 }); ring(0.34, 0, -10, 80, X.purple, 5); },
  },
});
export const timeSageStar1 = dio.star1; export const timeSageFinish = dio.finish;

// ---- Natsu: fire with a dragon's shape, and at the last lightning in it
const fire = (x, y, H, lean = 0, t = 0) => { if (H < 4) return; const w = H * 0.34, n = lean + 5 * sin(u * 28 + t); for (const [k, c] of [[1.12, X.wine], [1, X.red], [0.7, X.orange], [0.4, X.gold]]) P([[x - w * k, y], [x - w * 0.95 * k, y - H * 0.38 * k], [x - w * 0.3 * k + n * 0.5, y - H * 0.62 * k], [x + n, y - H * k], [x + w * 0.4 * k + n * 0.4, y - H * 0.58 * k], [x + w * k, y - H * 0.4 * k], [x + w * k, y]], c); };
const fireball = (x, y, r, tail = 0, an = 0) => { if (r < 2) return; if (tail) W(x, y, 1, an, () => { P([[-tail, 0], [0, -r - 3], [0, r + 3]], X.red); P([[-tail * 0.7, 0], [0, -r], [0, r]], X.orange); }); D(x, y, r + 3, X.red); D(x, y, r, X.orange); D(x + r * 0.1, y - r * 0.1, r * 0.62, X.gold); D(x + r * 0.2, y - r * 0.2, r * 0.28, WHITE); };
/** The head of a dragon of fire, muzzle towards +x. */
const dragon = (x, y, k, gape) => W(x, y, k, 0, () => {
  for (let i = 0; i < 3; i++) fire(-30 - i * 6, -4 + i * 8, 30 - i * 5, -18, i);
  W(0, -4, 1, -0.3 * gape, () => { P([[-28, -18], [-48, -36], [-18, -26]], X.gold); P([[-32, -8], [-56, -16], [-28, -18]], X.orange); P([[-34, -10], [-12, -24], [8, -18], [20, -12], [44, -10], [48, -2], [22, 2], [-22, 6]], X.wine); P([[-30, -8], [-11, -20], [7, -15], [19, -9], [42, -7], [44, -3], [20, -1], [-20, 2]], X.red); P([[-22, -8], [-8, -16], [10, -10], [36, -7], [-4, -4]], X.orange); for (let i = 0; i < 4; i++) spike(8 + i * 10, 0, 9 + i * 10, 9, 3, X.bone, X.wine); P([[-6, -14], [8, -15], [2, -9]], X.gold); D(1, -12, 2, WHITE); });
  W(-10, 6, 1, 0.34 * gape, () => { P([[-20, -2], [6, 0], [38, 2], [32, 9], [-2, 13], [-22, 10]], X.wine); P([[-18, 0], [6, 2], [33, 4], [28, 7], [-2, 10], [-19, 7]], X.red); for (let i = 0; i < 3; i++) spike(8 + i * 10, 2, 9 + i * 10, -6, 3, X.bone, X.wine); });
});

const slayer = {
  // Wing Attack: two arms swept open, two wings of flame scissoring shut.
  wing: {
    back: () => { const g = so(0, 0.14); F(out(0.6, 0.86), () => { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) fire(d * (24 + i * 15), 27, (58 - i * 9) * g, d * 10, i); }); },
    front: () => { const f = so(0.08, IN + 0.04), q = s(0.4, 0.66); if (f > 0 && q < 1) for (const d of [-1, 1]) { swath((k) => [-58 + 80 * k, -8 + d * (44 - 62 * k) + d * 16 * sin(k * PI)], 16 * (1 - q), q, f, X.orange, X.gold, X.red, 14); swath((k) => [-70 + 76 * k, -8 + d * (56 - 66 * k)], 7 * (1 - q), q, f, X.red, X.orange, X.wine, 10); } strikeAt(IN, 4, -8, 15, X.gold); thrown(IN, 14, 0, 2.4, 82, (x, y, i, k) => fire(x, y, 15 * (1 - k) + 3, -6, i), { y: -8, fall: 30 }); },
  },
  // Sword Horn: the whole body wrapped in flame, head first, rising.
  horn: {
    back: () => { ring(IN, 6, -12, 60, X.orange, 8); roll(0.06, 1, 6, 60, X.red, X.orange); },
    front: () => { const f = si(0.04, IN), j = so(IN, 0.54), x = -96 + 92 * f + 26 * j, y = 18 - 30 * f - 34 * j; F(out(0.5, 0.74), () => { W(x, y, 1, -0.34, () => { for (const [g, c] of [[1.2, X.wine], [1, X.red], [0.7, X.orange], [0.4, X.gold]]) P([[-52 * g - 8, -14 * g], [-20, -20 * g], [22 * g, -5 * g], [34 * g, 0], [22 * g, 7 * g], [-20, 20 * g], [-52 * g - 8, 12 * g], [-30, 0]], c); D(8, 0, 8, X.black); D(8, 0, 6, X.skin); for (let i = 0; i < 4; i++) spike(8, -3, -6 - i * 2, -15 + i * 4, 3.4, X.pink, X.black); }); for (let i = 0; i < 4; i++) fire(x - 26 - i * 14, y + 14 + i * 7, 22 - i * 3, -10, i); }); strikeAt(IN, 4, -12, 15, X.gold); motes(IN, 14, 78, X.orange, X.gold, -12); },
  },
};

const natsu = firstStar("fire_fairy", { by: "Natsu" }, {
  seeds: 9120,
  tell: () => { // fire in one fist, lightning in the other, brought together
    const c = si(0.3, 0.72), k = up(0, 0.14, 0.9, 1), d = 30 * (1 - c); F(k, () => { fireball(-58 - d, -24, 13 * so(0, 0.3)); fire(-58 - d, -18, 30 * so(0, 0.3), -6); orb(-58 + d, -24, 11 * so(0.1, 0.4), X.gold, X.blue, X.straw); for (let i = 0; i < 4; i++) { const an = i * PI / 2 + u * 7; Z(-58 + d, -24, -58 + d + cos(an) * 24, -24 + sin(an) * 24, 7, i + ((u * 22) | 0), 1, X.blue); } if (c >= 1) { ring(0.72, -58, -24, 56, X.orange, 6); fireball(-58, -24, 18); } });
  },
  ult: {
    is: "Đầu rồng lửa bọc sét há hàm lao ngang sân, ngoạm boss rồi nổ thành cột lửa xoáy", d: 0.95,
    back: () => { hush(up(0, 0.08, 0.56, 0.84)); const g = so(HIT, HIT + 0.1); F(out(0.66, 0.92), () => { if (g > 0) for (const [x, H, l] of [[-46, 58, -8], [-18, 92, -4], [18, 100, 5], [46, 66, 9]]) fire(x, 27, H * g, l, x); }); roll(HIT, 0, 8, 86, X.red, X.orange); ring(HIT, 0, 24, 100, X.orange, 8, 0.24); },
    front: () => {
      const f = si(0, HIT), z = s(0.34, 0.52), x = -132 + 74 * f, y = -40 + 18 * f;
      F(out(0.3, 0.46), () => { for (let i = 5; i > 0; i--) fireball(x - 24 - i * 17, y - 4 + 12 * sin(u * 30 - i), 13 - i * 1.6); dragon(x, y, 1.05, 1 - so(HIT, HIT + 0.08)); for (let i = 0; i < 3; i++) Z(x - 50 + i * 26, y - 30, x - 20 + i * 24, y + 24, 10, i + ((u * 26) | 0), 1, i % 2 ? X.blue : X.straw); });
      contact(HIT, 0, -12, 19); spikes(HIT, 0, -12, 11, 48, X.gold); F(up(HIT, HIT + 0.04, 0.42, 0.6), () => { for (const d of [-1, 1]) Z(d * 40, -96, d * 18, 22, 16, d + ((u * 24) | 0), 1, X.straw); });
      thrown(HIT, 16, -PI / 2, TAU, 88, (px, py, i, k) => fire(px, py, 17 * (1 - k) + 3, 0, i), { fall: 22, y: -12 }); scar(HIT, -52, 52, 5);
    },
  },
  fin: {
    is: "Tiếng gầm Hỏa Long: luồng lửa xoắn ốc phun từ miệng hero, nở dần tới boss", d: 0.8,
    back: () => { const g = up(0.24, 0.34, 0.6, 0.86); F(g, () => { for (let i = 0; i < 5; i++) fire(8 + i * 14, 27, (62 - i * 7) * g, 12, i); }); roll(0.28, 1, 8, 80, X.red, X.orange); },
    front: () => { const f = so(0.06, 0.28), q = s(0.56, 0.8); if (f > 0 && q < 1) F(1 - q, () => { const x1 = -90 + 92 * f; P([[-92, -8], [x1, -12 - 22 * f], [x1, -12 + 22 * f]], X.wine); P([[-92, -8], [x1, -12 - 18 * f], [x1, -12 + 18 * f]], X.red); for (const [ph, c, w] of [[0, X.orange, 9], [PI, X.gold, 7]]) swath((k) => [-90 + (x1 + 90) * k, -10 + sin(k * 9 - u * 30 + ph) * 22 * k], w, 0, 1, c, X.straw, X.red, 18); fireball(x1, -12, 17 * f); }); strikeAt(0.29, 0, -12, 16, X.gold); thrown(0.3, 14, 0, 2.6, 80, (x, y, i, k) => fire(x, y, 14 * (1 - k) + 3, 4, i), { y: -12, fall: 34 }); scar(0.3, -30, 56, 4); },
  },
});
export const fireFairyStar1 = natsu.star1; export const fireFairyFinish = natsu.finish;

// ---- Senku: glass, numbers and the green light that turns things to stone
const flask = (x, y, k, rot, liquid = X.leaf) => W(x, y, k, rot, () => { P([[-5, -19], [5, -19], [5, -7], [15, 12], [11, 17], [-11, 17], [-15, 12], [-5, -7]], X.black); P([[-3, -17], [3, -17], [3, -6], [12, 11], [9, 15], [-9, 15], [-12, 11], [-3, -6]], X.ice); P([[-7, 3], [7, 3], [12, 11], [9, 15], [-9, 15], [-12, 11]], liquid); L(-5, 5, -9, 12, WHITE); D(2, 9, 2, WHITE); B(-6, -20, 6, -20, 3.4, X.steel); });
/** Drawn digits: seven-segment, so "10" reads as a number. */
const SEG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abfgcd" };
const digit = (x, y, n, k, c) => W(x, y, k, 0, () => { const ln = { a: [-6, -11, 6, -11], b: [6, -11, 6, 0], c: [6, 0, 6, 11], d: [-6, 11, 6, 11], e: [-6, 0, -6, 11], f: [-6, -11, -6, 0], g: [-6, 0, 6, 0] }; for (const [w, col] of [[7, X.black], [3.4, c]]) for (const s_ of SEG[n]) B(...ln[s_], w, col); });
const number = (x, y, text, k, c) => [...text].forEach((n, i) => digit(x + (i - (text.length - 1) / 2) * 18 * k, y, n, k, c));
/** The device that did it all: a small bird of black metal with green lines. */
const device = (x, y, k, rot, lit) => W(x, y, k, rot, () => { for (const d of [-1, 1]) { P([[d * 8, -2], [d * 30, -14], [d * 24, -1], [d * 29, 4], [d * 9, 7]], X.black); L(d * 10, 0, d * 26, -10, X.leaf); } D(0, 0, 12, X.black); D(0, 0, 10, X.iron); D(0, 0, 5, lit ? X.leaf : X.green); D(-2, -2, 2, WHITE); P([[-3, -10], [3, -10], [0, -18]], X.steel); });
const statueChips = (t0, n, speed, y = -6) => thrown(t0, n, -PI / 2, TAU, speed, (x, Y, i, k) => W(x, Y, 1, k * 8 + i, () => { P([[-5, -3], [2, -5], [6, 2], [-2, 5]], X.black); P([[-3, -2], [1, -3], [4, 1], [-1, 3]], i % 2 ? X.steel : X.bone); }), { y, fall: 80 });

const science = {
  // Flask: lobbed end over end; it breaks and the green froth boils out.
  flask: {
    back: () => { const g = so(IN, IN + 0.14); F(out(0.6, 0.86), () => { for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + 0.2; D(cos(an) * 34 * g, -12 + sin(an) * 30 * g, 11 - (i % 3) * 2, i % 2 ? X.green : X.leaf); } }); },
    front: () => { const f = s(0.02, IN); if (f < 1) flask(-86 + 88 * f, -6 - 46 * sin(f * PI) - 10 * f, 1.15, f * 11); strikeAt(IN, 2, -16, 14, X.leaf); thrown(IN, 10, -PI / 2, TAU, 70, (x, y, i, k) => P([[x - 3, y], [x + 4 * cos(i), y - 6 * (1 - k)], [x + 4, y + 3]], i % 2 ? X.ice : WHITE), { y: -16, fall: 60 }); thrown(IN, 9, -PI / 2, 3, 56, (x, y, i, k) => { O(x, y - 10 * k, 3 + 3 * h(i), 1.6, X.leaf); }, { y: -10, fall: -10 }); roll(IN, 0, 6, 60, X.green, X.leaf); },
  },
  // Ten Billion Percent: the number counts up over his finger and drops like a weight.
  percent: {
    back: () => { const g = up(IN, IN + 0.06, 0.62, 0.86); F(g, () => { for (let i = 0; i < 12; i++) { const an = i * TAU / 12; spike(cos(an) * 26, -14 + sin(an) * 26, cos(an) * (i % 2 ? 52 : 70), -14 + sin(an) * (i % 2 ? 46 : 62), 6, i % 2 ? X.green : X.leaf, X.black); } }); },
    front: () => { const f = si(0.2, IN), j = so(IN, IN + 0.16), y = -62 + 30 * f - 18 * j; F(out(0.66, 0.9), () => { if (u < 0.2) number(0, -62, String(10 ** min(4, (u * 24) | 0)), 1.3, X.ice); else { number(-14, y, "10000", 0.9, X.leaf); W(44, y, 0.9, 0, () => { for (const [w, c] of [[6, X.black], [3, X.leaf]]) { B(-6, 10, 6, -10, w, c); O(-5, -6, 3.4, w / 2, c); O(5, 6, 3.4, w / 2, c); } }); } }); strikeAt(IN, 0, -18, 14, X.leaf); motes(IN, 14, 76, X.leaf, X.ice, -18); },
  },
};

const senku = firstStar("stone_scientist", { by: "Senku" }, {
  seeds: 9130,
  tell: () => { // the voice command: metres, then seconds, counting down over the device
    const g = so(0, 0.2), k = up(0, 0.1, 0.9, 1), n = max(1, 3 - ((u * 3.4) | 0)); F(k, () => { device(-58, -30 + 3 * sin(u * 14), 1.3 * g, 0, u > 0.6); number(-6, -56, String(n), 1.6, n === 1 ? X.leaf : X.ice); for (let i = 0; i < 3; i++) { const t = (u * 2 + i / 3) % 1; O(-58, -30, 14 + 34 * t, 1.8 * (1 - t) + 0.4, X.leaf, 1 - t); } });
  },
  ult: {
    is: "Thiết bị Medusa bay tới, ánh sáng xanh nở thành quả cầu nuốt cả sân; boss hóa đá một nhịp rồi vỏ đá nứt vỡ tung", d: 1.1,
    back: () => { hush(up(0, 0.08, 0.6, 0.88)); const g = so(HIT - 0.06, HIT + 0.2); F(out(0.56, 0.82), () => { if (g > 0) { D(0, -12, 84 * g, X.green, 0.55); D(0, -12, 60 * g, X.leaf, 0.6); for (let i = 0; i < 3; i++) O(0, -12, (84 - i * 17) * g, 3.4, i % 2 ? X.black : X.leaf); for (let i = 0; i < 14; i++) { const an = i * TAU / 14 + u; L(cos(an) * 30 * g, -12 + sin(an) * 30 * g, cos(an) * 92 * g, -12 + sin(an) * 82 * g, i % 2 ? X.leaf : X.ice); } } }); const st = up(0.34, 0.4, 0.62, 0.66); F(st, () => { P([[-30, 28], [-34, -18], [-20, -44], [20, -44], [34, -18], [30, 28]], X.black); P([[-27, 28], [-31, -18], [-18, -41], [18, -41], [31, -18], [27, 28]], X.iron); P([[-27, 28], [-31, -18], [-18, -41], [-4, -41], [-10, 28]], X.steel); }); },
    front: () => {
      const f = s(0, HIT), x = -92 + 92 * f, y = -30 - 36 * sin(f * PI) + 6 * f; F(out(0.3, 0.4), () => device(x, y, 1.2, f * 8, true));
      contact(HIT, 0, -24, 17); spikes(HIT, 0, -24, 12, 52, X.leaf);
      const c = so(0.4, 0.6); F(up(0.4, 0.44, 0.62, 0.68), () => { for (let i = 0; i < 5; i++) { const an = -PI / 2 + (i - 2) * 1.1, ex = cos(an) * 36 * c, ey = -10 + sin(an) * 34 * c; L(0, -10, ex * 0.5 + 5 * (i % 2 ? 1 : -1), -10 + (ey + 10) * 0.5, X.black); L(ex * 0.5 + 5 * (i % 2 ? 1 : -1), -10 + (ey + 10) * 0.5, ex, ey, X.black); } });
      contact(0.64, 0, -10, 16); statueChips(0.64, 20, 92); roll(0.64, 0, 8, 86, X.iron, X.steel); ring(0.64, 0, -10, 76, X.leaf, 6);
    },
  },
  fin: {
    is: "Tia Medusa quét ngang: vòng xanh khép quanh boss, gai đá mọc lên từ sàn rồi vỡ vụn", d: 0.8,
    back: () => { const g = so(0.22, 0.34); F(out(0.6, 0.86), () => { for (let i = 0; i < 7; i++) { const x = -66 + i * 22; spike(x, 29, x * 1.1, 29 - (50 - abs(i - 3) * 8) * g, 10, X.iron, X.black, X.steel); } }); },
    front: () => { const f = so(0, 0.28); F(out(0.34, 0.5), () => { for (let i = 0; i < 3; i++) ring(i * 0.06, -62, -30, 30, X.leaf, 3, 1, 0.3); device(-62, -30, 1, 0, true); B(-52, -28, -52 + 52 * f, -28 + 18 * f, 12, X.green); B(-52, -28, -52 + 52 * f, -28 + 18 * f, 5, X.leaf); L(-52, -28, -52 + 52 * f, -28 + 18 * f, WHITE); }); for (const [dt, r] of [[0, 54], [0.06, 38]]) { const c = so(0.14 + dt, 0.3 + dt); if (c > 0 && c < 1) O(0, -10, r * (1.5 - c), 4, X.leaf); } strikeAt(0.29, 0, -10, 16, X.leaf); statueChips(0.34, 16, 76); },
  },
});
export const stoneScientistStar1 = senku.star1; export const stoneScientistFinish = senku.finish;

// ---- Rimuru: a soft blue body that eats, water that cuts, a light that unmakes
/** A plump slime, its belly on y. */
const blob = (x, y, r, sq = 1) => { if (r < 3) return; E(x, y - r * 0.7 * sq, r + 2.5, r * 0.78 * sq + 2.5, X.black); E(x, y - r * 0.7 * sq, r, r * 0.78 * sq, X.blue); E(x - r * 0.06, y - r * 0.8 * sq, r * 0.76, r * 0.56 * sq, X.ice); E(x - r * 0.4, y - r * 1.05 * sq, r * 0.2, r * 0.12, WHITE); if (r > 7) for (const d of [0.16, 0.56]) L(x + r * d - 2, y - r * 0.72 * sq, x + r * d + 3, y - r * 0.64 * sq, X.black); };
/** One jaw of dark water: d = -1 upper, 1 lower; open is how far apart. */
const jaw = (x, y, r, d, open) => { const V = [], N = 10; for (let i = 0; i <= N; i++) { const an = PI + (i * PI) / N; V.push([x + cos(an) * r, y + d * (open - sin(an) * r * 0.62)]); } P([[x - r - 4, y + d * open], ...V.map(([px, py]) => [px, py]), [x + r + 4, y + d * open]], X.black); P(V.map(([px, py]) => [x + (px - x) * 0.9, y + d * open + (py - y - d * open) * 0.86]), X.purple); for (let i = 0; i < 6; i++) { const tx = x - r * 0.75 + i * r * 0.3; spike(tx, y + d * (open + 2), tx + 3, y + d * (open - 13), 5, X.bone, X.black); } };
const drop = (x, y, an, len, w) => W(x, y, 1, an, () => { P([[w, 0], [0, -w], [-len, 0], [0, w]], X.blue); D(0, 0, w * 0.6, X.ice); D(1, -1, w * 0.25, WHITE); });

const tempest = {
  // Predator: the slime swells behind the target, opens and swallows.
  predator: {
    back: () => { const g = so(0, 0.16), open = 34 * (1 - si(0.16, IN)); F(out(0.56, 0.8), () => { jaw(0, -10, 46 * g, -1, open); jaw(0, -10, 46 * g, 1, open * 0.6); }); },
    front: () => { const open = 34 * (1 - si(0.16, IN)); if (u < IN) for (let i = 0; i < 4; i++) spike(-36 + i * 24, -8 - open - 20, -33 + i * 23, -8 - open - 8, 4, X.bone, X.black); strikeAt(IN, 0, -10, 14, X.purple); thrown(IN, 12, -PI / 2, TAU, 66, (x, y, i, k) => D(x, y, 4.4 * (1 - k) + 1, i % 2 ? X.ice : X.purple), { y: -10, fall: 40 }); const b = so(0.5, 0.64); if (b > 0) F(out(0.8, 0.96), () => { blob(-52, 27, 17 * b, 1 + 0.18 * sin(u * 22)); }); },
  },
  // Water Blade: thin discs of water skimmed one after another.
  water: {
    back: () => { for (let i = 0; i < 3; i++) ring(IN + i * 0.07, 6, -16 + i * 12, 40, X.ice, 4, 0.5); },
    front: () => { F(out(0.34, 0.5), () => blob(-80, 27, 15, 1 - 0.3 * up(0.02, 0.08, 0.12, 0.2))); for (let i = 0; i < 3; i++) { const t = 0.1 + i * 0.07, f = s(t, t + 0.12), y0 = -24 + i * 13; if (f > 0 && f < 1) { const x = -74 + 82 * f, y = 6 + (y0 - 6) * f; W(x, y, 1, -0.3 + i * 0.3, () => { E(0, 0, 20, 6, X.blue); E(2, -1, 15, 3.6, X.ice); L(-10, -2, 14, -2, WHITE); }); drop(x - 24, y, 0, 18, 3); } else { const g = s(t + 0.12, t + 0.3); if (g > 0 && g < 1) swath((k) => [-26 + 62 * k, y0 + (i - 1) * 16 * (k - 0.5)], 7 * (1 - g), g, 1, X.ice, WHITE, X.blue, 8); } } contact(IN, 4, -12, 13); thrown(IN, 16, 0, 2.6, 80, (x, y, i, k) => drop(x, y, k * 2 + i, 9 * (1 - k), 2.6), { y: -12, fall: 60 }); roll(IN + 0.04, 1, 5, 58, X.blue, X.ice); },
  },
};

const rimuru = firstStar("slime_king", { by: "Rimuru" }, {
  seeds: 9140,
  tell: () => { // three magic circles stack up over the target
    const k = up(0, 0.1, 0.9, 1); F(k, () => { [[-44, 40, 0.04], [-62, 30, 0.22], [-77, 20, 0.4]].forEach(([y, r, t], i) => circle(0, y, r * so(t, t + 0.2), 0.3, u * (i % 2 ? -5 : 5), X.ice, WHITE)); blob(-70, 27, 14 * so(0, 0.2), 1 + 0.12 * sin(u * 24)); });
  },
  ult: {
    is: "Phân Rã: ba tầng ma pháp trận giáng cột sáng trắng xanh xuống boss, hạt sáng bốc lên như đang tan biến", d: 1.0,
    back: () => { hush(up(0, 0.08, 0.6, 0.88), 96); const g = so(HIT - 0.05, HIT + 0.03), w = 1 - so(0.54, 0.8); if (g > 0 && w > 0) { R(-34 * w, -96, 68 * w, 122 * g, X.blue); R(-24 * w, -96, 48 * w, 122 * g, X.ice); R(-13 * w, -96, 26 * w, 122 * g, WHITE); } F(out(0.6, 0.84), () => { [[-78, 48], [-50, 58], [24, 70]].forEach(([y, r], i) => circle(0, y, r * so(0, 0.14), 0.28, u * (i % 2 ? -6 : 6), X.ice, X.blue)); }); },
    front: () => {
      contact(HIT, 0, -12, 20); ring(HIT, 0, 24, 100, X.ice, 9, 0.26); ring(HIT + 0.1, 0, -12, 70, X.blue, 6);
      F(up(HIT, HIT + 0.04, 0.6, 0.78), () => { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const k = (u * 3 + i * 0.25 + (d > 0 ? 0.12 : 0)) % 1; E(d * (30 + 6 * sin(k * 9)), 22 - 96 * k, 3.4, 8 * (1 - k) + 1, i % 2 ? X.ice : WHITE); } });
      for (let i = 0; i < 26; i++) { const f = s(0.3 + 0.2 * h(i), 0.74 + 0.24 * h(i + 1)); if (f <= 0 || f >= 1) continue; const x = -30 + 60 * h(i + 2) + 10 * sin(f * 8 + i), y = 20 - 40 * h(i + 3) - 62 * f, r = 5.4 * (1 - f) + 1; R(x - r / 2, y - r / 2, r, r, i % 3 ? X.ice : WHITE); }
      const b = so(0.6, 0.72); F(b * out(0.86, 0.98), () => blob(-70, 27, 15, 1 + 0.2 * sin(u * 30)));
    },
  },
  fin: {
    is: "Beelzebuth: hai hàm nước đen tím khổng lồ từ trên dưới ngoạm lại, rồi slime nhỏ nhả ra bong bóng no nê", d: 0.8,
    back: () => { const g = so(0, 0.18), open = 42 * (1 - si(0.16, 0.28)) + 30 * so(0.42, 0.6); F(out(0.6, 0.84), () => { D(0, -10, 52 * g, X.black); O(0, -10, 56 * g, 3, X.purple); for (let i = 0; i < 6; i++) swath((k) => { const an = i * TAU / 6 + u * 7 + k * 2.6, r = 52 * g * (1 - k * 0.8); return [cos(an) * r, -10 + sin(an) * r]; }, 8, 0, 1, X.purple, X.ice, X.black, 10); }); F(out(0.62, 0.8), () => { jaw(0, -12, 56 * g, -1, open); jaw(0, -8, 50 * g, 1, open); }); },
    front: () => { const open = 42 * (1 - si(0.16, 0.28)); if (u < 0.3) for (let i = 0; i < 5; i++) spike(-44 + i * 22, -12 - open - 24, -40 + i * 21, -12 - open - 10, 5, X.bone, X.black); strikeAt(0.29, 0, -10, 17, X.ice); thrown(0.3, 14, -PI / 2, TAU, 74, (x, y, i, k) => blob(x, y, 7 * (1 - k) + 2), { y: -8, fall: 70 }); roll(0.3, 0, 8, 76, X.purple, X.blue); },
  },
});
export const slimeKingStar1 = rimuru.star1; export const slimeKingFinish = rimuru.finish;

export function dressA(all) {
  dress(all.steel_alchemist.strike, alchemy, "wall", 9151);
  dress(all.time_sage.strike, world, "roller", 9152);
  dress(all.fire_fairy.strike, slayer, "wing", 9153);
  dress(all.stone_scientist.strike, science, "percent", 9154);
  dress(all.slime_king.strike, tempest, "predator", 9155);
}
