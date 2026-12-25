// Izuku, Eren, Asta and Kirito: a new first ultimate, a new finisher and two techniques each.
import { u, C, h, X, s, so, si, up, B, L, D, E, O, S as P, G, W, F, Z, cut, flame, puff, move, sin, cos, PI, abs, max, min, TAU, WHITE, clamp } from "./_kit.js";
import { HIT, contact, hush, thrown, roll, scar, swath, curve } from "./_blow.js";
import { IN, out, ring, spikes, strikeAt, orb, spike, dress } from "./nhom1b-kit.js";

// ---- Izuku: force made visible as wind, green lightning along the edges
const sparks = (x0, y0, x1, y1, n = 2, seed = 1) => { for (let i = 0; i < n; i++) Z(x0, y0 + i * 6 - 3, x1, y1 - i * 6 + 3, 12, seed + i + ((u * 22) | 0), 1, C[2]); };
/** A fist of wind: knuckles towards +x. */
const windFist = (k) => { for (const [g, c] of [[5, C[1]], [0, C[2]], [-6, C[3]]]) { P([[-20 - g, -17 - g], [10 + g, -18 - g], [20 + g, -8], [20 + g, 10], [10 + g, 18 + g], [-20 - g, 15 + g]], c, k); } for (let i = 0; i < 3; i++) L(2, -9 + i * 9, 18, -9 + i * 9, C[0]); B(-12, 8, 6, 11, 6, C[1], k); };
const gust = (t0, x, y, dir, len = 80) => { const g = so(t0, t0 + 0.3); if (g > 0 && g < 1) for (let i = 0; i < 7; i++) { const Y = y - 33 + i * 11, X0 = x + dir * (10 + 90 * g + 9 * (i % 3)); F(1 - g, () => B(X0, Y, X0 + dir * len * (0.3 + 0.5 * h(i)) * (1 - g), Y, 2.4, i % 2 ? C[3] : WHITE)); } };

// ---- Eren
const bonePart = (x0, y0, x1, y1, w = 7) => { B(x0, y0, x1, y1, w + 3, C[0]); B(x0, y0, x1, y1, w, X.bone); D(x0, y0, w * 0.75, X.bone); D(x1, y1, w * 0.75, X.bone); };
/** A leg of one of the wall giants, seen from behind the target: the foot at (x, y). */
const leg = (x, y, k, c) => W(x, y, k, 0, () => { P([[-9, -96], [11, -96], [8, -48], [11, -40], [6, -8], [14, -4], [14, 2], [-9, 2], [-6, -40], [-11, -48]], c); L(-4, -90, -3, -50, C[2]); L(2, -40, 1, -10, C[2]); });
const crystal = (x, len, an, w = 7) => { if (len < 2) return; const tx = x + sin(an) * len, ty = 25 - cos(an) * len; spike(x, 26, tx, ty, w, X.ice, C[0], WHITE); spike(x + w * 0.5, 26, x + (tx - x) * 0.62, 26 + (ty - 26) * 0.62, w * 0.45, X.steel, X.steel); };

// ---- Asta: black slabs of iron with a red edge
const slabSword = (x, y, an, k = 1) => W(x, y, k, an, () => { P([[34, 0], [20, -13], [-30, -11], [-30, 11], [20, 13]], C[2]); P([[30, 0], [18, -9], [-28, -8], [-28, 8], [18, 9]], X.black); B(-24, 0, 14, 0, 1.6, X.iron); B(-32, -13, -32, 13, 5, X.iron); B(-34, 0, -52, 0, 6, X.wine); D(-55, 0, 4, X.iron); });
const demonWing = (d, g) => { if (g <= 0) return; const V = (px, py) => [d * px * g, py]; P([V(8, -10), V(34, -58), V(92, -66), V(74, -44), V(90, -30), V(62, -26), V(70, -6), V(44, -14), V(36, 6), V(14, 0)], C[1]); P([V(10, -12), V(35, -54), V(84, -62), V(68, -43), V(80, -31), V(57, -29), V(62, -11), V(41, -18), V(33, 0), V(15, -3)], X.black); for (const [ex, ey] of [[84, -62], [80, -31], [62, -11]]) L(...V(20, -24), ...V(ex, ey), C[2]); };
const blackArc = (cx, cy, r, a0, a1, w) => { if (a1 - a0 < 0.05) return; swath((k) => { const an = a0 + (a1 - a0) * k; return [cx + cos(an) * r, cy + sin(an) * r * 0.66]; }, w, 0, 1, X.black, C[2], C[1], 16); };

// ---- Kirito
const shardTri = (x, y, an, r, c) => P([[x + cos(an) * r, y + sin(an) * r], [x + cos(an + 2.3) * r, y + sin(an + 2.3) * r], [x + cos(an - 2.1) * r * 0.7, y + sin(an - 2.1) * r * 0.7]], c);
const polys = (t0, n, speed, x = 0, y = -4) => thrown(t0, n, -PI / 2, TAU, speed, (X0, Y, i, g) => shardTri(X0, Y, i + g * 9, 6 * (1 - g * 0.6), i % 3 ? (i % 2 ? X.ice : X.blue) : WHITE), { x, y, fall: 30 });
const slash = (an, len, t, w = 7, c = X.ice, x = 0, y = -4) => { const g = so(t, t + 0.07), q = s(t + 0.1, t + 0.26); if (g <= 0 || q >= 1) return; const p0 = (k) => [x + cos(an) * len * (k - 0.5), y + sin(an) * len * (k - 0.5)]; swath(p0, w, q, g, c, WHITE, c === X.ice ? X.blue : X.black, 6); };

const HITS = 16;
export const PICTURES = {
  heroAcademy: {
    // Shoot Style: a rising kick that drags the air round with it.
    stlouis: {
      back: () => { ring(IN, 6, -10, 70, C[2], 6); gust(IN, 0, -8, 1, 70); },
      front: () => {
        const g = so(0.04, IN), f = (k) => { const an = 2.5 + k * 3.1; return [-14 + cos(an) * 52, -6 + sin(an) * 40]; };
        F(out(0.42, 0.7), () => { swath(f, 17, s(0.3, 0.62), g, C[2], C[3], C[0], 16); const [x, y] = f(g); W(x, y, 1, 2.5 + g * 3.1 + PI / 2, () => { P([[-12, -8], [10, -9], [16, 0], [10, 9], [-12, 8]], C[0]); P([[-10, -6], [9, -7], [13, 0], [9, 7], [-10, 6]], X.red); B(9, -7, 9, 7, 3.4, WHITE); }); });
        if (u < 0.5) sparks(...f(max(0, g - 0.4)), ...f(g), 2, 3); strikeAt(IN, 4, -10, 12, C[2]);
      },
    },
    // Blackwhip: four tendrils take hold and pull.
    blackwhip: {
      back: () => { const g = so(0.14, IN); F(out(0.6, 0.86), () => { ring(IN, 0, -2, 56, C[2], 4); for (const d of [-1, 1]) swath((k) => [d * (34 - 34 * k) * 1.4, 24 - 62 * k + 10 * d * sin(k * PI)], 7, 0, g, X.black, C[2], C[1], 12); }); },
      front: () => {
        const g = so(0, IN), pull = s(0.4, 0.62);
        F(out(0.62, 0.86), () => { for (let i = 0; i < 3; i++) { const y = -22 + i * 16; swath((k) => [-92 + (104 - 30 * pull) * k, -30 + i * 12 + (y + 30 - i * 12) * k + sin(k * PI * 2 + i * 2 + u * 14) * 9 * (1 - pull)], 6.4, 0, g, X.black, C[2], C[1], 14); if (g >= 1) for (let j = 0; j < 9; j++) { const a0 = -1.6 + j * 0.36, a1 = a0 + 0.36, R = 17 - 3 * pull; B(cos(a0) * R, y + sin(a0) * 5, cos(a1) * R, y + sin(a1) * 5, 3.6, X.black); L(cos(a0) * R, y - 2 + sin(a0) * 5, cos(a1) * R, y - 2 + sin(a1) * 5, C[2]); } } });
        contact(IN, 0, -6, 11); spikes(0.46, 0, -6, 8, 30, C[2]);
      },
    },
  },
  titanHeir: {
    // Titan Shift: the bolt first, then the arm is built where it struck.
    shift: {
      back: () => { const k = up(0, 0.05, 0.4, 0.6); F(k, () => { B(-6, -96, -6, 25, 26 * k, X.gold); B(-6, -96, -6, 25, 12 * k, WHITE); }); ring(0.08, -6, 24, 74, X.gold, 5, 0.22); roll(0.12, 0, 9, 76, C[1], C[2]); },
      front: () => {
        Z(-30, -92, -8, 24, 20, 3 + ((u * 20) | 0), up(0, 0.04, 0.32, 0.5), X.gold);
        const g = so(0.06, IN), x = -72 + 68 * si(0.12, IN);
        F(out(0.52, 0.76), () => W(x, -2, 1, 0, () => { bonePart(-46, -12 * (2 - g), -20, -4 * g, 9); bonePart(-44, 14 * (2 - g), -20, 6 * g, 7); if (g > 0.5) { D(-6, 0, 15, C[0]); D(-6, 0, 13, X.wine); for (let i = 0; i < 4; i++) bonePart(-2, -11 + i * 7.4, 10, -11 + i * 7.4, 5); } }));
        strikeAt(IN, 4, -4, 14, X.gold); thrown(IN, 10, 0, 2.6, 60, (px, py, i, k) => D(px, py, 4 * (1 - k), i % 2 ? X.bone : C[2]));
      },
    },
    // War Hammer: crystal spears out of the floor.
    warhammer: {
      back: () => { const g = so(IN - 0.04, IN + 0.08); F(out(0.62, 0.88), () => { for (let i = 0; i < 6; i++) crystal(-52 + i * 21, (44 + 34 * h(i)) * g, (i - 2.5) * 0.16, 8); }); roll(IN, 0, 8, 70, C[1], C[2]); },
      front: () => {
        const run = so(0, IN); F(out(0.5, 0.7), () => { for (let i = 0; i < 5; i++) { const x = -76 + i * 16; if (run * 5 > i) crystal(x, 12 + 4 * i, 0.3, 4.6); } });
        const g = so(IN, IN + 0.07); F(out(0.58, 0.8), () => { crystal(-24, 40 * g, 0.5, 7); crystal(22, 36 * g, -0.55, 7); });
        strikeAt(IN, 0, 4, 12, X.ice); thrown(IN, 9, -PI / 2, 2.4, 66, (px, py, i, k) => shardTri(px, py, i + k * 8, 5 * (1 - k), i % 2 ? X.ice : WHITE), { y: 10 });
      },
    },
  },
  blackClover: {
    // Black Meteorite: the sword goes in point first and drags the night behind it.
    meteorite: {
      back: () => { force(IN, C[1], C[2]); },
      front: () => {
        const f = si(0, IN), x = -100 + 96 * f, y = -60 + 56 * f;
        F(out(0.48, 0.72), () => { swath((k) => [x - 84 + 84 * k, y - 46 + 46 * k + sin(k * 14 - u * 30) * 3], 22 * (1 - s(0.34, 0.6)), s(0.3, 0.6), 1, X.black, C[2], C[1], 12); slabSword(x - 16, y - 9, 0.52, 0.92); });
        strikeAt(IN, 4, -2, 14, C[2]); thrown(IN, 14, 0.3, 2, 80, (px, py, i, k) => shardTri(px, py, i + k * 9, 6 * (1 - k), i % 2 ? X.black : C[2])); scar(IN, -30, 46, 4);
      },
    },
    // Black Hurricane: a column of iron wind with the blade inside it.
    hurricane: {
      back: () => { const g = so(0, 0.2); F(out(0.6, 0.86), () => { for (let i = 0; i < 6; i++) { const y = 22 - i * 13 * g, r = 14 + i * 6.5, p0 = u * 17 + i; blackArc(0, y, r, p0 + PI, p0 + PI * 2, 7); } }); },
      front: () => {
        const g = so(0, 0.2); F(out(0.56, 0.8), () => { for (let i = 0; i < 6; i++) { const y = 22 - i * 13 * g, r = 14 + i * 6.5, p0 = u * 17 + i; if (i % 2 === 0) blackArc(0, y, r, p0 % TAU, (p0 % TAU) + 1.5, 4.6); } const an = u * 15; slabSword(cos(an) * 30, -14 + sin(an) * 9, an + PI / 2, 0.5); });
        strikeAt(IN, 0, -8, 11, C[2]); thrown(0.3, 10, -PI / 2, 2, 70, (px, py, i, k) => shardTri(px, py, i + k * 9, 5 * (1 - k), i % 2 ? X.black : C[2]), { fall: -10 });
      },
    },
  },
  azureBlade: {
    // Vorpal Strike: one thrust, a lance of red-blue light far longer than the sword.
    vorpal: {
      back: () => { const g = so(IN, IN + 0.14); F(out(0.56, 0.84), () => { for (const d of [-1, 1]) spike(0, -4, 84 * g, -4 + d * 26 * g, 6, X.red, X.wine); ring(IN, 4, -4, 54, X.blue, 5); }); },
      front: () => {
        const f = si(0.04, IN), x = -90 + 108 * f;
        F(out(0.46, 0.7), () => { const w = 9 * (1 - s(0.34, 0.66)); spike(x - 62, -4, x + 26, -4, w + 4, X.red, X.wine); spike(x - 56, -4, x + 20, -4, w, X.ice, X.blue, WHITE); for (let i = 0; i < 4; i++) L(x - 90, -18 + i * 10, x - 58, -18 + i * 10, i % 2 ? X.blue : X.red); });
        strikeAt(IN, 4, -4, 13, X.ice); polys(IN, 10, 62);
      },
    },
    // Horizontal Square: four level cuts that close a square, which then drops.
    square: {
      back: () => { const g = so(0.34, 0.46), drop = si(0.56, 0.8); F(g * out(0.7, 0.88), () => W(0, -6 + 26 * drop, 1.35 - 0.3 * g, 0.12 * drop, () => { for (let i = 0; i < 4; i++) W(0, 0, 1, i * PI / 2, () => { B(-30, -30, 30, -30, 8, X.blue); B(-30, -30, 30, -30, 3, X.ice); }); })); },
      front: () => {
        const S0 = [[[-44, -34], [42, -34]], [[36, -46], [36, 24]], [[44, 14], [-42, 14]], [[-36, 26], [-36, -44]]];
        S0.forEach(([a0, a1], i) => { const t = 0.04 + i * 0.08, g = so(t, t + 0.08), q = s(t + 0.18, t + 0.34); if (g > 0 && q < 1) swath((k) => [a0[0] + (a1[0] - a0[0]) * k, a0[1] + (a1[1] - a0[1]) * k], 9, q, g, X.ice, WHITE, X.blue, 6); });
        contact(IN, 0, -8, 12); spikes(0.34, 0, -8, 8, 36, X.ice, PI / 8); polys(0.56, 12, 56);
      },
    },
  },
};
function force(t0, c, c2) { const g = so(t0, t0 + 0.12); if (g > 0) F(out(0.56, 0.86), () => { for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + 0.2, r = (i % 2 ? 58 : 84) * g; spike(0, -4, cos(an) * r, -4 + sin(an) * r * 0.75, 10, i % 2 ? c2 : c, c); } }); }

export const heroAcademyStar1 = move("hero academy star 1", {
  is: "Một nắm đấm bằng gió nén, to như cửa nhà, giáng chéo xuống; ba vòng áp lực nở ra và mây phía sau bị thổi tách đôi", d: 1.15,
  tell: () => { const g = so(0, 0.8); for (let i = 0; i < 12; i++) { const an = i * TAU / 12 + h(i), r = 66 * (1 - so(h(i + 4) * 0.5, 0.9)) + 6; L(-70 + cos(an) * r, -30 + sin(an) * r, -70 + cos(an) * (r + 9), -30 + sin(an) * (r + 9), i % 2 ? C[2] : C[3]); } orb(-70, -30, 3 + 7 * g, C[2], C[1]); sparks(-92, -18, -48, -44, 3, 9); },
  back: () => {
    hush(up(0, 0.08, 0.5, 0.8));
    const g = so(HIT, 0.56); F(out(0.6, 0.94), () => { for (const d of [-1, 1]) for (let i = 0; i < 4; i++) puff(d * (24 + i * 19 + 40 * g), -58 + i * 5 * d + 8 * h(i), 11 - i, C[1], C[3]); });
    [0, 0.07, 0.14].forEach((dt, i) => ring(HIT + dt, 0, 2, 60 + i * 26, i % 2 ? WHITE : C[2], 7 - i * 1.5));
    const f = so(0, HIT); F(out(0.4, 0.62), () => swath((k) => [-116 + 116 * k * f, -92 + 88 * k * f], 46, 0.1, 1, C[1], C[2], C[0], 14));
  },
  front: () => {
    const f = si(0, HIT), z = out(0.34, 0.52), x = -92 + 74 * f, y = -76 + 68 * f;
    F(z, () => { W(x - 6, y - 4, 1.25, 0.72, () => windFist(1)); sparks(x - 50, y - 36, x, y, 3, 5); });
    contact(HIT, 0, -4, 17); spikes(HIT, 0, -4, 13, 52, C[2]); gust(HIT + 0.02, 0, -6, 1); gust(HIT + 0.05, 0, -14, -1, 50);
    thrown(HIT, 16, -PI / 2, 3.4, 92, (px, py, i, k) => P([[px - 4, py], [px, py - 4], [px + 4, py], [px, py + 3]], i % 2 ? C[1] : X.iron), { y: 18, fall: 90 }); roll(HIT, 0, 11, 92, X.iron, X.steel); scar(HIT, -60, 66, 6);
  },
}, 7601);
export const heroAcademyFinish = move("hero academy finish", {
  is: "Hai cú đấm bắt chéo liền nhau, rồi một cột gió xoắn màu lục hất thẳng lên trời", d: 0.85,
  back: () => { const g = so(0.24, 0.4); F(g * out(0.58, 0.88), () => { for (let i = 0; i < 7; i++) { const y = 24 - i * 16, p0 = u * 22 + i * 1.7; blade(y, 18 + i * 4, p0 + PI, p0 + TAU, C[1]); } B(0, -92, 0, 24, 14 * g, C[1], 0.8); }); roll(0.26, 0, 8, 70, C[1], C[2]); },
  front: () => {
    for (const [d, t] of [[1, 0.06], [-1, 0.14]]) { const f = si(t, t + 0.1); if (f > 0) F(out(t + 0.16, t + 0.3), () => W(-d * 66 * (1 - f) - d * 6, 30 - 36 * f, 0.9, -0.5, () => windFist(1), 1, d < 0)); contact(t + 0.1, d * -2, -6, 10); }
    const g = so(0.26, 0.42); F(g * out(0.56, 0.82), () => { for (let i = 0; i < 7; i += 2) { const y = 24 - i * 16, p0 = u * 22 + i * 1.7; blade(y, 18 + i * 4, p0, p0 + 2, C[2]); } sparks(-12, 20, 8, -70, 2, 17); });
    strikeAt(0.28, 0, -10, 14, C[2]); thrown(0.3, 12, -PI / 2, 1.2, 86, (px, py, i, k) => D(px, py, 3 * (1 - k) + 0.6, i % 2 ? WHITE : C[2]), { fall: -14 });
  },
}, 7602);
function blade(y, r, a0, a1, c) { for (let i = 0; i < 8; i++) { const k0 = a0 + (a1 - a0) * i / 8, k1 = a0 + (a1 - a0) * (i + 1) / 8; B(cos(k0) * r, y + sin(k0) * r * 0.3, cos(k1) * r, y + sin(k1) * r * 0.3, 4.6, c); if (c === C[2]) L(cos(k0) * r, y - 2 + sin(k0) * r * 0.3, cos(k1) * r, y - 2 + sin(k1) * r * 0.3, WHITE); } }

export const titanHeirStar1 = move("titan heir star 1", {
  is: "Những đôi chân khổng lồ bước dàn hàng sau lưng boss, bụi cuộn; một bàn chân nhấc cao rồi giáng xuống làm sàn vỡ", d: 1.2,
  tell: () => { for (let i = 0; i < 5; i++) { const g = so(i * 0.12, 0.45 + i * 0.12); F(g * 0.8, () => leg(-100 + i * 22, 26 + 30 * (1 - g), 0.72, C[0])); ring(0.3 + i * 0.12, -100 + i * 22, 25, 22, C[2], 3, 0.2, 0.24); } },
  back: () => {
    hush(up(0, 0.08, 0.6, 0.9), 96);
    F(out(0.7, 0.96), () => { for (let i = 0; i < 6; i++) { const x = -102 + i * 41 + 10 * s(0, 1), step = abs(sin(u * 9 + i * 1.6)); leg(x, 25 - 9 * step, 0.86 + 0.1 * (i % 2), i % 2 ? C[1] : C[0]); } });
    roll(HIT, 0, 14, 104, C[1], C[2]); ring(HIT, 0, 25, 100, C[3], 8, 0.24, 0.4);
  },
  front: () => {
    const f = si(0.02, HIT), z = s(0.42, 0.62); F(1 - z, () => { const y = -84 + 64 * f - 20 * z; B(-4, y - 60, -4, y - 24, 30, C[0]); B(-4, y - 60, -4, y - 24, 25, X.wine); for (let i = -1; i < 2; i++) L(-4 + i * 8, y - 56, -4 + i * 8, y - 28, C[2]); P([[-20, y - 28], [12, y - 28], [28, y - 12], [28, y], [-22, y]], C[0]); P([[-17, y - 25], [11, y - 25], [24, y - 11], [24, y - 3], [-19, y - 3]], X.skin); for (let i = 0; i < 3; i++) L(8 + i * 6, y - 8, 8 + i * 6, y - 3, C[0]); });
    contact(HIT, 0, -14, 16); spikes(HIT, 0, -10, 12, 50, X.gold);
    for (let i = 0; i < 7; i++) { const t = HIT + i * 0.012; const g = so(t, t + 0.14); if (g > 0) F(out(0.66, 0.9), () => Z(0, 25, (i - 3) * 30 * g, 25 + (i % 2) * 3 - 1, 7, 40 + i, 1, C[2])); }
    thrown(HIT, 18, -PI / 2, 3, 96, (px, py, i, k) => P([[px - 5, py + 2], [px - 1, py - 5], [px + 6, py - 1], [px + 2, py + 4]], i % 3 ? X.iron : X.steel), { y: 20, fall: 100 });
  },
}, 7603);
export const titanHeirFinish = move("titan heir finish", {
  is: "Cây ánh sáng mọc từ sàn, cành toả khắp trời, rồi một bàn tay xương khổng lồ khép lại quanh boss", d: 0.9,
  back: () => {
    const g = so(0, 0.3); F(out(0.62, 0.9), () => {
      const br = (x, y, an, len, w, d) => { const x1 = x + sin(an) * len, y1 = y - cos(an) * len; B(x, y, x1, y1, w + 2, X.gold); B(x, y, x1, y1, max(1, w - 2), WHITE); if (d > 0) for (const da of [-0.55, 0.5]) br(x1, y1, an + da, len * 0.72, w * 0.66, d - 1); };
      br(0, 25, 0, 38 * g, 10, 3); E(0, 25, 34 * g, 5 * g, X.gold);
    });
  },
  front: () => {
    const c = si(0.14, 0.3); F(out(0.56, 0.8), () => { for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const x = d * (64 - 44 * c - i * 3), y = -30 + i * 30; bonePart(d * 70, 24, x + d * 16, y + 4, 6 - i); bonePart(x + d * 16, y + 4, x, y - 6, 5 - i); bonePart(x, y - 6, x - d * 9 * c, y - 2 + 5 * i, 3.4); } });
    strikeAt(0.3, 0, -6, 15, X.gold); thrown(0.32, 14, -PI / 2, TAU, 70, (px, py, i, k) => D(px, py, 2.6 * (1 - k) + 0.5, i % 2 ? WHITE : X.gold), { fall: -20 });
  },
}, 7604);

export const blackCloverStar1 = move("black clover star 1", {
  is: "Đôi cánh quỷ mở rộng sau lưng boss, đại kiếm đen quay thành lốc khép vòng quanh rồi bổ một nhát từ trên xuống", d: 1.2,
  tell: () => { const g = so(0.05, 0.6); demonWing(-1, g); demonWing(1, g); for (let i = 0; i < 10; i++) { const y = 24 - ((u * 90 + h(i) * 90) % 90); D((h(i + 3) - 0.5) * 120, y, 2.4, i % 2 ? X.black : C[2]); } },
  back: () => {
    hush(up(0, 0.06, 0.55, 0.85), 92);
    const g = so(0, HIT); F(out(0.5, 0.74), () => { demonWing(-1, 0.7 + 0.3 * g); demonWing(1, 0.7 + 0.3 * g); });
    F(out(0.56, 0.84), () => { for (let i = 0; i < 3; i++) { const p0 = u * 19 + i * 2.1; blackArc(0, -4 + i * 6, 52 + i * 15, p0, p0 + 2.6, 13 - i * 2); } });
    roll(HIT, 0, 9, 90, C[1], C[2]);
  },
  front: () => {
    const f = si(0, HIT), an = -2.7 + 3.6 * f;
    swath((k) => { const q = -2.7 + 3.6 * k; return [-20 + cos(q) * 66, -8 + sin(q) * 56]; }, 26 * out(0.32, 0.54), s(0.24, 0.5), f, X.black, C[2], C[1], 18);
    F(out(0.36, 0.58), () => slabSword(-20 + cos(an) * 46, -8 + sin(an) * 40, an, 1.15));
    contact(HIT, 4, -6, 17); spikes(HIT, 4, -6, 12, 56, C[2]);
    thrown(HIT, 16, 0.2, 3.6, 92, (px, py, i, k) => shardTri(px, py, i + k * 10, 8 * (1 - k), i % 3 ? X.black : C[2]));
    const g = so(HIT + 0.02, HIT + 0.14); if (g > 0) F(out(0.64, 0.9), () => Z(-30, -62, 34, 25, 12, 31, g, C[2])); scar(HIT, -50, 62, 5);
  },
}, 7605);
export const blackCloverFinish = move("black clover finish", {
  is: "Hai đại kiếm đen bắt chéo chém một chữ X, vòng phép sau lưng boss vỡ thành mảnh", d: 0.85,
  back: () => {
    const g = so(0, 0.18), b = s(0.3, 0.7);
    F(out(0.5, 0.74), () => { for (let i = 0; i < 12; i++) { const a0 = i * TAU / 12, m = a0 + 0.26, d = 46 * g + 50 * b; const q = (an, r) => [cos(an) * (r + 50 * b) , -6 + sin(an) * (r + 50 * b)]; B(...q(a0, 46 * g), ...q(a0 + 0.46, 46 * g), 4, C[3]); B(...q(a0, 34 * g), ...q(a0 + 0.46, 34 * g), 2, C[2]); if (i % 2) L(...q(m, 34 * g), ...q(m + 1.6, 34 * g), C[2]); void d; } });
  },
  front: () => {
    for (const [d, t] of [[1, 0.1], [-1, 0.18]]) { const g = so(t, t + 0.1), q = s(t + 0.16, t + 0.36), f = (k) => [d * (-58 + 116 * k), -52 + 72 * k]; if (g > 0 && q < 1) swath(f, 15, q, g, X.black, C[2], C[1], 14); if (g > 0) F(out(t + 0.14, t + 0.24), () => { const [x, y] = f(g); slabSword(x, y, d > 0 ? 0.56 : PI - 0.56, 0.62); }); }
    strikeAt(0.3, 0, -16, 15, C[2]); thrown(0.3, 14, -PI / 2, TAU, 76, (px, py, i, k) => shardTri(px, py, i + k * 9, 6 * (1 - k), i % 2 ? X.black : C[3]), { y: -10 });
  },
}, 7606);

export const azureBladeStar1 = move("azure blade star 1", {
  is: "Mười sáu vệt kiếm đen và lam đan nhau dồn dập, nhát thứ mười sáu chẻ dọc và nổ tung thành đa giác", d: 1.25,
  tell: () => { const g = so(0.1, 0.55); for (const d of [-1, 1]) W(-46 + d * 14, -6, 1, -PI / 2 + d * 0.5 * g, () => { spike(-4, 0, 46 * g, 0, 5, d < 0 ? X.iron : X.ice, C[0], d < 0 ? X.steel : WHITE); B(-6, -8, -6, 8, 4, d < 0 ? X.black : X.blue); B(-6, 0, -18, 0, 4, C[1]); }); for (const d of [-1, 1]) G(-46 + d * 20, -44, 14 * g, d < 0 ? C[2] : X.ice, 0.8); },
  back: () => {
    hush(up(0, 0.06, 0.6, 0.86), 90);
    const g = so(0.5, 0.6); F(g * out(0.7, 0.94), () => { for (const [an, c] of [[-0.62, X.blue], [0.62, C[1]], [PI / 2, X.ice]]) spike(0, -6, cos(an) * 96 * g, -6 + sin(an) * 80 * g, 9, c, c), spike(0, -6, -cos(an) * 96 * g, -6 - sin(an) * 80 * g, 9, c, c); });
    for (let i = 0; i < HITS; i += 2) { const t = 0.08 + i * 0.027; slash(h(i) * PI, 128, t, 4, C[1], (h(i + 3) - 0.5) * 30, -6 + (h(i + 5) - 0.5) * 24); }
    ring(0.54, 0, -6, 92, X.ice, 7);
  },
  front: () => {
    for (let i = 0; i < HITS - 1; i++) { const t = HIT - 0.06 + i * 0.022; slash((i % 2 ? 1 : -1) * (0.3 + 0.9 * h(i)) + (i % 4 > 1 ? PI : 0), 70 + 34 * h(i + 2), t, i % 3 ? 5 : 7, i % 2 ? X.ice : X.iron, (h(i + 7) - 0.5) * 16, -6 + (h(i + 9) - 0.5) * 30); if (i % 3 === 0) contact(t + 0.05, (h(i + 7) - 0.5) * 16, -6 + (h(i + 9) - 0.5) * 30, 7); }
    slash(PI / 2 - 0.12, 124, 0.52, 13, X.ice, 0, -12); contact(0.56, 0, -6, 17); spikes(0.56, 0, -6, 12, 50, X.ice);
    polys(0.58, 22, 92, 0, -6);
  },
}, 7607);
export const azureBladeFinish = move("azure blade finish", {
  is: "Hai mũi kiếm đâm cùng lúc, một tấm giáp đa giác hiện ra rồi vỡ vụn", d: 0.85,
  back: () => {
    const g = so(0.24, 0.34), b = so(0.42, 0.7);
    F(g * out(0.6, 0.86), () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6, r = 30 * g + 34 * b; const q = (a0, R) => [cos(a0) * R, -6 + sin(a0) * R]; P([q(an, r), q(an + TAU / 6, r), q(an + TAU / 12, r * 0.42)], i % 2 ? X.blue : C[1]); L(...q(an, r), ...q(an + TAU / 6, r), X.ice); } });
  },
  front: () => {
    const f = si(0.04, 0.3);
    F(out(0.46, 0.68), () => { for (const d of [-1, 1]) { const x = -84 + 84 * f, y = -6 + d * 34 * (1 - f) + d * 3; W(x, y, 1, -d * 0.36 * (1 - f) - d * 0.06, () => { spike(-52, 0, 6, 0, 5.4, d < 0 ? X.iron : X.ice, C[0], d < 0 ? X.steel : WHITE); B(-54, -9, -54, 9, 4, d < 0 ? X.black : X.blue); B(-55, 0, -68, 0, 5, C[1]); for (let i = 0; i < 3; i++) L(-96 - i * 6, -7 + i * 7, -72, -7 + i * 7, d < 0 ? C[2] : X.ice); }); } });
    strikeAt(0.3, 6, -6, 15, X.ice); polys(0.42, 18, 74, 0, -6);
  },
}, 7608);

export function dressA(all) {
  dress(all.hero_academy.strike, PICTURES.heroAcademy, "stlouis", 7611);
  dress(all.titan_heir.strike, PICTURES.titanHeir, "warhammer", 7612);
  dress(all.black_clover.strike, PICTURES.blackClover, "hurricane", 7613);
  dress(all.azure_blade.strike, PICTURES.azureBlade, "square", 7614);
}
