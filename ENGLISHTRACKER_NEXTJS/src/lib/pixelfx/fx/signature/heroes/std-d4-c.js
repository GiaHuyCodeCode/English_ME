// Miroku, Megumi, Maka, Aizen and Yoruichi: their own pictures for the blows that wore the shared stroke.
import { u, C, X, s, so, si, up, B, L, D, E, O, R, S as P, F, at, cracks, star, glint, sword, crescent, petal, Z, sin, cos, PI, min, max, abs, W, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, chips, gone, eye } from "./_lead.js";
import { d, fin, ult, circle, column, shock, burst } from "./std-d3-kit.js";

// ---- spirit_medium: ofuda, the shakujo and the wind tunnel
const ofuda = (x, y, an, k = 1) => { const cs = cos(an), sn = sin(an), q = (l, w) => [x + (cs * l - sn * w) * k, y + (sn * l + cs * w) * k]; P([q(-15, -7), q(15, -7), q(15, 7), q(-15, 7)], X.black); P([q(-13, -5), q(13, -5), q(13, 5), q(-13, 5)], X.bone); B(...q(-10, 0), ...q(10, 0), 2.2 * k, X.red); for (const l of [-6, 0, 6]) B(...q(l, -3.4), ...q(l + 2, 3.4), 1.6 * k, X.black); };
const shakujo = (x, y, an, k = 1) => { const q = (l, w = 0) => [x + cos(an) * l - sin(an) * w, y + sin(an) * l + cos(an) * w]; B(...q(-70 * k), ...q(-10 * k), 6 * k, X.black); B(...q(-69 * k), ...q(-10 * k), 3.4 * k, X.brown); O(...q(0), 12 * k, 3.6 * k, X.gold); D(...q(14 * k), 3.6 * k, X.gold); for (const w of [-1, 1]) { O(...q(-2 * k, w * 13 * k), 5 * k, 1.8, X.gold); O(...q(4 * k, w * 12 * k), 4 * k, 1.6, X.gold); } };
const sutra = d(
  () => { for (let i = 0; i < 5; i++) { const t = i * 0.025, f = si(t, t + 0.16), x = -36 + i * 18; gone(0.5, 0.72, () => ofuda(x * (2.2 - 1.2 * f), -70 + (62 + (i % 2) * 12) * f, PI / 2 + (1 - f) * (i - 2), 1.1)); } contact(IN, 0, -6, 11); burst(IN, 0, -6, 52, 10, X.gold); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.62, 0.84, () => { const g = so(IN - 0.04, IN + 0.1); for (let i = 0; i < 7; i++) B(...at(0, -8, i * TAU / 7 + u, 22), ...at(0, -8, i * TAU / 7 + u, 22 + 42 * g), 3, X.gold); O(0, -8, 54 * g, 2.4, X.gold); }); },
);
const staff = d(
  () => { const f = si(0, IN); gone(0.45, 0.65, () => shakujo(-70 + 78 * f, -8, 0, 1.1)); contact(IN, 8, -8, 12); shock(IN, 8, -8, 40, X.gold, 4); chips(IN, 12, 0, 2.4, 76, [X.gold, X.bone, C[3]]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); gone(0.62, 0.84, () => { for (let i = 0; i < 3; i++) { const g = so(IN + i * 0.06, IN + i * 0.06 + 0.2); if (g > 0 && g < 1) E(10, -8, (10 + 26 * g), (20 + 42 * g), i % 2 ? C[1] : C[2], 1 - g); } for (let i = 0; i < 6; i++) L(-112, -30 + i * 9, -112 + 90 * so(0, IN), -30 + i * 9, X.gold); }); },
);
const barrier = d(
  () => { const g = so(0, IN); gone(0.64, 0.86, () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + u * 2.4, r = 70 - 26 * g; ofuda(cos(an) * r, -8 + sin(an) * r * 0.66, an + PI / 2, 0.95); } }); contact(IN, 0, -8, 10); },
  () => { hush(up(0, 0.06, 0.62, 0.88), 86); gone(0.66, 0.86, () => { const g = so(0.1, IN + 0.06); if (g <= 0) return; const pts = Array.from({ length: 7 }, (_, i) => at(0, -8, i * TAU / 6 + PI / 6, 50 * g)); P(pts.slice(0, 6), C[1], 0.7); for (let i = 0; i < 6; i++) B(...pts[i], ...pts[i + 1], 3.4, X.gold); circle(0, 24, 56 * g, u * 2, X.gold, 6); }); },
);
const tunnel = (r, g) => { if (g <= 0.02) return; D(0, -12, r * g, C[1]); for (let i = 0; i < 4; i++) swath((k) => at(0, -12, i * TAU / 4 - u * 13 + k * 3.6, r * g * (1.35 - 1.2 * k)), 7, 0, 1, i % 2 ? C[2] : C[3], WHITE, X.black, 14); D(0, -12, r * g * 0.34, X.black); };
const sucked = (n, r0) => { for (let i = 0; i < n; i++) { const k = (u * 2.2 + i / n) % 1, an = i * 2.4 + k * 3; const [x, y] = at(0, -12, an, r0 * (1 - k)); B(x, y, ...at(0, -12, an - 0.25, r0 * (1 - k) + 9), 3 * k + 1, i % 3 ? WHITE : C[3]); } };
const mirokuFin = fin("spirit_medium", 6321, "Bùa chú mở đường, lỗ đen Phong Huyệt xoáy sau lưng mục tiêu hút mọi mảnh vụn rồi khép lại",
  () => { hush(up(0, 0.08, 0.68, 0.92), 108); gone(0.66, 0.88, () => { tunnel(52, so(0, 0.3)); sucked(20, 110); }); },
  () => { contact(HIT, 0, -8, 12); gone(0.55, 0.72, () => { for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + u * 4, r = 62 - 30 * so(0.1, 0.5); ofuda(cos(an) * r, -10 + sin(an) * r * 0.66, an + PI / 2, 1); } }); contact(0.6, 0, -10, 15); shock(0.6, 0, -10, 82, C[3], 7); burst(0.6, 0, -10, 76, 14, X.gold); thrown(0.6, 18, 0, 6.3, 90, (x, y, i) => ofuda(x, y, i + u * 9, 0.4), { y: -10 }); roll(HIT, 0, 8, 88, C[1], C[3]); },
);
const mirokuStar = ult("spirit_medium", 6322, "Thiền trượng cắm xuống giữa vòng bùa, Phong Huyệt mở toang nuốt cả bầu trời rồi nổ bung ánh bùa vàng",
  () => { hush(up(0, 0.2, 0.85, 1), 100, -16); F(1 - s(0.9, 1), () => { circle(-18, 22, 52 * so(0, 0.3), u * 2, X.gold, 6); shakujo(-30, -46 + 6 * sin(u * 8), -PI / 2, so(0.1, 0.4)); for (let i = 0; i < 7; i++) { const g = so(0.3 + i * 0.05, 0.45 + i * 0.05), an = -PI + i * PI / 6; if (g > 0) ofuda(-30 + cos(an) * 52 * g, -30 + sin(an) * 40 * g, an + PI / 2, g); } }); },
  () => { hush(up(0, 0.08, 0.76, 0.96), 114); gone(0.72, 0.94, () => { tunnel(74, so(0, 0.3)); sucked(34, 140); }); },
  () => { contact(HIT, 0, -8, 12); gone(0.6, 0.76, () => { for (let i = 0; i < 10; i++) { const k = (u * 1.6 + i / 10) % 1; const [x, y] = at(0, -12, i * 2.3 + k * 2, 108 * (1 - k)); ofuda(x, y, k * 8 + i, 0.8 * (1 - k * 0.5)); } }); contact(0.6, 0, -10, 16); burst(0.6, 0, -10, 98, 18, X.gold, 4); shock(0.6, 0, -10, 94, C[3], 9); shock(0.68, 0, -10, 100, X.gold, 5); thrown(0.6, 24, 0, 6.3, 110, (x, y, i) => ofuda(x, y, i + u * 8, 0.55), { y: -10 }); cracks(0.6, 8, 60); roll(0.6, 0, 10, 100, C[1], C[3]); },
);

// ---- shadow_summoner: the ten shadows
const goldEyes = (pts) => pts.forEach(([x, y]) => { D(x, y, 3.2, X.gold); D(x, y, 1.3, X.red); });
const pool = (x, r) => { if (r < 3) return; E(x, 26, r, r * 0.16 + 2, C[2]); E(x, 26, r * 0.84, r * 0.12 + 1, X.black); };
const owl = (x, y, k, flap) => { for (const d0 of [-1, 1]) { const q = (l, h0) => [x + d0 * l * k, y + h0 * k]; P([q(6, -4), q(26, -20 - 14 * flap), q(48, -18 - 22 * flap), q(40, -6 - 10 * flap), q(34, 0 - 6 * flap), q(24, 1), q(16, 8), q(6, 8)], X.black); B(...q(8, -4), ...q(46, -18 - 22 * flap), 3 * k, X.gold); } E(x, y + 2 * k, 11 * k, 14 * k, X.black); D(x, y - 8 * k, 10 * k, X.bone); D(x - 4 * k, y - 9 * k, 3 * k, X.black); D(x + 4 * k, y - 9 * k, 3 * k, X.black); P([[x - 3 * k, y - 5 * k], [x, y + 1 * k], [x + 3 * k, y - 5 * k]], X.gold); };
const nue = d(
  () => { const f = si(0, IN); gone(0.55, 0.78, () => owl(-60 + 54 * f, -56 + 26 * f, 0.9, sin(u * 34))); if (u > IN - 0.02) gone(0.4, 0.56, () => { Z(-6, -32, 0, 22, 12, 3); Z(-6, -32, 26, 14, 10, 7); Z(-6, -32, -26, 12, 10, 9); }); contact(IN, 0, -6, 11); chips(IN, 12, -PI / 2, 5, 66, [X.gold, WHITE, C[3]]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.62, 0.82, () => { pool(-52, 30 * so(0, 0.15)); shock(IN, 0, -6, 54, X.gold, 5); }); },
);
const toadHead = (x, y, k) => { E(x, y, 22 * k, 16 * k, X.black); E(x, y - 1 * k, 19 * k, 13 * k, C[2]); for (const d0 of [-1, 1]) { D(x + d0 * 11 * k, y - 14 * k, 8 * k, X.black); D(x + d0 * 11 * k, y - 14 * k, 6 * k, X.bone); D(x + d0 * 11 * k + 2 * k, y - 14 * k, 2.6 * k, X.black); } B(x - 16 * k, y + 3 * k, x + 18 * k, y + 1 * k, 2.6, X.black); };
const toad = d(
  () => { const g = so(0, 0.1); const f = si(IN - 0.12, IN), back = so(IN + 0.14, IN + 0.34); gone(0.6, 0.8, () => { toadHead(-60, 26 - 20 * g, 1.1); const tx = -44 + 46 * f * (1 - back), ty = 4 - 8 * f * (1 - back); if (f > 0) { B(-44, 6, tx, ty, 8, X.wine); B(-44, 6, tx, ty, 4.6, X.pink); D(tx, ty, 7, X.pink); } }); contact(IN, 2, -6, 12); chips(IN, 14, 0, 4, 70, [X.pink, C[3], WHITE]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 82); gone(0.62, 0.84, () => { pool(-60, 42 * so(0, 0.14)); for (let i = 0; i < 9; i++) { const g = s(IN + i * 0.01, IN + 0.3); if (g > 0 && g < 1) D(...at(0, -6, i * TAU / 9, 20 + 40 * g), 5 * (1 - g), C[2]); } }); },
);
const snakeCoil = (f, w) => { swath(f, w, 0, 1, X.black, X.bone, C[2], 20); };
const snakeHead = (x, y, an, k) => { const q = (l, w) => [x + (cos(an) * l - sin(an) * w) * k, y + (sin(an) * l + cos(an) * w) * k]; P([q(-12, -10), q(6, -10), q(20, -3), q(18, 2), q(0, 4), q(-12, 8)], X.black); P([q(-12, 6), q(4, 6), q(15, 12), q(-4, 14)], X.black); for (const l of [9, 14]) P([q(l, 1), q(l + 2, 8), q(l + 4, 1)], WHITE); D(...q(2, -4), 3 * k, X.gold); L(...q(-10, -9), ...q(18, -3), X.bone); };
const serpent = d(
  () => { const f = si(0.02, IN); gone(0.55, 0.76, () => snakeHead(-26 + 24 * f, 34 - 42 * f, -1.1 + 1.6 * s(IN, IN + 0.1), 1.3)); contact(IN, 0, -8, 12); chips(IN, 14, -PI / 2, 4, 78, [X.black, C[2], X.bone]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 88); gone(0.64, 0.86, () => { const g = so(0, IN); pool(0, 52 * g); snakeCoil((k) => [-48 + 30 * k + 30 * sin(k * 6.5 - u * 6), 26 - 62 * k * g], 14 * g); }); },
);
const wheel = (x, y, r, rot) => { if (r < 4) return; O(x, y, r, max(3, r * 0.16), X.gold); O(x, y, r * 0.56, 2.4, X.gold); for (let i = 0; i < 8; i++) { const an = rot + i * TAU / 8; B(x, y, ...at(x, y, an, r * 1.28), max(2.4, r * 0.09), X.gold); D(...at(x, y, an, r * 1.34), r * 0.12, X.gold); D(...at(x, y, an, r * 1.34), r * 0.05, WHITE); } D(x, y, r * 0.2, X.bone); };
const mahoStar = ult("shadow_summoner", 6323, "Bóng tối lan khắp sàn, bánh xe Bát Ác Kiếm của Mahoraga hiện lên, xoay một nấc rồi thanh Kiếm Trừ Ma bổ xuống",
  () => { hush(up(0, 0.2, 0.85, 1), 100, -16); F(1 - s(0.9, 1), () => { pool(-10, 90 * so(0, 0.35)); const g = so(0.2, 0.55); wheel(-16, -36 - 6 * g, 24 * g, so(0.62, 0.72) * TAU / 8); for (let i = 0; i < 6; i++) { const k = (u * 1.8 + i / 6) % 1; B(-70 + i * 22, 24 - 50 * k, -70 + i * 22, 14 - 50 * k, 4, C[2], 1 - k); } goldEyes([[-28, 6], [-6, 6]]); }); },
  () => { hush(up(0, 0.08, 0.76, 0.96), 114); gone(0.72, 0.94, () => { pool(0, 108 * so(0, 0.2)); wheel(0, -40, 40 * so(0, 0.2), so(0.3, 0.4) * TAU / 8 + so(0.6, 0.7) * TAU / 8); for (const d0 of [-1, 1]) for (let i = 0; i < 3; i++) { const g = so(0.1 + i * 0.03, 0.3 + i * 0.03); snakeCoil((k) => [d0 * (46 + i * 22 + 10 * sin(k * 5 + u * 9)), 26 - (58 - i * 10) * k * g], 8 - i); } }); },
  () => { contact(HIT, 0, -8, 11); shock(HIT, 0, -40, 60, X.gold, 5); const f = si(0.44, 0.56); if (u > 0.44) gone(0.76, 0.92, () => { sword(0, -96 + 122 * f, PI / 2, 96, 14); }); contact(0.56, 0, -8, 15); burst(0.56, 0, -8, 98, 18, X.gold, 4); shock(0.56, 0, 4, 94, C[3], 9); cracks(0.56, 10, 70); chips(0.56, 26, -PI / 2, 5.8, 110, [X.black, C[2], X.gold, WHITE]); roll(0.56, 0, 10, 100, C[0], C[2]); },
);

// ---- void_reaper: Maka and the death scythe
const scythe = (x, y, an, k) => { const q = (l, w) => [x + (cos(an) * l - sin(an) * w) * k, y + (sin(an) * l + cos(an) * w) * k]; B(...q(0, 36), ...q(0, -28), 6 * k, X.black); B(...q(0, 36), ...q(0, -28), 2.6 * k, X.steel); P([q(-4, -34), q(16, -46), q(40, -40), q(58, -14), q(36, -28), q(16, -28), q(-2, -20)], X.black); P([q(-2, -32), q(16, -42), q(37, -36), q(49, -23), q(33, -31), q(15, -32), q(0, -24)], X.red); B(...q(3, -34), ...q(34, -36), 3 * k, X.black); D(...q(0, -28), 5 * k, X.gold); D(...q(0, -28), 2 * k, X.black); };
const bwing = (x, y, dir, r, open) => { for (let i = 0; i < 6; i++) { const an = -1.3 + i * 0.38 * open; petal(x, y, dir > 0 ? an : PI - an, r * (1 - i * 0.08) * (0.4 + 0.6 * open), r * 0.12, i % 2 ? C[2] : C[3], WHITE); } };
const hunter = d(
  () => { const f = so(0.02, IN + 0.08); const an = -2.4 + 3.6 * f; gone(0.45, 0.65, () => { swath((k) => at(-6, -6, -2.9 + 3.6 * k, 50), 11, max(0, f - 0.7), f, C[3], WHITE, X.black, 18); scythe(-6 + 18 * cos(an - 0.5), -6 + 18 * sin(an - 0.5), an + 0.6, 1); }); contact(IN, 2, -8, 12); chips(IN, 14, -0.4, 2.6, 82, [X.black, X.red, WHITE]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 88); gone(0.62, 0.84, () => swath((k) => at(0, -6, -2.8 + 5 * k, 60), 15, 0, so(0.04, IN + 0.1), X.black, X.red, C[2], 20)); scar(IN, -40, 40, 4); },
);
const kishin = d(
  () => { const f = si(0.02, IN); gone(0.55, 0.76, () => { scythe(-20 + 10 * f, 16 - 40 * f, -0.4 + 0.9 * f, 1.15); }); gone(0.5, 0.7, () => swath((k) => [14 * sin(k * 3), 30 - 80 * k], 10, 0, so(0.04, IN + 0.06), C[3], WHITE, X.black)); contact(IN, 4, -10, 12); burst(IN, 4, -10, 56, 10, C[3]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.64, 0.86, () => { column(0, 30, 86 * so(0, IN), [C[1], C[2], X.black]); }); shock(IN, 0, 20, 50, C[3], 5); },
);
const book = (x, y, k, rot) => { const q = (l, w) => [x + (cos(rot) * l - sin(rot) * w) * k, y + (sin(rot) * l + cos(rot) * w) * k]; P([q(-22, -15), q(22, -15), q(22, 15), q(-22, 15)], X.black); P([q(-19, -12), q(19, -12), q(19, 12), q(-19, 12)], X.wine); P([q(-19, 7), q(19, 7), q(19, 12), q(-19, 12)], X.bone); B(...q(-12, -12), ...q(-12, 7), 3 * k, X.gold); star(...q(4, -3), 7 * k, rot, X.gold, 5); };
// Soul's head takes the book: white spikes, a headband, shark teeth, the knot swelling out of the dent.
const soulHead = (x, y, k) => W(x, y, 1, 0, () => { for (let i = -3; i <= 3; i++) P([[i * 6 - 6, -6], [i * 10, -24 + abs(i) * 4], [i * 6 + 6, -6]], WHITE); E(0, 2, 17 + 5 * k, 15 - 5 * k, X.skin); R(-18 - 4 * k, -9 + 4 * k, 36 + 8 * k, 6, X.black); for (let i = -2; i <= 2; i++) D(i * 7, -6 + 4 * k, 1.6, X.steel); for (const q of [-1, 1]) { L(q * 9 - 3, 2, q * 9 + 3, 8, X.black); L(q * 9 + 3, 2, q * 9 - 3, 8, X.black); } for (let i = 0; i < 5; i++) P([[-10 + i * 4, 10], [-8 + i * 4, 14], [-6 + i * 4, 10]], WHITE); });
const chop = d(
  () => { const f = si(0, IN), b = so(IN, IN + 0.16); gone(0.72, 0.9, () => soulHead(0, -6, u < IN ? 0 : 1 - s(IN + 0.1, 0.6))); gone(0.55, 0.74, () => book(-6 * b, -68 + 48 * f - 16 * b, 1.25, 0.5 * (1 - f) - 0.3 * b)); contact(IN, 0, -10, 13); for (let i = 0; i < 4; i++) { const g = s(IN, IN + 0.3); if (g > 0 && g < 1) star(-34 + i * 22, -30 - 12 * sin(g * PI) - (i % 2) * 8, 7 * (1 - g * 0.6), g * 6, X.gold, 5); } },
  () => { hush(up(0, 0.06, 0.55, 0.82), 80); shock(IN, 0, -10, 62, X.gold, 6); gone(0.6, 0.8, () => { for (let i = 0; i < 6; i++) L(-24 + i * 9, -70, -24 + i * 9, -70 + 30 * so(0, IN), C[3]); }); cracks(IN, 5, 34); },
);
const grin = (x, y, r) => { if (r < 4) return; D(x, y, r, X.gold); D(x + r * 0.42, y - r * 0.3, r * 0.92, C[1]); D(x - r * 0.56, y - r * 0.16, r * 0.13, X.black); P([[x - r * 0.8, y + r * 0.2], [x - r * 0.2, y + r * 0.56], [x + r * 0.45, y + r * 0.6], [x - r * 0.1, y + r * 0.82], [x - r * 0.62, y + r * 0.62]], X.black); for (let i = 0; i < 4; i++) P([[x - r * 0.66 + i * r * 0.26, y + r * 0.3 + i * r * 0.09], [x - r * 0.56 + i * r * 0.26, y + r * 0.48 + i * r * 0.07], [x - r * 0.46 + i * r * 0.26, y + r * 0.36 + i * r * 0.09]], WHITE); };
const makaStar = ult("void_reaper", 6324, "Trăng lưỡi liềm cười ngoác, đôi cánh linh hồn bung ra quanh lưỡi hái, Kishin Hunter bổ đôi màn đêm",
  () => { hush(up(0, 0.2, 0.85, 1), 100, -16); F(1 - s(0.9, 1), () => { grin(2, -46, 22 * so(0, 0.3)); const o = so(0.25, 0.65); bwing(-32, -16, -1, 48, o); bwing(-24, -16, 1, 48, o); scythe(-28, -18, -0.5 + 0.2 * sin(u * 10), 1.1); }); },
  () => { hush(up(0, 0.08, 0.76, 0.96), 114); gone(0.72, 0.94, () => { const o = so(0, 0.25); bwing(-20, -14, -1, 96, o); bwing(20, -14, 1, 96, o); grin(0, -52, 24 * o); }); },
  () => { contact(HIT, 0, -8, 12); const f = so(0.3, 0.6); gone(0.7, 0.86, () => { const an = -2.9 + 3.9 * f; swath((k) => at(0, -8, -3.2 + 3.9 * k, 76), 18, max(0, f - 0.8), f, C[3], WHITE, X.black, 26); scythe(34 * cos(an - 0.5), -8 + 34 * sin(an - 0.5), an + 0.6, 1.7); }); contact(0.54, 0, -8, 15); burst(0.54, 0, -8, 98, 18, C[3], 4); shock(0.54, 0, -8, 94, X.red, 9); thrown(0.54, 26, 0, 6.3, 108, (x, y, i) => petal(x, y, i + u * 9, 10, 3.6, i % 2 ? X.black : C[3]), { y: -10 }); scar(0.54, -76, 76, 5); roll(0.54, 0, 10, 100, C[0], C[2]); },
);

// ---- dream_swordsman: the mirror, the thunder cannon and the black coffin
const pane = (x, y, an, k) => { const q = (l, w) => [x + (cos(an) * l - sin(an) * w) * k, y + (sin(an) * l + cos(an) * w) * k]; P([q(-12, -18), q(10, -20), q(13, 16), q(-9, 20)], C[1]); P([q(-9, -15), q(7, -17), q(10, 13), q(-7, 16)], X.ice); B(...q(-5, 9), ...q(6, -11), 2.4, WHITE); B(...q(1, 11), ...q(7, 0), 1.4, WHITE); };
const kyoka = d(
  () => { const f = si(0, IN); gone(0.3, 0.46, () => { for (const [dx, an] of [[-1, 0.9], [0, PI / 2], [1, 2.24]]) { const [x, y] = at(0, -6, an + PI, 70 * (1 - f) - 6); sword(x + dx * 6, y, an, 46, 5); } }); contact(IN, 0, -6, 11); thrown(IN, 14, 0, 6.3, 74, (x, y, i) => P([[x - 5, y + 3], [x + 1, y - 7], [x + 5, y + 2]], i % 2 ? X.ice : WHITE), { y: -6 }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 88); gone(0.62, 0.84, () => { const g = so(IN - 0.06, IN + 0.14); for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.5; pane(cos(an) * (22 + 36 * g), -10 + sin(an) * (14 + 30 * g), an * 0.5 + g, 0.9); } }); },
);
const raikoho = d(
  () => { const f = si(0, IN); if (u < IN) { D(-70 + 68 * f, -8, 14, C[3]); D(-70 + 68 * f, -8, 8, WHITE); } gone(0.45, 0.65, () => { if (u >= IN) D(0, -8, 12 + 16 * so(IN, IN + 0.1), X.gold, 1 - s(IN, 0.45)); Z(-84, -8, 0, -8, 9, 5, so(0, IN), X.gold); }); contact(IN, 0, -8, 13); burst(IN, 0, -8, 64, 12, X.gold); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 82); gone(0.55, 0.74, () => { if (u > IN - 0.04) for (let i = 0; i < 6; i++) Z(0, -8, ...at(0, -8, i * TAU / 6 + 0.3, 58), 8, i + 11, 1, X.gold); }); shock(IN, 0, -8, 62, X.gold, 6); },
);
const coffin = (g, H = 76, w = 26) => { if (g <= 0.02) return; const top = 26 - H * g; for (const d0 of [-1, 1]) { P([[d0 * (w + 8), 27], [d0 * (w + 4), top + 8], [d0 * (w - 12), top - 6], [d0 * (w - 8), top + 10], [d0 * (w - 4), 27]], X.black); L(d0 * (w + 4), top + 8, d0 * (w + 8), 27, C[3]); L(d0 * (w + 4), top + 8, d0 * (w - 12), top - 6, C[3]); } };
const lances = (t0, n, r) => { for (let i = 0; i < n; i++) { const an = i * TAU / n + 0.4, f = si(t0 + i * 0.012, t0 + 0.12 + i * 0.012); if (f <= 0) continue; const [x, y] = at(0, -8, an, r - (r - 14) * f); sword(x, y, an + PI, 30, 5); } };
const kurohitsugi = d(
  () => { gone(0.55, 0.76, () => { coffin(so(0, IN)); lances(0.1, 6, 60); }); contact(IN, 0, -8, 10); },
  () => { hush(up(0, 0.06, 0.62, 0.88), 88); gone(0.62, 0.84, () => { const g = so(0, IN); R(-24, 26 - 76 * g, 48, 76 * g, X.black); O(0, -12, 46 * g, 2.4, C[3]); }); shock(IN, 0, -8, 62, C[3], 5); },
);
const aizenFin = fin("dream_swordsman", 6325, "Quan tài đen dựng quanh mục tiêu, thương bóng tối đâm xuyên rồi cả khối vỡ tung",
  () => { hush(up(0, 0.08, 0.7, 0.94), 108); gone(0.58, 0.64, () => { const g = so(0, HIT); R(-32, 26 - 88 * g, 64, 88 * g, X.black); O(0, -16, 58 * g, 3, C[3]); }); },
  () => { gone(0.58, 0.64, () => { coffin(so(0, HIT), 92, 34); lances(0.2, 10, 84); }); contact(HIT, 0, -8, 12); contact(0.42, 0, -8, 10); contact(0.62, 0, -8, 16); burst(0.62, 0, -8, 82, 16, C[3], 4); shock(0.62, 0, -8, 90, C[3], 8); thrown(0.62, 24, 0, 6.3, 104, (x, y, i) => P([[x - 7, y + 4], [x - 1, y - 9], [x + 8, y + 2]], i % 3 ? X.black : C[2]), { y: -10 }); cracks(HIT, 8, 58); roll(0.62, 0, 10, 96, C[0], C[2]); },
);
const aizenStar = ult("dream_swordsman", 6326, "Lưỡi kiếm thủy nguyệt soi trăng gương, mười tấm gương vây kín rồi vỡ vụn, lộ ra một nhát kiếm thật",
  () => { hush(up(0, 0.2, 0.85, 1), 100, -16); F(1 - s(0.9, 1), () => { const g = so(0, 0.3); D(-10, -42, 24 * g, X.ice); D(-10, -42, 19 * g, WHITE); for (let i = 0; i < 4; i++) { const q = (u * 1.4 + i / 4) % 1; E(-10, 22, 10 + 50 * q, 2 + 7 * q, C[3], 1 - q); E(-10, 22, 7 + 46 * q, 1 + 5 * q, C[1], 1 - q); } sword(-28, 14, PI / 2, 62 * so(0.2, 0.5), 7); eye(12, -16, 14 * so(0.6, 0.75), 1, C[3]); }); },
  () => { hush(up(0, 0.08, 0.76, 0.96), 114); gone(0.72, 0.8, () => { for (let i = 0; i < 10; i++) { const an = i * TAU / 10 + u * 0.8, g = so(i * 0.015, 0.16 + i * 0.015); pane(cos(an) * 84 * g, -10 + sin(an) * 52 * g, an * 0.3, 1.5 * g); } }); },
  () => { contact(HIT, 0, -8, 12); contact(0.54, 0, -8, 16); thrown(0.54, 34, 0, 6.3, 116, (x, y, i) => P([[x - 8, y + 4], [x + 1, y - 11], [x + 8, y + 3]], i % 3 ? X.ice : WHITE), { y: -10 }); gone(0.72, 0.9, () => { const g = so(0.54, 0.64); swath((k) => [-112 + 224 * k, 34 - 80 * k], 14, 0, g, C[3], WHITE, X.black, 26); }); burst(0.54, 0, -8, 96, 16, C[3], 4); shock(0.54, 0, -8, 94, X.ice, 8); cracks(0.54, 9, 66); roll(0.54, 0, 10, 100, C[0], C[2]); },
);

// ---- electric_cat: Yoruichi's lightning steps and the thunder beast
const bolts = (n, r, t = 0, c = C[3], x = 0, y = -8) => { for (let i = 0; i < n; i++) Z(x, y, ...at(x, y, i * TAU / n + t, r), 9, i + 5 + Math.floor(u * 14), 1, c); };
const paw = (x, y, k) => { E(x, y + 3 * k, 10 * k, 8 * k, C[3]); for (const [dx, dy] of [[-10, -7], [-3.6, -12], [3.6, -12], [10, -7]]) D(x + dx * k, y + dy * k, 3.8 * k, C[3]); E(x, y + 3 * k, 5 * k, 4 * k, WHITE); };
const shunkoHit = d(
  () => { for (let i = 0; i < 5; i++) { const t = 0.04 + i * 0.05, x = [-10, 12, -4, 14, 2][i], y = [-22, -6, 8, -20, -8][i]; const g = s(t, t + 0.16); if (g > 0 && g < 1) F(1 - g * g, () => { paw(x, y, 0.9 + 0.5 * g); }); contact(t, x, y, 8); } bolts(5, 40 * so(0, IN), u * 6, X.gold); },
  () => { hush(up(0, 0.06, 0.58, 0.86), 86); gone(0.62, 0.84, () => { for (let i = 0; i < 3; i++) swath((k) => [-106 + 98 * k, -34 + i * 24 + 6 * sin(k * 9 - u * 30 + i)], 7, max(0, s(0.25, 0.55)), so(i * 0.03, IN), C[2], C[3], C[1]); shock(IN, 0, -8, 56, C[3], 5); }); },
);
const thunderCat = (x, y, k, jaw) => { const q = (l) => l.map(([px, py]) => [x + px * k, y + py * k]); P(q([[-18, -4], [-20, -26], [-7, -15], [6, -15], [19, -26], [18, -4], [12, 10], [0, 15], [-12, 10]]), C[1]); P(q([[-15, -5], [-17, -20], [-6, -12], [6, -12], [15, -20], [15, -5], [10, 7], [0, 11], [-10, 7]]), C[3]); for (const d0 of [-1, 1]) { P(q([[d0 * 3, -5], [d0 * 12, -9], [d0 * 10, -2]]), X.gold); B(x + d0 * 8 * k, y - 8 * k, x + d0 * 7.6 * k, y - 3 * k, 1.6 * k, X.black); for (let i = 0; i < 2; i++) L(x + d0 * 9 * k, y + (2 + i * 4) * k, x + d0 * 27 * k, y + (0 + i * 7) * k, WHITE); } P(q([[-5, 3], [5, 3], [3, 6 + 7 * jaw], [-3, 6 + 7 * jaw]]), X.black); for (const d0 of [-1, 1]) P(q([[d0 * 4, 3], [d0 * 2, 8], [d0 * 1, 3]]), WHITE); };
const raiju = d(
  () => { const f = si(0.02, IN); gone(0.55, 0.76, () => thunderCat(0, 30 - 70 * f, 1, 1 - s(IN, IN + 0.1))); if (u > 0.06) gone(0.45, 0.62, () => { Z(0, 30, -4, -44, 12, 3, so(0.06, IN), X.gold); Z(10, 30, 16, -30, 9, 8, so(0.08, IN), C[3]); }); contact(IN, 0, -10, 12); chips(IN, 14, -PI / 2, 4, 80, [X.gold, C[3], WHITE]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 86); gone(0.62, 0.84, () => { column(0, 24, 80 * so(0, IN), [C[1], C[2], C[3]]); }); shock(IN, 0, 20, 54, X.gold, 5); },
);
const heel = d(
  () => { const f = si(0, IN); gone(0.45, 0.65, () => { swath((k) => [-44 + 46 * k * f, -74 + 70 * k * k * f], 16, 0, 1, C[2], WHITE, X.black, 14); }); contact(IN, 2, -6, 13); gone(0.5, 0.68, () => { if (u > IN) bolts(7, 46 * so(IN, IN + 0.1), 0.2, X.gold, 0, -4); }); cracks(IN, 7, 44); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 82); shock(IN, 0, 18, 70, C[3], 7); gone(0.62, 0.84, () => { for (let i = 0; i < 7; i++) { const x = -48 + i * 16, g = so(IN, IN + 0.12); P([[x - 5, 26], [x, 26 - (10 + (i % 3) * 8) * g], [x + 5, 26]], C[2]); } }); roll(IN, 0, 6, 62, C[0], C[2]); },
);
const catStar = ult("electric_cat", 6327, "Sấm tụ thành đôi mắt mèo, linh thú Raiju bằng điện khổng lồ hiện ra, lao xuống cùng cột sét",
  () => { hush(up(0, 0.2, 0.85, 1), 100, -16); F(1 - s(0.9, 1), () => { bolts(6, 46 * so(0, 0.4), u * 4, C[2], -20, -20); thunderCat(-20, -28, 1.7 * so(0.25, 0.6), 0.3 * sin(u * 18)); for (let i = 0; i < 2; i++) paw(-56 + i * 72, -52 + i * 6, so(0.5 + i * 0.1, 0.65 + i * 0.1)); }); },
  () => { hush(up(0, 0.08, 0.76, 0.96), 114); gone(0.7, 0.92, () => { thunderCat(0, -36, 3 * so(0, 0.2), so(0.1, 0.3)); for (const d0 of [-1, 1]) for (let i = 0; i < 2; i++) Z(d0 * (44 + i * 34), -80, d0 * (38 + i * 30), 26, 16, i * 4 + d0 + Math.floor(u * 9), so(0.12 + i * 0.05, 0.3 + i * 0.05), i ? X.gold : C[3]); }); },
  () => { contact(HIT, 0, -8, 12); contact(0.54, 0, -8, 16); gone(0.64, 0.84, () => { if (u > 0.54) { column(0, 34, 110, [C[2], C[3], WHITE]); bolts(10, 82, u * 3, X.gold); } }); burst(0.54, 0, -8, 98, 18, X.gold, 4); shock(0.54, 0, 4, 96, C[3], 9); cracks(0.54, 10, 70); chips(0.54, 24, -PI / 2, 5.8, 110, [X.gold, C[3], WHITE]); roll(0.54, 0, 10, 100, C[0], C[2]); },
);

export const d4cPictures = {
  spirit_medium: { sutra, staff, barrier },
  shadow_summoner: { nue, toad, serpent },
  void_reaper: { hunter, kishin, chop },
  dream_swordsman: { kyoka, raikoho, kurohitsugi },
  electric_cat: { shunkoHit, raiju, heel },
};
export const spiritMediumFinish = mirokuFin;
export const spiritMediumStar1 = mirokuStar;
export const shadowSummonerStar1 = mahoStar;
export const voidReaperStar1 = makaStar;
export const dreamSwordsmanFinish = aizenFin;
export const dreamSwordsmanStar1 = aizenStar;
export const electricCatStar1 = catStar;
