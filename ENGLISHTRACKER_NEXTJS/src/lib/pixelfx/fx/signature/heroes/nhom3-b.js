// Group 3 (second half): Naofumi, Subaru, Bam and Chung Myung get a first ultimate, a finisher and two techniques;
// Seiya and Kim Dokja, whose first ultimate and finisher were already drawn, get three techniques.
import { u, C, h, X, s, so, si, up, B, L, D, E, O, R, S as P, G, W, F, Z, firstStar, sin, cos, PI, abs, max, min, TAU, WHITE, clamp } from "./_kit.js";
import { HIT, contact, hush, thrown, roll, scar, swath } from "./_blow.js";
import { IN, out, ring, spikes, strikeAt, orb, spike, dress, knuckle } from "./nhom1b-kit.js";
import { man, spikes as hair } from "./_lead.js";

const motes = (t0, n, speed, c, c2 = WHITE, y = -4) => thrown(t0, n, -PI / 2, TAU, speed, (x, Y, i, k) => D(x, Y, 3 * (1 - k) + 0.6, i % 2 ? c : c2), { fall: 18, y });
const shards = (t0, n, speed, c, c2, y = -8, fall = 70) => thrown(t0, n, -PI / 2, TAU, speed, (x, Y, i, k) => W(x, Y, 1, k * 8 + i, () => { P([[-6, -2], [5, -5], [2, 6]], i % 2 ? c : c2); }), { y, fall });
const chainLine = (x0, y0, x1, y1) => { const n = max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 8)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; O(x, y, i % 2 ? 3 : 4.4, 2.4, i % 2 ? X.iron : X.steel); } };

// ---- Naofumi: a shield, and what the cursed one grows
/** A round shield with a gem boss, r across. */
const shield = (x, y, r, rim = X.steel, face = X.green, gem = X.ice, rot = 0) => { if (r < 3) return; D(x, y, r + 3, X.black); D(x, y, r, rim); D(x, y, r * 0.76, face); O(x, y, r * 0.76, max(1.4, r * 0.06), X.black); for (let i = 0; i < 6; i++) { const an = rot + i * TAU / 6; spike(x + cos(an) * r * 0.3, y + sin(an) * r * 0.3, x + cos(an) * r * 0.98, y + sin(an) * r * 0.98, r * 0.09, rim, X.black); D(x + cos(an + 0.5) * r * 0.87, y + sin(an + 0.5) * r * 0.87, r * 0.06, X.bone); } D(x, y, r * 0.28, X.black); D(x, y, r * 0.22, gem); D(x - r * 0.08, y - r * 0.08, r * 0.08, WHITE); };
/** One toothed jaw plate of the cursed trap, standing on the floor at side d. */
const trap = (d, open, g) => W(d * (10 + 44 * open), 27, 1, d * 0.5 * open, () => { P([[0, 0], [d * 26, 0], [d * 34, -40 * g], [d * 20, -76 * g], [0, -84 * g], [d * 8, -44 * g]], X.black); P([[d * 4, -3], [d * 23, -3], [d * 29, -40 * g], [d * 18, -71 * g], [d * 4, -78 * g], [d * 11, -44 * g]], X.wine); for (let i = 0; i < 5; i++) spike(d * 6, -(12 + i * 15) * g, -d * 12, -(12 + i * 15) * g - 3, 5, X.bone, X.black); L(d * 26, -20 * g, d * 16, -64 * g, X.red); });
const curseFire = (x, y, H, lean = 0, t = 0) => { if (H < 4) return; const w = H * 0.3, n = lean + 5 * sin(u * 26 + t); for (const [k, c] of [[1.1, X.black], [1, X.wine], [0.66, X.red], [0.32, X.orange]]) P([[x - w * k, y], [x - w * 0.9 * k, y - H * 0.4 * k], [x + n, y - H * k], [x + w * 0.95 * k, y - H * 0.44 * k], [x + w * k, y]], c); };

const guard = {
  // Shield Prison: plates of light drop into a cage around the target and lock.
  prison: {
    back: () => { const g = so(0.04, IN); F(out(0.66, 0.92), () => { for (const x of [-26, 0, 26]) { const y = -70 + (70 - abs(x) * 0.3) * g; shield(x, y - 26, 15, X.steel, X.green); } E(0, 25, 52 * g, 9, X.green); E(0, 25, 40 * g, 6, X.black); }); },
    front: () => { F(out(0.66, 0.92), () => { [-48, -30, 30, 48].forEach((x, i) => { const f = si(0.02 + i * 0.03, IN - 0.06 + i * 0.03), y = -80 + 74 * f; B(x, y - 30, x, y + 30, 8, X.black); B(x, y - 30, x, y + 30, 4, X.ice); shield(x, y, 9); }); const c = so(IN, IN + 0.08); if (c > 0) for (const y of [-40, 20]) { B(-48 * c, y, 48 * c, y, 6, X.black); B(-48 * c, y, 48 * c, y, 3, X.ice); } }); contact(IN, 0, -10, 13); ring(IN, 0, -10, 66, X.leaf, 5); motes(IN, 12, 68, X.ice, X.leaf, -10); roll(IN, 0, 6, 64, X.green, X.leaf); },
  },
  // Iron Maiden: the toothed plates rise from the floor and clap shut.
  maiden: {
    back: () => { hush(up(0, 0.1, 0.5, 0.8), 74); const open = 1 - si(0.16, IN) + so(0.46, 0.64); F(out(0.66, 0.88), () => { for (const d of [-1, 1]) trap(d, open, so(0, 0.16)); }); },
    front: () => { const c = up(IN - 0.02, IN, 0.34, 0.5); F(c, () => { for (let i = 0; i < 4; i++) for (const d of [-1, 1]) spike(d * 30, -50 + i * 20, d * 9, -46 + i * 20, 4, X.bone, X.black); }); strikeAt(IN, 0, -10, 14, X.red); thrown(IN, 12, -PI / 2, TAU, 70, (x, y, i, k) => D(x, y, 3.4 * (1 - k) + 0.8, i % 2 ? X.red : X.wine), { y: -10, fall: 60 }); roll(IN, 0, 6, 70, X.wine, X.red); },
  },
};

const naofumi = firstStar("shield_hero", { by: "Naofumi" }, {
  seeds: 9200,
  tell: () => { // the green shield darkens: fire crawls over it and the gem turns red
    const g = so(0, 0.24), t = s(0.34, 0.62), k = up(0, 0.1, 0.9, 1); F(k, () => { if (t > 0) for (let i = 0; i < 7; i++) curseFire(-86 + i * 9, -8, (34 + 20 * h(i)) * t, -6, i); shield(-60, -28, 27 * g, t > 0.5 ? X.wine : X.steel, t > 0.5 ? X.black : X.green, t > 0.5 ? X.red : X.ice, u * 2); if (t > 0.5) ring(0.6, -60, -28, 44, X.red, 5); });
  },
  ult: {
    is: "Khiên Thịnh Nộ: lửa nguyền đỏ đen bùng sau lưng, hai nửa thiết xử nữ răng nhọn kẹp sập lấy boss, xích máu quất ra", d: 1.1,
    back: () => { hush(up(0, 0.08, 0.6, 0.88), 96); const g = so(0, HIT), open = 1 - si(0.06, HIT) + so(0.56, 0.74); F(out(0.7, 0.92), () => { for (let i = 0; i < 9; i++) curseFire((i - 4) * 19, 27, (50 + 40 * (1 - abs(i - 4) / 5) + 20 * h(i)) * g, (i - 4) * 3, i); shield(0, -52, 34 * g, X.wine, X.black, X.red, -u * 3); for (const d of [-1, 1]) trap(d, open, g * 1.16); }); },
    front: () => {
      contact(HIT, 0, -10, 19); spikes(HIT, 0, -10, 12, 50, X.red);
      F(up(HIT, HIT + 0.06, 0.6, 0.78), () => { for (const d of [-1, 1]) for (const [y0, y1] of [[-62, 6], [8, -40]]) chainLine(d * 92, y0, d * (92 - 70 * so(HIT, HIT + 0.14)), y0 + (y1 - y0) * so(HIT, HIT + 0.14)); });
      for (let i = 0; i < 6; i++) { const t = 0.34 + i * 0.035, g = so(t, t + 0.06); if (g > 0 && u < 0.74) { const x = -60 + i * 24; spike(x, 29, x * 0.8, 29 - (26 + 14 * h(i)) * g * (1 - s(0.62, 0.74)), 6, X.wine, X.black, X.red); } }
      thrown(HIT, 16, -PI / 2, TAU, 84, (x, y, i, k) => D(x, y, 4 * (1 - k) + 0.8, i % 2 ? X.red : X.wine), { fall: 50, y: -10 }); scar(HIT, -56, 56, 5);
    },
  },
  fin: {
    is: "Hiến tế máu: khiên đỏ đen đập thẳng tới, gai máu đâm chéo từ sàn lên quanh boss", d: 0.8,
    back: () => { const g = so(0.24, 0.36); F(out(0.62, 0.86), () => { for (let i = 0; i < 8; i++) { const x = -77 + i * 22; spike(x * 0.6, 29, x * 1.15, 29 - (68 - abs(x) * 0.4) * g, 8, i % 2 ? X.red : X.wine, X.black, X.orange); } }); },
    front: () => { const f = si(0.04, 0.27), j = so(0.3, 0.5), x = -96 + 76 * f - 22 * j; F(out(0.54, 0.76), () => { for (let i = 3; i > 0; i--) F(0.35 * (1 - j), () => shield(x - i * 17, -12, 22 - i * 3, X.wine, X.black, X.red)); shield(x, -12, 26, X.wine, X.black, X.red, u * 4); }); strikeAt(0.28, 2, -12, 17, X.red); shards(0.3, 12, 74, X.red, X.wine); roll(0.3, 1, 6, 72, X.wine, X.red); },
  },
});
export const shieldHeroStar1 = naofumi.star1; export const shieldHeroFinish = naofumi.finish;

// ---- Subaru: shadow hands nobody else sees, and a clock that runs backwards
/** A long shadow arm from (x0, y0) to an open claw at (x1, y1). */
const shadowHand = (x0, y0, x1, y1, w, grab = 0) => { const an = Math.atan2(y1 - y0, x1 - x0), m = (k) => [x0 + (x1 - x0) * k - sin(an) * sin(k * PI * 1.6 + u * 9) * w * 0.8, y0 + (y1 - y0) * k + cos(an) * sin(k * PI * 1.6 + u * 9) * w * 0.8]; swath(m, w * 1.2, 0, 1, X.black, X.wine, X.purple, 14); const [hx, hy] = m(1); W(hx, hy, w / 10, an, () => { for (const [g, c] of [[3, X.purple], [0, X.black]]) { D(0, 0, 8 + g, c); for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.5, kx = cos(a) * 15, ky = sin(a) * 15; B(0, 0, kx, ky, 4.4 + g, c); B(kx, ky, kx + cos(a * (1 - 1.8 * grab)) * 10, ky + sin(a * (1 - 1.8 * grab)) * 10, 3 + g, c); } B(-2, 5, 6, 15 - 6 * grab, 4 + g, c); } }); };
const dial = (x, y, r, turn, c) => { if (r < 4) return; O(x, y, r, 4, X.black); O(x, y, r - 1, 1.8, c); for (let i = 0; i < 12; i++) { const an = i * TAU / 12; D(x + cos(an) * (r - 6), y + sin(an) * (r - 6), 1.8, c); } B(x, y, x + cos(turn) * r * 0.74, y + sin(turn) * r * 0.74, 3, c); B(x, y, x + cos(turn / 8) * r * 0.46, y + sin(turn / 8) * r * 0.46, 4, c); };

const witch = {
  // Invisible Providence: one hand only he sees slides in and slaps down.
  hands: {
    back: () => { const g = up(0, 0.1, 0.56, 0.82); F(g, () => { E(-72, 25, 30, 7, X.black); for (let i = 0; i < 5; i++) curseFire(-86 + i * 7, 26, 18 + 12 * h(i), 0, i); }); ring(IN, 4, -10, 54, X.purple, 6); },
    front: () => { const f = si(0.04, IN), q = so(0.46, 0.68), x = -72 + 68 * f - 70 * q, y = 14 - 24 * f - 40 * sin(f * PI) + 20 * q; if (u < 0.74) F(out(0.56, 0.74), () => shadowHand(-74, 24, x, y, 15, 0.3 * s(IN, IN + 0.06))); strikeAt(IN, 2, -10, 14, X.purple); motes(IN, 14, 66, X.purple, X.black, -10); },
  },
  // Rewind: the hand runs backwards and the last three poses replay in reverse.
  rewind: {
    back: () => { F(up(0, 0.1, 0.7, 0.9), () => dial(0, -24, 40, -PI / 2 - TAU * 2 * so(0.02, 0.6), X.purple)); },
    front: () => { [[-18, 0.1], [-44, 0.18], [-70, 0.26]].forEach(([x, t], i) => { const al = up(t, t + 0.02, t + 0.14, t + 0.3); F(al, () => man(x, 8, 0.92, i ? "dash" : "punch", i ? X.purple : C[2], X.black, false, hair(X.black, 5, 11))); }); F(up(IN, IN + 0.04, 0.5, 0.66), () => { for (let i = 0; i < 6; i++) { const y = -40 + i * 12, d = i % 2 ? 1 : -1, k = s(IN, 0.66); R(-44 + d * 30 * (1 - k), y, 88, 2.6, i % 3 ? X.purple : X.ice); } }); strikeAt(IN, -2, -10, 13, X.purple); F(up(0.4, 0.44, 0.6, 0.8), () => { for (const x of [-6, 12]) { P([[x, -58], [x - 16, -48], [x, -38]], X.black); P([[x - 2, -54], [x - 12, -48], [x - 2, -42]], X.ice); } }); },
  },
};

const subaru = firstStar("time_leaper", { by: "Subaru" }, {
  seeds: 9210,
  tell: () => { // the heartbeat stops: the dark pools under his feet and a hand closes on a heart
    const g = so(0, 0.3), k = up(0, 0.1, 0.9, 1), beat = 1 + 0.16 * max(0, sin(u * 16)) * (u < 0.6 ? 1 : 0); F(k, () => { E(-60, 25, 34 * g, 8, X.black); W(-60, -30, beat * g, 0, () => { for (const [r, c] of [[11, X.black], [9, X.red]]) { D(-6, -3, r - 2, c); D(6, -3, r - 2, c); P([[-r - 4, 0], [r + 4, 0], [0, r + 5]], c); } D(-6, -6, 2, WHITE); }); const c = so(0.5, 0.84); if (c > 0) shadowHand(-60, 24, -60 + 14 * (1 - c), -30, 12, c); });
  },
  ult: {
    is: "Trở Về Từ Cái Chết: bóng tối tràn sân, sáu bàn tay đen chộp vào boss, mặt kính thời gian vỡ rồi đồng hồ quay ngược hút mọi mảnh về", d: 1.2,
    back: () => { hush(up(0, 0.08, 0.7, 0.94), 100); E(0, 25, 92 * so(0, 0.16) * (1 - s(0.72, 0.94)), 12, X.black); F(up(0.48, 0.56, 0.84, 0.98), () => dial(0, -18, 62, -PI / 2 - TAU * 3 * so(0.5, 0.94), X.ice)); },
    front: () => {
      const q = so(0.46, 0.62);
      F(out(0.56, 0.7), () => { for (let i = 0; i < 6; i++) { const d = i % 2 ? 1 : -1, row = (i / 2) | 0, t = 0.02 + i * 0.015, f = so(t, HIT + i * 0.015) * (1 - q), tx = d * (36 + row * 3), ty = -36 + row * 22; if (f > 0.04) shadowHand(d * 104, 34 - row * 46, d * 104 + (tx - d * 104) * f, 34 - row * 46 + (ty - 34 + row * 46) * f, 9, s(HIT, HIT + 0.1)); } });
      contact(HIT, 0, -12, 18); ring(HIT, 0, -12, 80, X.purple, 7);
      F(up(HIT, HIT + 0.02, 0.5, 0.56), () => { for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + 0.2, mx = cos(an) * 34 + 8 * h(i), my = -16 + sin(an) * 34; L(cos(an) * 12, -16 + sin(an) * 12, mx, my, WHITE); L(mx, my, cos(an + 0.16) * 82, -16 + sin(an + 0.16) * 70, X.ice); } });
      for (let i = 0; i < 16; i++) { const out_ = so(0.5, 0.66), back = si(0.7, 0.9), f = out_ * (1 - back); if (u < 0.5 || u > 0.9) continue; const an = i * 2.4, d = 14 + (30 + 40 * h(i)) * f; W(cos(an) * d, -14 + sin(an) * d * 0.8, 1, i + 5 * f, () => { P([[-9, -3], [7, -8], [3, 9]], X.ice); P([[-6, -2], [5, -6], [2, 5]], i % 2 ? X.purple : X.black); }); }
      contact(0.9, 0, -14, 15);
    },
  },
  fin: {
    is: "Bàn tay bóng khổng lồ vươn ra từ sau lưng boss rồi chụp từ trên xuống, nghiền nát", d: 0.8,
    back: () => { const g = up(0, 0.12, 0.62, 0.86); F(g, () => { E(34, 25, 44, 9, X.black); ring(0.3, 0, -10, 76, X.purple, 7); }); F(out(0.6, 0.82), () => shadowHand(64, 28, 40 - 40 * si(0.16, 0.28), -70 * so(0, 0.16) + 44 * si(0.16, 0.28), 24, si(0.2, 0.3))); },
    front: () => { const f = si(0.14, 0.28); F(out(0.5, 0.7), () => { for (const d of [-1, 1]) shadowHand(d * 90, 30, d * (70 - 46 * f), 2 - 8 * f, 10, f); }); strikeAt(0.29, 0, -14, 16, X.purple); shards(0.3, 14, 70, X.black, X.purple, -10); roll(0.3, 0, 8, 80, X.black, X.purple); scar(0.3, -40, 40, 4); },
  },
});
export const timeLeaperStar1 = subaru.star1; export const timeLeaperFinish = subaru.finish;

// ---- Bam: marbles of shinsu, and the black needle
const shinsu = (x, y, r) => { if (r < 2) return; D(x, y, r + 3, X.black); D(x, y, r + 1, X.blue); D(x, y, r * 0.8, X.ice); for (let i = 0; i < 2; i++) swath((k) => { const an = u * 14 + i * PI + k * 2.6; return [x + cos(an) * r * (0.3 + 0.5 * k), y + sin(an) * r * (0.3 + 0.5 * k)]; }, r * 0.2, 0, 1, WHITE, WHITE, X.blue, 6); D(x, y, r * 0.26, WHITE); };
/** The long black needle, tip at the origin pointing +x, green ribbon on the grip. */
const needle = (x, y, an, len) => W(x, y, 1, an, () => { P([[10, 0], [-14, -5], [-len, -3.4], [-len, 3.4], [-14, 5]], X.green); P([[6, 0], [-14, -3], [-len, -2], [-len, 2], [-14, 3]], X.black); L(-12, -1, -len + 4, -1, X.leaf); B(-len, -9, -len, 9, 4, X.steel); B(-len, 0, -len - 14, 0, 4.4, X.black); for (let i = 0; i < 2; i++) swath((k) => [-len - 6 - k * 30, (i ? 6 : -6) * k + sin(k * 7 + u * 20 + i * 3) * 5 * k], 5 * (1 - 0.5 * i), 0, 1, i ? X.leaf : X.green, X.leaf, X.black, 8); });

const tower = {
  // Baang: one marble, fired from the finger, bursting into a ring.
  baang: {
    back: () => { const g = so(IN, IN + 0.16); F(out(0.56, 0.84), () => { for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + u * 2; shinsu(cos(an) * 46 * g, -12 + sin(an) * 40 * g, 5 * (1 - s(0.6, 0.84)) + 1); } }); ring(IN, 2, -12, 60, X.ice, 7); },
    front: () => { const f = si(0.1, IN), x = -72 + 74 * f; F(out(0.3, 0.44), () => { for (let i = 0; i < 3; i++) ring(i * 0.04, -76, -14, 20, X.ice, 2.4, 1, 0.2); if (u < 0.1) shinsu(-72, -14, 12 * so(0, 0.1)); }); if (u >= 0.1 && u < IN) { swath((k) => [-72 + (x + 72) * k, -14], 10, 0, 1, X.blue, X.ice, X.black, 8); shinsu(x, -14, 12); } strikeAt(IN, 2, -12, 14, X.ice); motes(IN, 14, 74, X.ice, X.blue, -12); },
  },
  // Black March: the needle comes down from high up and pins the floor.
  march: {
    back: () => { const g = up(IN, IN + 0.06, 0.6, 0.86); F(g, () => { for (let i = 0; i < 7; i++) { const x = -48 + i * 16; spike(x, 27, x * 1.2, 27 - (44 - abs(i - 3) * 7) * g, 7, i % 2 ? X.blue : X.ice, X.black); } }); ring(IN, 0, 24, 76, X.leaf, 7, 0.26); },
    front: () => { const f = si(0.04, IN), q = so(0.6, 0.78), x = -74 + 68 * f, y = -88 + 82 * f, an = Math.atan2(82, 68); if (f > 0 && u < IN + 0.14) swath((k) => [-74 + 68 * k, -88 + 82 * k], 8, max(0, f - 0.5 + s(IN, IN + 0.14)), f, X.leaf, WHITE, X.black, 10); F(1 - q, () => needle(x, y, an, 62)); strikeAt(IN, -4, -6, 14, X.leaf); thrown(IN, 12, -PI / 2, 3.4, 72, (px, py, i, k) => petalLeaf(px, py, k * 8 + i), { y: 0, fall: 66 }); roll(IN, 0, 6, 66, X.blue, X.ice); },
  },
};
function petalLeaf(x, y, rot) { W(x, y, 1, rot, () => { P([[-7, 0], [0, -4], [7, 0], [0, 4]], X.leaf); L(-6, 0, 6, 0, X.green); }); }

const bam = firstStar("tower_bam", { by: "Bam" }, {
  seeds: 9220,
  tell: () => { // marbles of shinsu appear one by one in an arc
    const k = up(0, 0.1, 0.9, 1); F(k, () => { for (let i = 0; i < 7; i++) { const an = PI + 0.25 + i * (PI - 0.5) / 6, g = so(i * 0.09, i * 0.09 + 0.16); shinsu(cos(an) * 66, -4 + sin(an) * 58, 10 * g); if (g > 0 && g < 1) O(cos(an) * 66, -4 + sin(an) * 58, 10 + 16 * g, 2 * (1 - g) + 0.4, X.ice); } });
  },
  ult: {
    is: "Điều khiển Shinsu: vòng cầu nước xoay quanh, lần lượt bắn vào boss rồi nổ thành ba vòng sóng lồng nhau và cột shinsu dâng cao", d: 1.05,
    back: () => { hush(up(0, 0.08, 0.6, 0.88), 96); [0, 0.07, 0.14].forEach((t, i) => ring(HIT + t + 0.18, 0, -12, 90 - i * 18, i % 2 ? X.blue : X.ice, 9 - i * 2)); const g = so(0.36, 0.5); F(out(0.68, 0.92), () => { if (g > 0) for (const [ph, c, w] of [[0, X.blue, 17], [PI, X.ice, 11]]) swath((k) => [sin(k * 7 - u * 18 + ph) * 36 * (1 - k * 0.5), 26 - 118 * k], w, 0, g, c, WHITE, X.black, 20); }); ring(0.36, 0, 24, 96, X.ice, 8, 0.24); },
    front: () => {
      for (let i = 0; i < 9; i++) { const an = i * TAU / 9 + u * 3, t = HIT - 0.04 + i * 0.028, f = si(t, t + 0.08), d = 66 * (1 - f) + 6; if (f < 1) { const x = cos(an) * d, y = -12 + sin(an) * d * 0.82; if (f > 0) swath((k) => [cos(an) * (d + 26 * k), -12 + sin(an) * (d + 26 * k) * 0.82], 7, 0, 1, X.ice, WHITE, X.blue, 6); shinsu(x, y, 9 * so(0, 0.1)); } else contact(t + 0.08, cos(an) * 8, -12 + sin(an) * 8, 8); }
      contact(0.38, 0, -12, 19); spikes(0.38, 0, -12, 12, 52, X.ice); motes(0.4, 20, 92, X.ice, X.blue, -12); scar(0.38, -52, 52, 4);
    },
  },
  fin: {
    is: "Black March xuyên thẳng: kim đen ruy băng xanh đâm ngang, sau lưng bung nở vòng shinsu và cánh lá", d: 0.8,
    back: () => { const g = so(0.26, 0.42); F(out(0.6, 0.86), () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + u * 2; spike(0, -10, cos(an) * 68 * g, -10 + sin(an) * 56 * g, 10, i % 2 ? X.blue : X.green, X.black, X.ice); } }); ring(0.3, 0, -10, 80, X.ice, 7); },
    front: () => { const f = si(0.08, 0.27), x = -100 + 118 * f + 14 * so(0.27, 0.44), q = so(0.56, 0.74); F(out(0.06, 0.02) + 1 - q, () => { if (u < 0.3) shinsu(-96, -10, 14 * so(0, 0.08) * (1 - s(0.2, 0.3))); needle(x, -10, 0, 74); }); strikeAt(0.28, 2, -10, 16, X.ice); thrown(0.3, 14, 0, 2.2, 82, (px, py, i, k) => petalLeaf(px, py, k * 9 + i), { y: -10, fall: 40 }); motes(0.3, 12, 66, X.ice, X.blue, -10); },
  },
});
export const towerBamStar1 = bam.star1; export const towerBamFinish = bam.finish;

// ---- Chung Myung: the sword draws plum blossoms
const blossom = (x, y, r, rot = 0) => { if (r < 2) return; for (let i = 0; i < 5; i++) { const an = rot + i * TAU / 5; D(x + cos(an) * r * 0.62, y + sin(an) * r * 0.62, r * 0.52 + 1.4, X.wine); } for (let i = 0; i < 5; i++) { const an = rot + i * TAU / 5; D(x + cos(an) * r * 0.62, y + sin(an) * r * 0.62, r * 0.52, X.pink); } D(x, y, r * 0.4, X.bone); D(x, y, r * 0.2, X.gold); };
const petals = (t0, n, speed, y = -10, fall = 56) => thrown(t0, n, -PI / 2, TAU, speed, (x, Y, i, k) => W(x, Y, 1, k * 9 + i, () => { P([[-6, 0], [0, -4], [6, -2], [3, 0], [6, 3], [0, 4]], i % 3 ? X.pink : WHITE); }), { y, fall, life: 0.7 });
const jian = (x, y, an, len = 44) => W(x, y, 1, an, () => { P([[8, 0], [-6, -4], [-len, -4], [-len, 4], [-6, 4]], X.black); P([[5, 0], [-6, -2], [-len, -2], [-len, 2], [-6, 2]], X.steel); L(-6, -1, -len + 2, -1, WHITE); B(-len, -8, -len, 8, 4, X.gold); B(-len, 0, -len - 13, 0, 4.4, X.black); swath((k) => [-len - 13 - 16 * k, 3 * sin(k * 6 + u * 16) + 10 * k], 3, 0, 1, X.red, X.red, X.wine, 6); });
/** A branch from its root, growing by g, with blossoms at the joints. */
const branch = (pts, w, g, r) => { const n = (pts.length - 1) * g; for (let i = 0; i < n; i++) { const t = min(1, n - i), [x0, y0] = pts[i], [x1, y1] = pts[i + 1], x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, ww = w * (1 - i / pts.length); B(x0, y0, x, y, ww + 2.4, X.black); B(x0, y0, x, y, ww, X.brown); if (t >= 1) blossom(x1, y1, r * (0.7 + 0.4 * h(i + pts[0][0] | 0)), i); } };

const plum = {
  // Plum Blossom Descends: a cut straight down that sheds flowers all the way.
  descend: {
    back: () => { const g = so(IN, IN + 0.12); F(out(0.6, 0.86), () => { [[-30, -40], [32, -34], [-38, 2], [36, 6], [0, -54]].forEach(([x, y], i) => blossom(x * g, -8 + (y + 8) * g, 11 * g, u * 3 + i)); }); },
    front: () => { const f = si(0.1, IN), q = s(0.4, 0.66), arc = (k) => [-34 + 40 * sin(k * PI * 0.7), -76 + 96 * k]; if (f > 0 && q < 1) swath(arc, 17 * (1 - q), q, f, X.pink, WHITE, X.wine, 16); F(out(0.4, 0.56), () => { const [x, y] = arc(f), [px, py] = arc(max(0, f - 0.05)); jian(x, y, f > 0.05 ? Math.atan2(y - py, x - px) : 0.6, 38); }); for (let i = 0; i < 5; i++) { const t = 0.12 + i * 0.04; if (u > t && u < 0.8) blossom(...arc(i * 0.22 + 0.05), 7 * so(t, t + 0.08) * (1 - s(0.6, 0.8)), i); } strikeAt(IN, 0, -8, 13, X.pink); petals(IN, 16, 66); },
  },
  // Mount Hua Descent: he drops sword first; the floor answers with a ring of blossoms.
  descent: {
    back: () => { const g = so(IN, IN + 0.18); F(out(0.6, 0.86), () => { for (let i = 0; i < 9; i++) { const an = PI + i * PI / 8; blossom(cos(an) * 66 * g, 22 + sin(an) * 34 * g, 9, i + u * 4); } }); ring(IN, 0, 24, 84, X.pink, 8, 0.26); },
    front: () => { const f = si(0.04, IN), x = -46 + 30 * f, y = -84 + 74 * f; F(out(0.46, 0.66), () => { if (u < IN) for (let i = 0; i < 4; i++) L(x - 12 + i * 8, y - 56 - 8 * (i % 2), x - 4 + i * 8, y - 28, i % 2 ? X.pink : WHITE); jian(x + 16, y + 20, 1.2, 36); man(x, y, 0.95, "dive", X.black, X.pink, false, hair(X.black, 5, 11)); }); strikeAt(IN, 0, 2, 13, X.pink); petals(IN, 18, 74, 8, 40); roll(IN, 0, 8, 72, X.wine, X.pink); },
  },
};

const chung = firstStar("mount_hua", { by: "Chung Myung" }, {
  seeds: 9230,
  tell: () => { // the sword is held level and one blossom opens at its tip
    const k = up(0, 0.14, 0.9, 1); F(k, () => { jian(-44, -28, -0.06 + 0.02 * sin(u * 8), 46); blossom(-30, -31, 13 * so(0.34, 0.66), u * 2); glintAt(-37, -28, 14 * up(0.2, 0.3, 0.36, 0.5)); if (u > 0.62) ring(0.62, -30, -31, 36, X.pink, 4); });
  },
  ult: {
    is: "Hai Mươi Bốn Đường Mai Hoa: cây mai mọc sau lưng boss, năm nhát kiếm liên hoàn, mỗi nhát nở một đóa rồi cả rừng cánh bay", d: 0.95,
    back: () => { hush(up(0, 0.08, 0.6, 0.88), 96); const g = so(0, HIT + 0.14); F(out(0.74, 0.96), () => { branch([[50, 27], [40, -8], [50, -32], [30, -54], [34, -74], [12, -84]], 14, g, 9); branch([[40, -8], [66, -22], [72, -44], [92, -52]], 8, g, 8); branch([[30, -54], [2, -58], [-20, -74], [-46, -70]], 8, g, 9); branch([[50, -32], [24, -30], [-2, -44]], 6, g, 8); branch([[46, 6], [72, 2], [88, -12]], 6, g, 7); }); },
    front: () => {
      [[-48, -44, 36, 14], [46, -38, -34, 16], [-52, 2, 46, -22], [30, 22, -20, -54], [-6, -62, 10, 24]].forEach(([x0, y0, x1, y1], i) => { const t = HIT - 0.04 + i * 0.07, g = so(t, t + 0.05), q = s(t + 0.08, t + 0.24); if (g > 0 && q < 1) swath((k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - 10 * sin(k * PI)], 9 * (1 - q), q, g, X.pink, WHITE, X.wine, 12); contact(t + 0.04, (x0 + x1) / 2 * 0.3, -10, 9); const b = so(t + 0.06, t + 0.14); if (b > 0 && u < 0.82) blossom(x1 * 0.72, y1 * 0.7 - 8, 12 * b * (1 - s(0.66, 0.82)), i + u * 3); });
      contact(0.52, 0, -10, 18); ring(0.52, 0, -10, 74, X.pink, 7); petals(0.54, 30, 96, -12, 50);
    },
  },
  fin: {
    is: "Hoa mai rụng: cơn lốc cánh hoa xoắn quanh boss rồi một nhát kiếm ngang chém đứt cả vòng", d: 0.8,
    back: () => { const g = so(0, 0.24); F(out(0.56, 0.82), () => { for (const [ph, c] of [[0, X.pink], [PI, X.wine]]) swath((k) => { const an = ph + k * 7 - u * 16; return [cos(an) * (64 - 30 * k), 24 - 72 * k + sin(an) * 9]; }, 11, 0, g, c, WHITE, X.wine, 24); for (let i = 0; i < 9; i++) { const an = u * 10 + i * 0.7, k = i / 9; blossom(cos(an) * (62 - 28 * k), 22 - 68 * k + sin(an) * 9, 7 * g, an); } }); },
    front: () => { const f = so(0.2, 0.32), q = s(0.4, 0.66); if (f > 0 && q < 1) { swath((k) => [-72 + 144 * k, -2 - 20 * k], 14 * (1 - q), q, f, X.pink, WHITE, X.wine, 14); } F(out(0.36, 0.52), () => jian(-72 + 144 * f, -2 - 20 * f, -0.14, 46)); strikeAt(0.29, 0, -12, 16, X.pink); petals(0.3, 24, 86, -12, 44); },
  },
});
function glintAt(x, y, r) { if (r > 1) { L(x - r, y, x + r, y, WHITE); L(x, y - r, x, y + r, WHITE); D(x, y, r * 0.24, WHITE); } }
export const mountHuaStar1 = chung.star1; export const mountHuaFinish = chung.finish;

// ---- Seiya: cosmo in blue and gold, wings of light
const wingAt = (x, y, d, r, open) => { for (let i = 5; i >= 0; i--) { const an = -0.3 - i * 0.24 * open; W(x, y, 1, 0, () => { const l = r * (1 - i * 0.1) * open; spike(0, 0, d * cos(an + 0.5 * (i < 2 ? 0 : 1)) * l, sin(an) * l + i * 3, 6, i % 2 ? X.bone : WHITE, X.blue); }, 1); } };
const spark = (x, y, r, rot, c) => { if (r < 2) return; for (let i = 0; i < 4; i++) { const an = rot + i * PI / 2; spike(x, y, x + cos(an) * r, y + sin(an) * r, r * 0.22, c, X.blue); } D(x, y, r * 0.26, WHITE); };
const cosmo = {
  // Rolling Crush: seized from behind and drilled up into the sky, spiralling.
  rolling: {
    back: () => { const g = up(IN - 0.06, IN, 0.66, 0.9); F(g, () => { for (const [ph, c, w] of [[0, X.blue, 13], [PI, C[3], 7]]) swath((k) => { const an = ph + k * 11 - u * 22; return [cos(an) * (44 - 20 * k), 24 - 108 * k * so(0.06, IN + 0.14) + sin(an) * 8]; }, w, 0, 1, c, WHITE, X.black, 30); }); ring(IN, 0, 24, 70, X.ice, 6, 0.26); },
    front: () => { const f = si(0.02, IN), j = so(IN, 0.56), x = -78 + 66 * f + 12 * j, y = 8 - 14 * f - 56 * j; F(out(0.58, 0.76), () => man(x, y, 0.95, j > 0.05 ? "raise" : "dash", C[2], X.blue, false, hair(X.brown, 6, 13))); strikeAt(IN, 0, -10, 14, X.ice); thrown(IN, 14, -PI / 2, 2.4, 92, (px, py, i, k) => spark(px, py, 7 * (1 - k) + 1.6, k * 6, i % 2 ? X.gold : C[3]), { y: -6, fall: 24 }); },
  },
  // Rising: an uppercut that opens the wings.
  rising: {
    back: () => { const g = so(IN - 0.04, IN + 0.14); F(out(0.62, 0.86), () => { for (const d of [-1, 1]) wingAt(d * 8, -18, d, 72, g); }); },
    front: () => { const f = so(0.1, IN + 0.06), q = s(0.42, 0.68); if (f > 0 && q < 1) { swath((k) => [-26 + 22 * sin(k * PI * 0.6), 28 - 100 * k], 19 * (1 - q), q, f, X.blue, WHITE, X.black, 16); swath((k) => [-26 + 22 * sin(k * PI * 0.6), 28 - 100 * k], 8 * (1 - q), q, f, C[3], WHITE, X.blue, 12); } F(out(0.56, 0.76), () => W(-6, 2 - 60 * so(0.14, 0.44), 1, -PI / 2, () => knuckle(0, 0, 12))); strikeAt(IN, 0, -14, 14, X.ice); thrown(IN, 12, -PI / 2, 1.8, 96, (px, py, i, k) => spark(px, py, 7 * (1 - k) + 1.6, k * 5 + i, i % 2 ? X.gold : X.ice), { y: -14, fall: 30 }); roll(0.1, 0, 6, 56, X.blue, X.ice); },
  },
  // Cosmo Burst Kick: a flying kick at the head of a comet.
  burst: {
    back: () => { ring(IN, 4, -10, 66, X.blue, 8); ring(IN + 0.08, 4, -10, 48, X.gold, 5); },
    front: () => { const f = si(0.04, IN), j = so(IN, 0.6), x = -100 + 80 * f - 30 * j, y = -44 + 34 * f - 20 * j; F(out(0.5, 0.72), () => { if (u < IN + 0.08) for (const [dy, w, c] of [[-10, 8, X.blue], [0, 17, C[2]], [10, 8, X.gold]]) swath((k) => [x - 76 * (1 - k) + 8, y - 30 * (1 - k) + dy], w, 0, 1, c, WHITE, X.blue, 8); man(x, y, 1, "kick", C[2], X.blue, false, hair(X.brown, 6, 13)); }); strikeAt(IN, 4, -10, 16, X.gold); thrown(IN, 16, 0, 3, 84, (px, py, i, k) => spark(px, py, 8 * (1 - k) + 1.6, k * 6 + i, i % 2 ? X.gold : X.ice), { y: -10, fall: 46 }); },
  },
};

// ---- Kim Dokja: the unbreakable blade, a crown of stories, the wind of a borrowed skill
const faithBlade = (x, y, an, len) => W(x, y, 1, an, () => { P([[12, 0], [-4, -7], [-len, -6], [-len, 6], [-4, 7]], X.black); P([[9, 0], [-4, -4.6], [-len, -4], [-len, 4], [-4, 4.6]], X.ice); L(-len + 2, 0, 4, 0, WHITE); B(-len, -12, -len, 12, 5, X.gold); B(-len, 0, -len - 16, 0, 5, X.black); D(-len, 0, 3, X.blue); });
const word = (x, y, i, k = 1) => W(x, y, k, 0, () => { R(-8, -5, 16, 10, X.black); R(-6, -3, 12, 2, i % 3 === 0 ? X.gold : X.ice); R(-6, 1, 5 + (i % 3) * 2, 2, WHITE); });
const crown = (x, y, k, rot = 0) => W(x, y, k, rot, () => { P([[-25, 10], [-29, -16], [-14, -4], [0, -23], [14, -4], [29, -16], [25, 10]], X.black); P([[-22, 7], [-25, -10], [-13, 0], [0, -18], [13, 0], [25, -10], [22, 7]], X.gold); R(-23, 4, 46, 6, X.straw); for (const [dx, c] of [[-13, X.red], [0, X.blue], [13, X.red]]) D(dx, 3, 3.4, c); });
const story = {
  // Unbreakable Faith: the white blade, one clean diagonal.
  faith: {
    back: () => { const g = so(IN, IN + 0.1); F(out(0.52, 0.8), () => { P([[-76, 40], [-52, 46], [80 * g, -74 * g + 8], [62 * g, -80 * g + 8]], X.blue); L(-64, 43, 72 * g, -77 * g + 8, WHITE); }); },
    front: () => { const f = si(0.08, IN), an = -2.6 + 2.5 * f + 0.3 * so(IN, 0.5), px = -26, py = -4; const arc = (k) => { const a = -2.6 + 2.6 * k; return [px + cos(a) * 46, py + sin(a) * 52]; }, q = s(0.34, 0.6); if (f > 0 && q < 1) swath(arc, 15 * (1 - q), q, f, X.ice, WHITE, X.blue, 16); F(out(0.5, 0.7), () => faithBlade(px + cos(an) * 46, py + sin(an) * 46, an, 42)); strikeAt(IN, 2, -10, 14, X.ice); thrown(IN, 12, -0.6, 2.4, 80, (x, y, i, k) => word(x, y, i, 1 - 0.5 * k), { y: -10, fall: 60 }); },
  },
  // King of a Kingless World: a crown of stories drops over the target.
  king: {
    back: () => { const g = so(0, IN); F(out(0.66, 0.9), () => { for (let i = 0; i < 7; i++) { const x = -54 + i * 18; P([[x - 6, -92], [x + 6, -92], [x + 3 + x * 0.1, -92 + 118 * g], [x - 3 + x * 0.1, -92 + 118 * g]], i % 2 ? X.gold : X.blue, 0.75); } }); },
    front: () => { const f = si(0.06, IN), y = -86 + 46 * f, b = up(IN, IN + 0.06, 0.4, 0.5); F(out(0.66, 0.88), () => crown(0, y - 6 * b, 1.25, 0.05 * sin(u * 20))); strikeAt(IN, 0, -26, 13, X.gold); ring(IN, 0, -40, 60, X.gold, 5, 0.4); thrown(IN, 14, -PI / 2, TAU, 74, (x, Y, i, k) => word(x, Y, i, 1 - 0.5 * k), { y: -52, fall: 40 }); roll(IN, 0, 6, 60, X.blue, X.gold); },
  },
  // Way of the Wind: he runs in on a whirl and the gusts cross behind him.
  wind: {
    back: () => { for (let i = 0; i < 4; i++) { const g = s(IN - 0.06 + i * 0.05, 0.64 + i * 0.05); if (g > 0 && g < 1) swath((k) => { const an = k * TAU * 0.85 + i * 1.6 + g * 5; return [cos(an) * (30 + 26 * g), 20 - i * 17 + sin(an) * 9]; }, 8 * (1 - g), 0, 1, X.leaf, WHITE, X.green, 14); } },
    front: () => { const f = si(0.04, IN), x = -102 + 82 * f + 70 * so(IN, 0.6); F(out(0.46, 0.66), () => { for (const [dy, w] of [[-16, 6], [0, 11], [14, 6]]) swath((k) => [x - 70 * (1 - k) - 8, -2 + dy + 6 * sin(k * 8 + u * 30)], w, 0, 1, X.leaf, WHITE, X.green, 10); man(x, -2, 0.95, "dash", X.black, X.leaf, false, hair(X.black, 5, 11)); faithBlade(x + 30, -12, 0, 22); }); strikeAt(IN, 0, -10, 13, X.leaf); thrown(IN, 14, 0, 2, 92, (px, py, i, k) => swath((q) => [px + 16 * q, py - 5 * sin(q * PI)], 4 * (1 - k), 0, 1, WHITE, WHITE, X.leaf, 5), { y: -10, fall: 20 }); },
  },
};

export function dressB(all) {
  dress(all.shield_hero.strike, guard, "prison", 9251);
  dress(all.time_leaper.strike, witch, "rewind", 9252);
  dress(all.tower_bam.strike, tower, "march", 9253);
  dress(all.mount_hua.strike, plum, "descent", 9254);
  dress(all.pegasus_knight.strike, cosmo, "rolling", 9255);
  dress(all.reader_omniscient.strike, story, "wind", 9256);
}
