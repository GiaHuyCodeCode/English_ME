// Two techniques and a finisher of their own for the six heroes whose ordinary blows still had only the swung stroke:
// Sai, Zaraki, Escanor, Bakugo, Tatsumaki and Guts.
import { u, C, h, X, s, so, si, up, B, L, D, E, O, S as P, W, F, Z, move, sin, cos, PI, TAU, WHITE } from "./_kit.js";
import { thrown, roll, scar, swath } from "./_blow.js";
import { IN, out, ring, spikes, strikeAt, spike, dress } from "./nhom1b-kit.js";

const chips = (t0, n, c, c2 = WHITE, y = -4) => thrown(t0, n, -PI / 2, TAU, 76, (x, Y, i, k) => D(x, Y, 3.4 * (1 - k) + 0.6, i % 2 ? c : c2), { y, fall: 60 });
/** A heavy curved stroke of the colour c from a to b, bowed by `bow`, swept in over [t0, t1]. */
const slash = (t0, t1, [x0, y0], [x1, y1], bow, w, c, core = WHITE, rim = X.black) => {
  const f = so(t0, t1), q = s(t1 + 0.16, t1 + 0.42); if (f <= 0 || q >= 1) return;
  swath((k) => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - bow * sin(k * PI)], w * (1 - q), q, f, c, core, rim, 14);
};

// ---- Sai: everything is drawn in ink first
const blot = (x, y, r) => { if (r < 1) return; D(x, y, r, X.black); for (let i = 0; i < 7; i++) { const an = i * TAU / 7 + h(i); D(x + cos(an) * r * 1.4, y + sin(an) * r * 1.2, r * (0.16 + 0.2 * h(i + 2)), X.black); } };
const inkBird = (x, y, k, flap) => W(x, y, k, 0, () => { P([[14, 0], [-4, -5], [-14, 0], [-4, 4]], X.black); P([[0, -2], [-14, -20 * flap - 4], [-18, -6]], X.black); P([[0, 2], [-12, 16 * flap + 4], [-15, 4]], X.black); L(-4, -3, 9, -1, X.bone); D(8, -1, 1.2, WHITE); });
const inkSnake = (t0, t1, side) => { const f = so(t0, t1), q = s(0.66, 0.9); if (f <= 0 || q >= 1) return; swath((k) => [side * (80 - 100 * k), 22 - 36 * k + 14 * sin(k * 11 + side)], 11 * (1 - q), q, f, X.black, X.bone, X.iron, 22); };
const ink = {
  birds: { front: () => { F(out(0.66, 0.9), () => { for (let i = 0; i < 5; i++) { const f = si(0.02 + i * 0.04, IN + i * 0.04), over = so(IN + i * 0.04, 0.8); inkBird(-86 + 82 * f + 70 * over, -50 + i * 18 + (10 - i * 6) * f - 26 * over, 1 - i * 0.05, sin(u * 30 + i * 2)); } }); strikeAt(IN, -4, -6, 12, X.bone); chips(IN, 12, X.black, X.iron); } },
  snakes: { back: () => { blot(0, 24, 30 * so(0, 0.2) * out(0.7, 0.9)); }, front: () => { F(out(0.76, 0.96), () => { inkSnake(0.04, IN, -1); inkSnake(0.12, IN + 0.1, 1); }); strikeAt(IN, 0, -10, 12, X.bone); chips(IN + 0.1, 12, X.black, X.iron); } },
};
const inkFin = {
  is: "Siêu Thú Ngụy Hoạ: một con hổ mực vồ ra từ cuộn giấy trải ngang sàn", d: 0.8,
  back: () => { const g = so(0, 0.18); F(out(0.72, 0.94), () => { P([[-80, 18], [-80 + 130 * g, 18], [-70 + 130 * g, 30], [-90, 30]], X.black); P([[-78, 20], [-80 + 126 * g, 20], [-73 + 126 * g, 28], [-86, 28]], X.bone); }); },
  front: () => {
    const f = si(0.08, IN), q = so(IN, 0.5);
    F(out(0.62, 0.86), () => W(-70 + 62 * f + 10 * q, 8 - 20 * f - 16 * sin(f * PI) + 8 * q, 1, 0, () => {
      E(-18, 4, 26, 14, X.black); D(14, -6, 15, X.black); spike(6, -14, 2, -30, 5, X.black, X.black); spike(20, -16, 26, -30, 5, X.black, X.black);
      for (const [x0, y0, x1, y1] of [[-34, 10, -46, 22], [-12, 12, -8, 26], [2, 8, 30, 14], [8, 2, 34, -4]]) B(x0, y0, x1, y1, 8, X.black);
      swath((k) => [-42 - 26 * k, 2 - 22 * sin(k * 2.4)], 8, 0, 1, X.black, X.iron, X.black, 10);
      for (let i = 0; i < 4; i++) L(-30 + i * 9, -8, -26 + i * 9, 2, X.bone); D(18, -9, 2.2, WHITE); L(18, 0, 28, 1, X.bone);
    }));
    for (let i = 0; i < 3; i++) slash(IN + i * 0.02, IN + 0.1 + i * 0.02, [-20 + i * 9, -36], [16 + i * 9, 16], 8, 6, X.black, X.bone);
    strikeAt(IN, 0, -6, 16, X.bone); thrown(IN, 9, -PI / 2, TAU, 84, (x, y, i, k) => blot(x, y, 5 * (1 - k)), { y: -6, fall: 60 }); scar(IN, -46, 46, 4);
  },
};

// ---- Zaraki Kenpachi: a chipped blade, swung with no technique at all
/** The notched Nozarashi: grip at the origin, edge towards +x. */
const notched = (x, y, rot, k = 1) => W(x, y, k, rot, () => { B(-18, 0, 4, 0, 7, X.black); for (let i = 0; i < 4; i++) L(-16 + i * 5, -3, -13 + i * 5, 3, X.bone); const edge = [[4, -7], [62, -8], [74, -1], [64, 4], [56, 2], [52, 8], [44, 4], [36, 9], [28, 5], [20, 9], [4, 7]]; P(edge, X.black); P([[6, -5], [61, -6], [70, -1], [62, 2], [6, 3]], X.steel); L(8, -4, 62, -5, WHITE); });
const saw = {
  hew: { front: () => { const f = si(0.06, IN), j = so(IN, IN + 0.2); F(out(0.6, 0.82), () => notched(-20 - 8 * j, -16 + 6 * j, -1.9 + 2.5 * f + 0.2 * j)); slash(0.14, IN + 0.02, [-30, -58], [26, 24], -18, 20, X.gold, WHITE); strikeAt(IN, 0, -6, 15, X.gold); chips(IN, 14, X.steel, X.gold); roll(IN, 0, 6, 66, X.iron, X.steel); } },
  rend: { front: () => { F(out(0.62, 0.84), () => notched(-52 + 30 * so(0.04, IN), 4, -0.05)); slash(0.1, IN, [-52, 6], [56, -18], 12, 16, X.gold, WHITE); slash(0.3, 0.44, [48, -34], [-44, 12], 16, 13, X.red, X.gold); strikeAt(IN, 0, -6, 12, X.gold); spikes(0.44, 0, -8, 11, 44, X.red); chips(0.44, 10, X.steel, X.red); } },
};
const sawFin = {
  is: "Nozarashi: thanh đại đao mẻ lưỡi giơ quá đầu rồi bổ dọc, sàn đấu tách làm đôi", d: 0.8,
  back: () => { const g = up(0, 0.14, 0.6, 0.9); F(g, () => { for (let i = 0; i < 9; i++) { const x = -48 + i * 12; spike(x, 28, x + (i - 4) * 4, 28 - (34 + 38 * h(i)) * g, 7, X.gold, X.black); } }); },
  front: () => { const f = si(0.14, IN + 0.02); F(out(0.62, 0.84), () => notched(-14 + 12 * f, -30 + 8 * f, -1.7 + 3 * f, 1.35)); slash(0.18, IN + 0.02, [-10, -86], [8, 28], -34, 26, X.gold, WHITE); strikeAt(IN + 0.02, 0, -4, 18, X.gold); chips(IN + 0.02, 16, X.iron, X.gold, 20); scar(IN + 0.02, -10, 10, 9); roll(IN + 0.02, 0, 10, 80, X.iron, X.steel); },
};

// ---- Escanor: the sun, carried on an axe
const sun = (x, y, r, spin = 0) => { if (r < 2) return; for (let i = 0; i < 12; i++) { const an = spin + i * TAU / 12; spike(x + cos(an) * r * 0.8, y + sin(an) * r * 0.8, x + cos(an) * r * 1.7, y + sin(an) * r * 1.7, r * 0.22, X.orange, X.red); } D(x, y, r + 2, X.red); D(x, y, r, X.orange); D(x, y, r * 0.72, X.gold); D(x - r * 0.15, y - r * 0.15, r * 0.36, WHITE); };
/** The axe Rhitta: haft along +x, head at the far end. */
const axe = (x, y, rot, k = 1) => W(x, y, k, rot, () => { B(-22, 0, 36, 0, 7, X.black); B(-22, 0, 36, 0, 4, X.brown); P([[26, -6], [30, -28], [52, -20], [58, 0], [52, 20], [30, 28], [26, 6]], X.black); P([[29, -6], [33, -24], [49, -17], [54, 0], [49, 17], [33, 24], [29, 6]], X.gold); L(52, -16, 56, 0, WHITE); L(56, 0, 52, 16, WHITE); D(36, 0, 5, X.red); });
const solar = {
  rhitta: { front: () => { const f = si(0.06, IN), j = so(IN, IN + 0.18); F(out(0.6, 0.82), () => axe(-26, -10, -2.3 + 2.7 * f + 0.2 * j, 1.1)); slash(0.14, IN, [-48, -48], [30, 14], 22, 17, X.orange, X.gold, X.red); strikeAt(IN, 0, -6, 14, X.gold); chips(IN, 14, X.orange, X.gold); } },
  cruel: { back: () => { sun(-6, -44, 15 * up(0, 0.18, 0.56, 0.8), u * 3); }, front: () => { const f = si(0.08, IN); if (f > 0 && u < IN) sun(-6 + 6 * f, -44 + 36 * f, 9, u * 6); strikeAt(IN, 0, -8, 16, X.orange); ring(IN, 0, -8, 52, X.gold, 6); chips(IN, 16, X.red, X.gold, -8); roll(IN, 0, 8, 68, X.orange, X.gold); } },
};
const solarFin = {
  is: "Kiêu Hãnh Giữa Ngọ: mặt trời mọc sau lưng boss, rìu Rhitta bổ xuống đúng giữa tâm", d: 0.8,
  back: () => { F(out(0.7, 0.94), () => sun(0, 4 - 40 * so(0, 0.26), 30 * so(0, 0.22), u * 2)); },
  front: () => { const f = si(0.12, IN + 0.02); F(out(0.6, 0.82), () => axe(-24, -30 + 12 * f, -1.8 + 2.7 * f, 1.35)); slash(0.18, IN + 0.02, [-30, -76], [14, 26], -30, 22, X.gold, WHITE, X.red); strikeAt(IN + 0.02, 0, -6, 18, X.gold); chips(IN + 0.02, 18, X.orange, X.gold); scar(IN + 0.02, -52, 52, 5); roll(IN + 0.02, 0, 10, 82, X.orange, X.red); },
};

// ---- Bakugo: sweat that explodes in the palm
const burst = (t0, x, y, r) => { const g = s(t0, t0 + 0.34); if (g <= 0 || g >= 1) return; const q = 1 - (1 - g) * (1 - g); F(1 - g * g * g, () => { for (let i = 0; i < 11; i++) { const an = i * TAU / 11 + h(i + 3); spike(x, y, x + cos(an) * r * q * (1.2 + 0.7 * h(i)), y + sin(an) * r * q * (1.2 + 0.7 * h(i)), r * 0.24 * (1 - g), X.orange, X.black); } D(x, y, r * q, X.orange); D(x, y, r * q * 0.66, X.gold); D(x, y, r * q * 0.34 * (1 - g), WHITE); }); };
/** A gauntlet shaped like a grenade, mouth towards +x. */
const gauntlet = (x, y, rot, k = 1) => W(x, y, k, rot, () => { E(-8, 0, 17, 12, X.black); E(-8, 0, 14, 9, X.green); for (let i = 0; i < 3; i++) L(-18 + i * 9, -9, -18 + i * 9, 9, X.black); B(6, 0, 16, 0, 16, X.black); B(6, 0, 15, 0, 11, X.iron); D(17, 0, 4, X.orange); L(-18, -6, -6, -8, WHITE); });
const blast = {
  clap: { front: () => { const c = si(0.04, IN); F(out(0.34, 0.46), () => { gauntlet(-58 + 46 * c, -8, 0.1); W(58 - 46 * c, -8, 1, 0, () => gauntlet(0, 0, 0), 1, true); }); burst(IN, 0, -8, 30); burst(IN + 0.1, -22, -22, 15); burst(IN + 0.16, 22, 4, 16); strikeAt(IN, 0, -8, 13, X.orange); chips(IN, 14, X.orange, X.iron); } },
  drive: { front: () => { const f = si(0.04, IN); F(out(0.5, 0.7), () => { gauntlet(-66 + 52 * f, -34 + 26 * f, 0.45, 1.1); for (let i = 0; i < 4; i++) burst(0.06 + i * 0.05, -76 + i * 15, -40 + i * 7, 8); }); burst(IN, 0, -8, 28); strikeAt(IN, 0, -8, 14, X.gold); chips(IN, 12, X.orange, X.gold); roll(IN, 0, 8, 68, X.iron, X.steel); } },
};
const blastFin = {
  is: "Stun Grenade: hai găng lựu đạn chĩa thẳng, chuỗi nổ chạy dọc người boss từ chân lên đầu", d: 0.8,
  back: () => { ring(IN, 0, -10, 66, X.orange, 6); },
  front: () => { F(out(0.4, 0.58), () => { gauntlet(-48 - 8 * so(IN, 0.4), -2, -0.15, 1.15); gauntlet(-48 - 8 * so(IN, 0.4), 16, -0.32); }); [[0, 16, 18], [-10, -2, 22], [12, -18, 22], [-4, -34, 26], [0, -10, 36]].forEach(([x, y, r], i) => burst(0.2 + i * 0.07, x, y, r)); strikeAt(IN, 0, -6, 16, X.gold); chips(0.48, 18, X.orange, X.iron, -10); scar(IN, -40, 40, 4); roll(0.48, 0, 10, 80, X.iron, X.steel); },
};

// ---- Tatsumaki: nothing is touched, everything is lifted
const stone = (x, y, r, rot = 0) => { if (r < 2) return; W(x, y, r / 10, rot, () => { P([[-12, -4], [-4, -12], [9, -9], [13, 2], [4, 11], [-9, 8]], X.black); P([[-9, -3], [-3, -9], [7, -7], [10, 1], [3, 8], [-7, 6]], X.iron); P([[-9, -3], [-3, -9], [5, -7], [-2, -1]], X.steel); }); };
const aura = (x, y, r, sq, turn) => { for (let i = 0; i < 20; i += 2) { const a0 = turn + i * TAU / 20, a1 = a0 + TAU / 20; B(x + cos(a0) * r, y + sin(a0) * r * sq, x + cos(a1) * r, y + sin(a1) * r * sq, 3, X.leaf); L(x + cos(a0) * (r - 3), y + sin(a0) * (r - 3) * sq, x + cos(a1) * (r - 3), y + sin(a1) * (r - 3) * sq, WHITE); } };
const esper = {
  lift: { back: () => { F(out(0.6, 0.86), () => { aura(0, 24, 46 * so(0, 0.16), 0.26, u * 6); }); }, front: () => { F(out(0.56, 0.78), () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.4, rise = so(0, 0.16), hitIn = si(0.14, IN), d = 62 - 48 * hitIn; const x = cos(an) * d, y = (1 - rise) * 26 + sin(an) * d * 0.55 - 12; aura(x, y, 13 * (1 - hitIn), 1, u * 8 + i); stone(x, y, 9 + 2 * h(i), u * 4 + i); } }); strikeAt(IN, 0, -10, 13, X.leaf); chips(IN, 14, X.iron, X.leaf, -10); } },
  twist: { front: () => { const g = so(0, IN); F(out(0.6, 0.84), () => { for (let i = 0; i < 5; i++) aura(0, 20 - i * 15, (44 - i * 5) * (1.5 - 0.7 * g), 0.28, (i % 2 ? -1 : 1) * u * 14 + i); for (let i = 0; i < 4; i++) { const an = u * 16 + i * PI / 2; stone(cos(an) * 34, -8 + sin(an) * 12 - i * 8 + 12, 6, an); } }); strikeAt(IN, 0, -10, 14, X.leaf); chips(IN, 10, X.leaf, WHITE, -10); roll(IN, 0, 8, 64, X.leaf, X.green); } },
};
const esperFin = {
  is: "Niệm Lực Nghiền Ép: tảng đá khổng lồ được nhấc bổng rồi dộng thẳng xuống, vòng niệm xanh ép chặt", d: 0.8,
  back: () => { F(out(0.66, 0.9), () => { aura(0, 25, 70 * so(0, 0.18), 0.24, u * 5); for (const d of [-1, 1]) Z(d * 50, 24, d * 12, -30, 9, d + 4, up(0.04, 0.12, 0.3, 0.5), X.leaf); }); },
  front: () => { const f = si(0.14, IN + 0.02); F(out(0.6, 0.84), () => { const y = -78 + 62 * f; aura(0, y, 36, 1, u * 7); stone(0, y, 27, 0.3); }); for (const d of [-1, 1]) slash(0.12, IN, [d * 62, -46], [d * 8, -8], 14 * d, 8, X.leaf); strikeAt(IN + 0.02, 0, -8, 18, X.leaf); thrown(IN + 0.02, 10, -PI / 2, TAU, 90, (x, y, i, k) => stone(x, y, 8 * (1 - k) + 2, k * 8 + i), { y: -10, fall: 90 }); scar(IN + 0.02, -54, 54, 6); roll(IN + 0.02, 0, 10, 78, X.iron, X.leaf); },
};

// ---- Guts: the Dragonslayer, too big and too heavy to be called a sword
const slab = (x, y, rot, k = 1) => W(x, y, k, rot, () => { B(-22, 0, 0, 0, 8, X.black); B(-20, 0, -2, 0, 4, X.brown); B(0, -12, 0, 12, 6, X.black); P([[2, -12], [68, -13], [84, 0], [68, 13], [2, 12]], X.black); P([[4, -9], [66, -10], [79, 0], [66, 10], [4, 9]], X.iron); P([[4, -9], [66, -10], [79, 0], [4, -1]], X.steel); L(8, -8, 66, -9, WHITE); for (let i = 0; i < 3; i++) D(14 + i * 16, 3, 1.8, X.wine); });
const vanguard = {
  cleave: { front: () => { const f = si(0.08, IN), j = so(IN, IN + 0.2); F(out(0.62, 0.84), () => slab(-32, -12, -2.2 + 2.75 * f + 0.14 * j)); slash(0.16, IN, [-36, -64], [34, 24], 24, 19, X.steel, WHITE); strikeAt(IN, 4, -2, 15, X.steel); chips(IN, 14, X.iron, X.red); roll(IN, 0, 8, 74, X.iron, X.steel); } },
  sweep: { front: () => { const f = so(0.06, IN + 0.08); F(out(0.62, 0.84), () => slab(-30, -4, 2.6 - 3.0 * f)); slash(0.1, IN, [-66, -2], [60, -10], -26, 18, X.steel, WHITE); strikeAt(IN, 0, -8, 13, X.red); thrown(IN, 12, 0, 1.6, 92, (x, y, i, k) => L(x, y, x - 7, y + 2, i % 2 ? X.red : X.steel), { y: -8, fall: 40 }); } },
};
const vanguardFin = {
  is: "Trảm Long: đại kiếm sắt chém dọc từ trên trời, bóng đen Berserker trùm phía sau", d: 0.8,
  back: () => { const g = up(0, 0.14, 0.66, 0.92); F(g, () => { E(0, -22, 44 * g, 46 * g, X.black); for (let i = 0; i < 10; i++) spike(-42 + i * 9.4, -40, -52 + i * 11.6, -40 - 24 * h(i) * g, 7, X.black, X.black); for (const d of [-1, 1]) { D(d * 13, -46, 4, X.red); D(d * 13, -46, 1.6, WHITE); } }); },
  front: () => { const f = si(0.14, IN + 0.02); F(out(0.62, 0.84), () => slab(-8 + 6 * f, -52 + 16 * f, -1.75 + 3.15 * f, 1.35)); slash(0.18, IN + 0.02, [-4, -92], [6, 28], -30, 27, X.steel, WHITE, X.wine); strikeAt(IN + 0.02, 0, -4, 18, X.red); chips(IN + 0.02, 18, X.iron, X.red, 18); scar(IN + 0.02, -12, 12, 10); roll(IN + 0.02, 0, 10, 86, X.iron, X.steel); },
};

export const inkPainterFinish = move("ink_painter finish", inkFin, 9601);
export const sawBerserkerFinish = move("saw_berserker finish", sawFin, 9602);
export const solarFluxFinish = move("solar_flux finish", solarFin, 9603);
export const blastHeroFinish = move("blast_hero finish", blastFin, 9604);
export const esperChildFinish = move("esper_child finish", esperFin, 9605);
export const steelVanguardFinish = move("steel_vanguard finish", vanguardFin, 9606);

export function dressSix(all) {
  dress(all.ink_painter.strike, ink, "birds", 9611);
  dress(all.saw_berserker.strike, saw, "hew", 9612);
  dress(all.solar_flux.strike, solar, "rhitta", 9613);
  dress(all.blast_hero.strike, blast, "clap", 9614);
  dress(all.esper_child.strike, esper, "lift", 9615);
  dress(all.steel_vanguard.strike, vanguard, "cleave", 9616);
}
