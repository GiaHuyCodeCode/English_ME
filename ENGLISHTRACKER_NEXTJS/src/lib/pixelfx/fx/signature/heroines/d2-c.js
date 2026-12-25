// Ordinary heroes, batch 2 (C): the five ninja — Hashirama and Sai their first-star ultimate, the others the blow that closes a combo.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, W, F, puff, star, glint, petal, move, dances, sin, cos, PI, TAU, abs, min, max, clamp, WHITE } from "../heroes/_kit.js";
import { contact, hush, thrown, roll, scar, swath } from "../heroes/_blow.js";

const ringOut = (t0, x, y, r, c = WHITE, w = 3) => { const q = s(t0, t0 + 0.3); if (q > 0 && q < 1) O(x, y, 8 + r * q, w * (1 - q) + 0.6, c, 1 - q); };

// ---- sprout_guardian: wood that grows a dragon's head, and a thousand hands
const trunk = (path, w, g) => { if (g <= 0) return; swath(path, w, 0, g, X.brown, C[3], C[0], 20); };
const leaf = (x, y, an, r) => petal(x, y, an, r, r * 0.45, X.leaf, X.straw);
const dragonHead = (x, y, k, an, jaw) => W(x, y, k, an, () => { P([[-18, -12], [6, -15], [30, -6 - jaw * 7], [10, -2], [-16, 0]], X.brown); P([[-16, 2], [8, 4], [28, 8 + jaw * 7], [6, 13], [-18, 12]], X.brown); for (const d of [-1, 1]) B(-10, -11, -26, -20 + d * 6, 4, X.straw); D(0, -8, 3.4, X.black); D(0, -8, 2, X.gold); for (let i = 0; i < 4; i++) { P([[8 + i * 5, -3 - jaw * i], [11 + i * 5, -3 - jaw * i], [9 + i * 5, 3 - jaw * i]], X.bone); P([[8 + i * 5, 5 + jaw * i], [11 + i * 5, 5 + jaw * i], [9 + i * 5, -1 + jaw * i]], X.bone); } L(-14, -10, 6, -13, X.straw); });
const woodHand = (x, y, an, k) => W(x, y, k, an, () => { B(-26, 0, 0, 0, 9, C[0]); B(-26, 0, 0, 0, 6, X.brown); D(2, 0, 7, X.brown); for (let i = 0; i < 4; i++) { const f = (i - 1.5) * 0.3; B(2, 0, ...at(2, 0, f, 17), 4, X.brown); L(2, 0, ...at(2, 0, f, 16), X.straw); } });
export const sproutGuardianFinale = move("sprout_guardian finish", {
  is: "Rồng gỗ trườn từ lòng đất vòng sau boss rồi há miệng bổ xuống", d: 0.85,
  back: () => { const g = so(0.02, 0.32), q = s(0.7, 0.94); F(1 - q, () => { trunk((k) => [-78 + 130 * k + 26 * sin(k * 7), 30 - 96 * sin(k * PI * 0.72)], 16, g); for (let i = 0; i < 9; i++) if (g > i / 9) leaf(-78 + 130 * i / 9 + 26 * sin(i * 0.8), 26 - 96 * sin(i * PI * 0.08), -2.4 + i, 13); }); },
  front: () => { const f = si(0.2, 0.4); F(1 - s(0.66, 0.88), () => dragonHead(44 - 44 * f, -62 + 46 * f, 1.5 * so(0.08, 0.26), 2.3, 1 - so(0.38, 0.46))); contact(0.4, 0, -12, 19); ringOut(0.41, 0, -10, 64, X.leaf, 5); thrown(0.41, 22, -PI / 2, TAU, 86, (x, y, i, q) => i % 3 ? leaf(x, y, i + q * 8, 9) : B(x, y, x + 7 * cos(i), y + 7 * sin(i), 3.4, X.brown), { y: -10 }); roll(0.42, 0, 7, 70, C[1], C[2]); scar(0.42, -44, 44, 4); },
}, 8501);
export const sproutGuardianStar1 = move("sprout_guardian star 1", {
  is: "Tiên pháp: tượng Phật gỗ ngàn tay dựng sau boss, hàng loạt bàn tay gỗ đấm dồn rồi nện đòn lớn", d: 1.2,
  tell: () => { const g = so(0, 0.6); F(up(0, 0.12, 0.86, 1), () => { for (let i = -3; i <= 3; i++) if (i) { trunk((k) => [i * 26 - i * 6 * k, 30 - (78 - 9 * abs(i)) * k], 9, g); leaf(i * 20, 28 - (80 - 9 * abs(i)) * g, -PI / 2 + i * 0.3, 14 * g); } O(0, -50, 26 * g, 3, X.gold); O(0, -50, 18 * g, 1.6, X.straw); E(0, 26, 92 * g, 8 * g, X.brown, 0.7); }); },
  back: () => { hush(up(0, 0.06, 0.7, 0.94), 98); F(1 - s(0.74, 0.96), () => { const g = so(0.04, 0.34); for (let i = 0; i < 16; i++) { const an = PI * 0.92 + i * PI * 1.16 / 15, r = (68 + 24 * (i % 2)) * g; B(0, -26, ...at(0, -26, an, r - 14), 7, X.brown); woodHand(...at(0, -26, an, r), an, 0.9 * g); } D(0, -44, 24 * g, X.brown); D(0, -68, 13 * g, X.brown); O(0, -68, 19 * g, 3, X.gold); for (const d of [-1, 1]) L(d * 3, -69, d * 8, -69, X.gold, g); L(-5, -62, 5, -62, C[0], g); }); },
  front: () => { for (let i = 0; i < 6; i++) { const t = 0.14 + i * 0.045, f = si(t, t + 0.14), d = i % 2 ? 1 : -1, y = -52 + 12 * i; if (f > 0 && f < 1) woodHand(d * (96 - 80 * f), y * (1 - f) - 8 * f, d > 0 ? PI : 0, 1.15); ringOut(t + 0.14, d * 14, -8 + (i - 3) * 4, 20, X.straw); } const f = si(0.34, 0.45); F(1 - s(0.66, 0.84), () => { if (f > 0) woodHand(0, -100 + 82 * f, PI / 2, 3); }); contact(0.45, 0, -10, 24); ringOut(0.46, 0, 0, 90, X.leaf, 6); thrown(0.46, 34, -PI / 2, 4.6, 118, (x, y, i, q) => i % 2 ? leaf(x, y, i + q * 9, 11) : B(x, y, x + 9 * cos(i), y + 9 * sin(i), 4.4, X.brown), { y: -4, fall: 90 }); roll(0.48, 0, 10, 104, C[1], C[2]); scar(0.47, -68, 68, 5); },
}, 8502);

// ---- ink_painter: a scroll unrolled, beasts painted alive out of it
const ink = (path, w, from, to) => swath(path, w, from, to, X.black, X.iron, X.bone, 22);
const scroll = (x, y, w, open) => { const hw = w * open; P([[x - hw, y - 17], [x + hw, y - 17], [x + hw, y + 17], [x - hw, y + 17]], X.bone); for (const d of [-1, 1]) { B(x + d * hw, y - 23, x + d * hw, y + 23, 8, X.brown); D(x + d * hw, y - 24, 4, X.gold); D(x + d * hw, y + 24, 4, X.gold); } for (let i = 0; i < 6; i++) if (hw > 16) B(x - hw + 9 + i * (hw - 9) / 3, y - 8 + 5 * sin(i), x - hw + 9 + i * (hw - 9) / 3, y + 9, 3.4, X.black); };
const blot = (t0, x, y, n, speed) => thrown(t0, n, -PI / 2, TAU, speed, (px, py, i) => { D(px, py, 3 + (i % 3) * 1.6, X.black); D(px - 1, py - 1, 1.2, X.iron); }, { x, y, fall: 80 });
export const inkPainterStar1 = move("ink_painter star 1", {
  is: "Cuộn giấy khổng lồ mở ra sau lưng boss, rồng mực uốn mình bay ra quấn một vòng rồi bổ xuống nổ tung mực", d: 1.2,
  tell: () => { const g = so(0, 0.55); F(up(0, 0.12, 0.86, 1), () => { scroll(0, -56, 92, g); W(-60 + 120 * s(0.2, 0.9), -58 + 9 * sin(u * 30), 1.3, -0.8, () => { B(0, 0, 26, -20, 6, X.brown); P([[4, -3], [-10, 8], [1, 5]], X.black); }); for (let i = 0; i < 12; i++) { const q = (u * 1.6 + h(i)) % 1; D((i - 5.5) * 17, -40 + 62 * q, 3.4 * (1 - q) * g, X.black); } }); },
  back: () => { hush(up(0, 0.06, 0.7, 0.94), 98); F(1 - s(0.74, 0.96), () => { scroll(0, -62, 104, so(0.02, 0.24)); const g = so(0.1, 0.4); ink((k) => [-86 + 190 * k - 50 * sin(k * PI), -62 + 30 * sin(k * 10) + 34 * k], 22, max(0, g - 0.7), g); }); const q = so(0.45, 0.56); if (q > 0) F(1 - s(0.72, 0.96), () => { for (let i = 0; i < 13; i++) P([at(0, -6, i * TAU / 13 - 0.13, 20), at(0, -6, i * TAU / 13, (50 + 48 * h(i)) * q), at(0, -6, i * TAU / 13 + 0.13, 20)], X.black); for (let i = 0; i < 9; i++) D(...at(0, -6, i * TAU / 9 + 0.3, 90 * q), 6 * h(i + 4) + 3, X.black); }); },
  front: () => { const g = so(0.24, 0.45), q = s(0.56, 0.78), path = (k) => { const an = -2.6 + k * 4.7; return [cos(an) * (80 - 76 * k), -20 + sin(an) * (48 - 30 * k)]; }; if (g > 0 && q < 1) { ink(path, 18 * (1 - q), max(q, g - 0.62), g); const [x, y] = path(g); F(1 - q, () => W(x, y, 1.5, Math.atan2(y - path(g - 0.04)[1], x - path(g - 0.04)[0]), () => { P([[-10, -9], [18, -3], [4, 0], [16, 8], [-10, 9]], X.black); for (const d of [-1, 1]) B(-6, d * 7, -20, d * 15, 3.4, X.black); D(2, -4, 2.6, WHITE); D(2.6, -4, 1.2, X.red); })); } contact(0.46, 0, -8, 24); ringOut(0.47, 0, -6, 88, X.bone, 6); blot(0.47, 0, -6, 34, 112); roll(0.49, 0, 10, 100, X.iron, X.steel); scar(0.47, -66, 66, 5); W(36, 4, 1, -0.1, () => { if (u > 0.55 && u < 0.88) { P([[-10, -10], [10, -10], [10, 10], [-10, 10]], X.red); L(-6, -4, 6, -4, X.bone); L(0, -7, 0, 7, X.bone); L(-6, 4, 6, 4, X.bone); } }); },
}, 8503);

// ---- spiral_ninja: the marked kunai, and a spiral that lands between two blinks
const kunai = (x, y, an, k = 1) => W(x, y, k, an, () => { P([[20, 0], [2, -8], [-4, 0], [2, 8]], X.iron); L(2, -5, 17, 0, WHITE); B(-4, 0, -16, 0, 4.4, X.gold); O(-20, 0, 4.4, 2.4, X.iron); B(2, -8, -2, -13, 3, X.iron); B(2, 8, -2, 13, 3, X.iron); });
const orbS = (x, y, r, turn) => { if (r < 1.5) return; D(x, y, r + 2, C[1]); D(x, y, r, C[2]); for (let i = 0; i < 4; i++) swath((k) => at(x, y, turn + i * PI / 2 + k * 2.6, r * (0.12 + 0.86 * k)), r * 0.2, 0, 1, C[3], WHITE, C[2], 8); D(x, y, r * 0.24, WHITE); };
export const spiralNinjaFinale = move("spiral_ninja finish", {
  is: "Kunai đánh dấu cắm quanh boss, ninja chớp qua từng cái rồi ấn quả cầu xoáy khổng lồ", d: 0.85,
  back: () => { const g = so(0, 0.16); F(1 - s(0.66, 0.9), () => { E(0, 25, 62 * g, 9 * g, C[1], 0.7); for (let i = 0; i < 5; i++) { const an = PI + i * PI / 4; kunai(cos(an) * 66, -4 + sin(an) * 62, an + PI, 1.1 * g); } }); for (let i = 0; i < 5; i++) { const t = 0.16 + i * 0.04, q = s(t, t + 0.24), a0 = PI + i * PI / 4, a1 = PI + ((i + 2) % 5) * PI / 4; if (q > 0 && q < 1) B(cos(a0) * 66, -4 + sin(a0) * 62, cos(a1) * 66, -4 + sin(a1) * 62, 7 * (1 - q) + 0.6, X.gold); } },
  front: () => { const f = so(0.22, 0.42); F(1 - s(0.66, 0.86), () => orbS(-44 * (1 - f), -10, 8 + 26 * f + 8 * so(0.42, 0.5), u * 26)); contact(0.42, 0, -10, 20); ringOut(0.43, 0, -10, 74, C[3], 6); thrown(0.43, 22, 0, TAU, 96, (x, y, i) => B(x, y, x - 8 * cos(i), y - 8 * sin(i), 3, i % 2 ? C[3] : X.gold), { y: -10, fall: 30 }); roll(0.44, 0, 8, 76, C[1], C[2]); },
}, 8504);

// ---- insect_shifter: a swarm that moves as one animal
const bug = (x, y, k, flap) => { E(x, y, 3.6 * k, 2.6 * k, X.black); D(x + 3 * k, y, 1.6 * k, X.black); for (const d of [-1, 1]) E(x - k, y + d * 3 * k * abs(sin(flap)), 2.6 * k, 1.5 * k, X.steel, 0.8); D(x + 3.6 * k, y - k, 0.8 * k, X.red); };
export const insectShifterFinale = move("insect_shifter finish", {
  is: "Đàn bọ tụ thành con bọ hung khổng lồ sau boss, hai gọng kìm kẹp lại rồi đàn bung ra", d: 0.85,
  back: () => { const g = so(0, 0.3); F(1 - s(0.66, 0.9), () => { E(0, -30, 44 * g, 34 * g, X.black); E(0, -28, 36 * g, 27 * g, C[1]); L(0, -56, 0, -2, X.black, g); for (const d of [-1, 1]) { for (let i = 0; i < 3; i++) { B(d * 36 * g, -40 + 18 * i, d * 62 * g, -52 + 26 * i, 5, X.black); B(d * 62 * g, -52 + 26 * i, d * 70 * g, -36 + 26 * i, 3.4, X.black); } D(d * 13 * g, -62 * g, 5 * g, X.red); } }); for (let i = 0; i < 30; i++) { const an = i * 2.4 + u * 7, r = 50 + 26 * h(i); if (u < 0.66) bug(cos(an) * r * g, -24 + sin(an) * r * 0.7 * g, 1.2, u * 70 + i); } },
  front: () => { const f = si(0.22, 0.4); for (const d of [-1, 1]) F(1 - s(0.6, 0.8), () => swath((k) => [d * (62 - 48 * f + 24 * sin(k * PI * 0.8) - 22 * k * k), -60 + 62 * k], 12, 0, so(0.06, 0.22), X.black, C[3], C[1], 14)); contact(0.4, 0, -10, 19); ringOut(0.41, 0, -10, 66, C[3], 5); thrown(0.41, 40, 0, TAU, 96, (x, y, i) => bug(x, y, 1.6, u * 80 + i), { y: -10, fall: 10, life: 0.55 }); roll(0.42, 0, 7, 70, C[1], C[2]); },
}, 8505);

// ---- beast_tamer: two wolves drilling in from both sides
const wolf = (x, y, k, dir) => W(x, y, k, 0, () => { P([[-15, -5], [-8, -20], [-3, -9], [5, -11], [22, -1], [21, 5], [7, 4], [17, 11], [0, 15], [-14, 9]], X.bone); P([[-13, -7], [-8, -18], [-5, -8]], X.brown); P([[5, 4], [17, 11], [3, 10]], X.wine); for (let i = 0; i < 3; i++) P([[7 + i * 4, 4], [9 + i * 4, 8], [11 + i * 4, 4]], WHITE); D(5, -3, 2.6, X.red); D(21, 1, 2.4, X.black); for (let i = 0; i < 3; i++) B(-13, -3 + i * 6, -30 - 4 * i, -6 + i * 8, 5, X.bone); }, 1, dir < 0);
const drill = (x, y, dir, g) => { for (let j = 0; j < 3; j++) swath((k) => [x - dir * (10 + 58 * k), y + sin(k * 9 - u * 40 + j * TAU / 3) * (6 + 16 * k)], 7, 0, g, j ? C[2] : C[3], WHITE, C[1], 14); };
export const beastTamerFinale = move("beast_tamer finish", {
  is: "Song Nha: hai con sói xoáy như mũi khoan từ hai phía đâm vào nhau giữa boss", d: 0.85,
  back: () => { const q = s(0.4, 0.74); if (q > 0 && q < 1) F(1 - q, () => { for (let i = 0; i < 12; i++) P([at(0, -8, i * TAU / 12 - 0.1, 18), at(0, -8, i * TAU / 12, 40 + 56 * so(0.4, 0.62)), at(0, -8, i * TAU / 12 + 0.1, 18)], i % 2 ? C[3] : C[2]); }); F(1 - s(0.6, 0.84), () => { const f = si(0.1, 0.4); for (const d of [-1, 1]) drill(d * -(100 - 82 * f), -8 + d * 14 * (1 - f), d, so(0.04, 0.2)); }); roll(0.4, 0, 8, 80, C[1], C[2]); },
  front: () => { const f = si(0.1, 0.4); F(1 - s(0.52, 0.72), () => { for (const d of [-1, 1]) wolf(d * -(98 - 76 * f), -8 + d * 14 * (1 - f) + 4 * sin(u * 34 + d), 1.6, d); }); contact(0.4, 0, -8, 21); const g = so(0.4, 0.46); F(1 - s(0.58, 0.8), () => { L(-58 * g, -40 * g - 8, 58 * g, 30 * g - 8, WHITE); for (const o of [-10, 0, 10]) B(-44 * g, o - 36 * g, 44 * g, o + 22 * g, 4, o ? C[3] : WHITE); }); ringOut(0.42, 0, -8, 70, X.bone, 5); thrown(0.42, 24, 0, TAU, 90, (x, y, i) => B(x, y, x + 6, y - 5, 3, i % 2 ? X.bone : C[3]), { y: -8, fall: 40 }); scar(0.42, -52, 52, 4); },
}, 8506);
/** Kiba's opener: two spinning fangs crossing through the target, one high, one low. */
const fangs = {
  over: {
    back: () => { for (const d of [-1, 1]) { const g = so(0.04, 0.28), q = s(0.34, 0.62); if (q < 1) swath((k) => [-92 + 150 * k, -8 + d * 30 * cos(k * PI * 1.1)], 13 * (1 - q), q, g, d < 0 ? C[2] : X.brown, WHITE, C[1], 18); } roll(0.3, 0, 6, 62, C[1], C[2]); },
    front: () => { const f = si(0.04, 0.3); for (const d of [-1, 1]) F(1 - s(0.42, 0.6), () => W(-84 + 92 * f, -8 + d * 30 * cos(f * PI * 1.1), 1.3, d * u * 30, () => { for (let i = 0; i < 3; i++) swath((k) => at(0, 0, i * TAU / 3 + k * 2.2, 5 + 13 * k), 6, 0, 1, X.bone, WHITE, C[1], 8); D(0, 0, 4.4, X.red); })); contact(0.29, 0, -8, 14); const g = so(0.29, 0.36); F(1 - s(0.48, 0.7), () => { for (const o of [-9, 3, 15]) { B(-26 * g, o - 24 * g, 26 * g, o + 12 * g, 3.4, C[3]); B(-26 * g, o + 8 * g, 26 * g, o - 28 * g, 3.4, WHITE); } }); ringOut(0.3, 0, -8, 40, X.bone, 4); thrown(0.3, 14, 0, TAU, 66, (x, y, i) => P([[x - 3, y], [x, y - 5], [x + 3, y], [x, y + 2]], i % 2 ? X.bone : C[3]), { y: -8, fall: 40 }); },
  },
};
export const beastTamerFangs = dances("beast_tamer", "Inuzuka Kiba", fangs, "over", 8511);
