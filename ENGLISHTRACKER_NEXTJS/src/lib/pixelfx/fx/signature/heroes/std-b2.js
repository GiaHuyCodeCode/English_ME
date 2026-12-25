// Wave 2 (heroes 16-30): blows that could not be told apart with the hero covered, redrawn from the hero's own mark.
// Every picture is drawn around the point of contact; the floor is y = 25 and the hero stands on the left.
import { u, C, h, X, s, so, si, up, at, B, L, D, E, O, S as P, G, W, F, Z, move, glint, sin, cos, PI, min, max, TAU, WHITE } from "./_kit.js";
import { HIT, contact, hush, roll, scar, swath, thrown } from "./_blow.js";
import { IN, chips, gone, eye, slabs } from "./_lead.js";
import { d, shock } from "./std-d3-kit.js";

const pic = (name, seed, is, tell, back, front) => move(name, { is, d: 1.15, tell, back, front }, seed);

// ---- infinity_sorcerer: the blue that pulls, the red that pushes, the purple they make
/** Two raised fingers in a black sleeve. */
const twoFingers = (x, y, k) => W(x, y, k, 0, () => { B(-22, 10, -5, 4, 13, X.black); B(-22, 10, -5, 4, 8, X.iron); D(0, 2, 8, X.black); D(0, 2, 6, X.skin); for (const dx of [-2, 4]) { B(dx, 0, dx + 3, -18, 6, X.black); B(dx, 0, dx + 3, -17, 3.6, X.skin); } });
const sphere = (x, y, r, body, lit, spin, arms = 4) => { if (r < 2) return; D(x, y, r + 3, X.black); D(x, y, r, body); for (let i = 0; i < arms; i++) swath((k) => at(x, y, spin + i * TAU / arms + k * 2.4, r * (0.95 - 0.6 * k)), r * 0.2, 0, 1, lit, WHITE, body, 9); D(x, y, r * 0.24, WHITE); };
const sixEyes = (t) => { for (const dx of [-17, 17]) eye(dx - 40, -52, 12, so(t, t + 0.1) * (1 - s(0.84, 0.95)), X.ice, WHITE, X.black); };
export const infinitySorcererStar2 = pic("infinity_sorcerer star 2", 7301, "Gojo giơ hai ngón, cầu xanh bay từ tay tới quái rồi hút đá, sàn và cả không khí vào tâm thành một điểm",
  () => { hush(up(0, 0.2, 0.85, 1), 80); F(1 - s(0.9, 1), () => { twoFingers(-60, -2, 1.3); sphere(-54, -32, 3 + 9 * so(0.2, 0.7), X.blue, X.ice, u * 16); sixEyes(0.15); }); },
  () => { hush(up(0, 0.08, 0.7, 0.92), 104); const g = so(HIT, 0.34) * (1 - si(0.7, 0.86)); if (g > 0.02) { for (let i = 0; i < 6; i++) swath((k) => { const [x, y] = at(0, 0, u * 9 + i * TAU / 6 + k * 2.6, (84 - 62 * k) * g); return [x, -4 + y * 0.72]; }, 9, 0, 1, i % 2 ? X.blue : C[2], X.ice, C[1], 12); } },
  () => { const f = si(0.02, HIT + 0.05), x = -74 + 74 * f; if (u < 0.34) twoFingers(-76, 4, 1); if (u < 0.78) { const r = u < HIT + 0.05 ? 10 : 22 * (1 - 0.55 * si(0.62, 0.78)); sphere(x, -6, r, X.blue, X.ice, -u * 20, 3); O(x, -6, r + 8, 1.6, X.ice); }
    for (let i = 0; i < 18; i++) { const t = 0.2 + h(i) * 0.3, k = si(t, t + 0.22); if (k <= 0 || k >= 1) continue; const an = h(i + 9) * TAU + u * 6, rr = 96 * (1 - k) + 18; W(cos(an) * rr, min(24, -6 + sin(an) * rr * 0.7), 1, an * 3, () => P([[-5, -2], [1, -5], [6, 1], [-1, 5]], i % 3 ? X.steel : X.iron)); }
    contact(0.74, 0, -6, 14); shock(0.76, 0, -6, 66, X.ice, 6); chips(0.78, 18, 0, 6.3, 82, [X.blue, X.ice, X.steel]); });
export const infinitySorcererStar3 = pic("infinity_sorcerer star 3", 7302, "Cầu xanh và cầu đỏ xoay hai bên tay, chập lại thành cầu tím rồi bắn đi, xóa một rãnh trống xuyên qua quái",
  () => { hush(up(0, 0.2, 0.85, 1), 84); F(1 - s(0.9, 1), () => { const m = si(0.45, 0.85), r = 34 * (1 - m); twoFingers(-52, 8, 1.2); if (m < 1) { sphere(-44 - r * cos(u * 8), -26 - r * 0.5 * sin(u * 8), 9, X.blue, X.ice, u * 18); sphere(-44 + r * cos(u * 8), -26 + r * 0.5 * sin(u * 8), 9, X.red, X.pink, -u * 18); } else sphere(-44, -26, 16, X.purple, X.pink, u * 24); sixEyes(0.2); }); },
  () => { hush(up(0, 0.08, 0.7, 0.92), 100); const x = -72 + 72 * si(0.1, HIT + 0.1) + 120 * s(0.46, 0.68), x1 = min(84, x), shut = si(0.72, 0.9); if (u > 0.1 && shut < 1) { const H = 22 * (1 - shut); P([[-80, -6 - H * 0.5], [x1, -6 - H - 3], [x1, -6 + H + 3], [-80, -6 + H * 0.5]], X.purple); P([[-80, -6 - H * 0.35], [x1, -6 - H], [x1, -6 + H], [-80, -6 + H * 0.35]], X.black); for (let i = 0; i < 10; i++) L(-70 + i * 14, -6 + H * (h(i) - 0.5), -60 + i * 14, -6 + H * (h(i) - 0.5), i % 2 ? X.pink : X.blue); } },
  () => { const x = -72 + 72 * si(0.1, HIT + 0.1) + 120 * s(0.46, 0.68); if (u < 0.1) { sphere(-78, -16, 8, X.blue, X.ice, u * 30); sphere(-66, 4, 8, X.red, X.pink, -u * 30); } else if (x < 112) { sphere(x, -6, 24, X.purple, X.pink, u * 26); O(x, -6, 28, 2, x < 0 ? X.pink : WHITE); for (let i = 0; i < 3; i++) Z(x, -6, ...at(x, -6, u * 14 + i * 2.1, 40), 7, i, 1, X.pink); }
    contact(HIT + 0.1, 0, -6, 13); shock(0.47, 0, -6, 70, X.pink, 6); if (u > 0.48) gone(0.78, 0.94, () => { scar(0.48, -70, 82, 6); }); chips(0.5, 18, 0, 2, 100, [X.purple, X.pink, X.steel]); });

// ---- steel_alchemist: clap, blue lightning, the steel arm
const steelHand = (x, y, k, flip) => W(x, y, k, 0, () => { B(-24, 6, -6, 0, 12, X.black); B(-24, 6, -6, 0, 8, flip ? X.red : X.steel); P([[-8, -9], [4, -11], [12, -3], [10, 6], [-6, 9]], X.black); P([[-6, -7], [3, -9], [9, -3], [8, 4], [-5, 7]], flip ? X.skin : X.steel); if (!flip) for (let i = 0; i < 3; i++) L(-3, -5 + i * 4, 8, -5 + i * 4, X.iron); }, 1, flip);
const clap = (x, y, t0) => { const f = so(t0, t0 + 0.09); if (u > t0 + 0.22) return; steelHand(x - 24 + 16 * f, y, 1, false); steelHand(x + 24 - 16 * f, y, 1, true); if (f >= 1) { O(x, y, 8 + 70 * (u - t0 - 0.09), 2, X.ice); for (let i = 0; i < 6; i++) Z(x, y, ...at(x, y, i * PI / 3 + 0.2, 26), 6, i + Math.floor(u * 24), 1, C[2]); } };
const blueArcs = (x0, x1, y, k) => { for (let i = 0; i < k; i++) { const a0 = x0 + (x1 - x0) * h(i + Math.floor(u * 20)), a1 = a0 + 16; Z(a0, y, a1, y - 14 - 12 * h(i + 3), 6, i + Math.floor(u * 22), 1, X.blue); } };
/** A forearm of steel plates ending in a long blade that points along +x. */
const automail = (x, y, an, k, grow) => W(x, y, k, an, () => { B(-34, 0, -4, 0, 15, X.black); B(-34, 0, -4, 0, 11, X.iron); for (let i = 0; i < 4; i++) L(-30 + i * 7, -5, -30 + i * 7, 5, X.black); D(-2, 0, 8, X.black); D(-2, 0, 6, X.steel); const l = 8 + 40 * grow; P([[-18, -5], [l * 0.6, -13], [l + 5, -10], [l * 0.6, -3], [-18, -2]], X.black); P([[-16, -5], [l * 0.6, -11], [l, -9.5], [l * 0.6, -5], [-16, -3]], X.bone); L(-12, -5, l, -9.5, WHITE); });
const blade = d(
  () => { const f = si(0.02, IN); gone(0.52, 0.7, () => automail(-52 + 40 * f, -2 - 6 * f, 0.5 - 0.9 * so(IN - 0.06, IN + 0.1), 1.15, so(0, 0.1))); contact(IN, 0, -10, 9); if (u > IN) gone(0.56, 0.8, () => swath((k) => at(-14, 2, -2 + 2.4 * k, 40), 7, max(0, s(IN, 0.55) - 0.3), so(IN - 0.04, IN + 0.08), X.bone, WHITE, X.iron, 16)); chips(IN, 10, -0.4, 2, 70, [X.steel, X.blue, WHITE]); },
  () => { hush(up(0, 0.06, 0.55, 0.82), 76); gone(0.5, 0.7, () => { blueArcs(-66, -20, 24, 5); E(-44, 25, 22, 4, X.blue, 0.8); }); },
);
export const steelAlchemistStar2 = pic("steel_alchemist star 2", 7303, "Vỗ tay thép với tay người, sét luyện kim lam bọc cánh tay, cổ tay thép mọc thành đại đao chém xuyên quái",
  () => { hush(up(0, 0.2, 0.85, 1), 80); F(1 - s(0.9, 1), () => { clap(-30, -20, 0.05); if (u > 0.3) { automail(-44, -8, -0.5, 1.5, so(0.3, 0.8)); blueArcs(-70, -10, 8, 4); } }); },
  () => { hush(up(0, 0.08, 0.66, 0.9), 100); gone(0.62, 0.84, () => { E(-48, 25, 40 * so(0, 0.2), 6, X.blue, 0.7); blueArcs(-90, 30, 24, 7); }); },
  () => { const f = si(0.04, HIT + 0.06), sw = so(HIT, HIT + 0.14); gone(0.62, 0.82, () => automail(-58 + 32 * f, -12, -1.3 + 1.7 * sw, 1.75, 1)); contact(HIT + 0.06, 0, -10, 13); gone(0.66, 0.88, () => swath((k) => at(-24, -8, -1.7 + 2.3 * k, 70), 13, max(0, s(HIT + 0.08, 0.6) - 0.2), sw, X.bone, WHITE, X.blue, 20)); shock(HIT + 0.06, 0, -8, 54, X.ice, 5); chips(HIT + 0.06, 18, -0.3, 2.4, 92, [X.steel, X.blue, WHITE]); scar(0.3, -30, 44, 4); });
const rockSpike = (x, ht, w, lean = 0) => { if (ht < 2) return; P([[x - w - 2, 26], [x + lean, 24 - ht], [x + w + 2, 26]], X.black); P([[x - w, 26], [x + lean, 27 - ht], [x + w, 26]], X.steel); P([[x, 26], [x + lean, 27 - ht], [x + w, 26]], X.iron); };
export const steelAlchemistStar3 = pic("steel_alchemist star 3", 7304, "Vỗ tay rồi áp xuống sàn: sét luyện kim lam chạy dọc nền tới quái, hàng gai đá mọc nối nhau thành rừng nhọn",
  () => { hush(up(0, 0.2, 0.85, 1), 80); F(1 - s(0.9, 1), () => { clap(-44, -18, 0.08); if (u > 0.4) { steelHand(-52, 16, 1.3, false); steelHand(-30, 16, 1.3, true); blueArcs(-66, -14, 24, 5); } }); },
  () => { hush(up(0, 0.08, 0.68, 0.92), 100); gone(0.74, 0.94, () => { for (let i = 0; i < 7; i++) { const x = -26 + i * 15 - (i > 3 ? 4 : 0), t = 0.1 + i * 0.03; rockSpike(x + 6, (30 + 9 * i) * so(t + 0.08, t + 0.16), 7, 6); } }); },
  () => { gone(0.6, 0.82, () => { const g = so(0, 0.2), x1 = -76 + 110 * g; Z(-76, 24, x1, 24, 8, Math.floor(u * 24), 1, X.blue); Z(-76, 22, x1, 22, 10, 5 + Math.floor(u * 24), 1, C[2]); blueArcs(-70, x1, 24, 6); }); gone(0.74, 0.94, () => { for (let i = 0; i < 8; i++) { const t = 0.06 + i * 0.028; rockSpike(-62 + i * 15, (10 + (i % 3) * 4 + i * 1.6) * so(t, t + 0.07), 6, 4); } }); contact(HIT + 0.08, 0, 4, 11); chips(HIT + 0.08, 16, -PI / 2, 2, 84, [X.steel, X.iron, X.blue]); roll(HIT, 0, 8, 80, C[1], X.steel); });

// ---- moon_sailor: the tiara thrown as a disc
const tiara = (x, y, r, spin) => { E(x, y, r + 3, r * 0.5 + 3, X.black); E(x, y, r, r * 0.5, X.gold); E(x, y, r * 0.62, r * 0.26, X.black); E(x, y, r * 0.48, r * 0.18, X.gold, 0.5); D(x + cos(spin) * r * 0.8, y + sin(spin) * r * 0.4, r * 0.2, X.red); for (let i = 0; i < 3; i++) glint(x + cos(spin + i * 2.1) * r, y + sin(spin + i * 2.1) * r * 0.5, 4); };
const flight = (k) => [-84 + 110 * sin(PI * min(1, k * 0.9)) - 20 * max(0, k - 0.6), -10 - 24 * sin(TAU * k)];
const tiaraThrow = d(
  () => { const k = so(0, 0.75); gone(0.74, 0.9, () => { const [x, y] = flight(k); swath((j) => flight(max(0, k - 0.22 + 0.22 * j)), 7, 0, 1, X.gold, WHITE, X.orange, 12); tiara(x, y, 17, u * 40); }); contact(IN, 0, -10, 10); if (u > IN) gone(0.5, 0.74, () => { for (let i = 0; i < 6; i++) glint(...at(0, -8, i * TAU / 6 + u * 3, 18 + 40 * s(IN, 0.7)), 5, X.gold); }); chips(IN, 10, -PI / 2, 4, 66, [X.gold, X.pink, WHITE]); },
  () => { hush(up(0, 0.08, 0.6, 0.86), 76); if (u > IN) gone(0.6, 0.86, () => O(0, -8, 14 + 34 * so(IN, 0.6), 3, X.gold)); },
);

// ---- godspeed_kid: two heavy yo-yos on lightning strings
const yoyo = (x, y, r, spin) => { D(x, y, r + 3, X.black); D(x, y, r, X.iron); D(x, y, r * 0.68, X.ice); D(x, y, r * 0.5, X.blue); for (let i = 0; i < 3; i++) B(x, y, ...at(x, y, spin + i * TAU / 3, r * 0.6), 2.4, WHITE); D(x, y, 2.4, X.black); };
const yoyoWhip = d(
  () => { for (const [i, sg] of [[0, -1], [1, 1]]) { const t = i * 0.08, f = si(t, t + IN), rec = so(0.5, 0.74), x = -70 + 68 * f - 66 * rec, y = -6 + sg * 30 * sin(PI * f) + sg * 6; gone(0.7, 0.86, () => { Z(-76, -6 + sg * 4, x, y, 7, i + Math.floor(u * 24), 1, X.blue); yoyo(x, y, 10, u * 34 * sg); }); contact(t + IN, -2, -6 + sg * 8, 8); chips(t + IN, 8, sg * 0.9 - PI / 2, 1.6, 70, [X.ice, X.blue, WHITE]); } },
  () => { hush(up(0, 0.08, 0.6, 0.86), 74); if (u > IN) gone(0.56, 0.82, () => { for (let i = 0; i < 7; i++) Z(0, -6, ...at(0, -6, i * TAU / 7 + Math.floor(u * 18), 40), 9, i, 1, X.blue); }); },
);
/** A boy's head of white hair standing on end, with his clawed hand. */
const spiky = (x, y, k, al = 1) => F(al, () => W(x, y, k, 0, () => { const hair = []; for (let i = 0; i <= 12; i++) hair.push(at(0, -4, -PI - 0.3 + i * (PI + 0.6) / 12, i % 2 ? 22 + 4 * sin(u * 30 + i) : 11)); P(hair, X.black); P(hair.map(([a0, b]) => [a0 * 0.86, b * 0.86 - 1]), WHITE); D(0, 2, 9, X.skin); for (const dx of [-4, 4]) { L(dx - 2, 1, dx + 2, 2, X.blue); } P([[-9, 10], [9, 10], [13, 30], [-13, 30]], X.blue); P([[-5, 10], [5, 10], [0, 18]], WHITE); }));
const claw = (x, y, an, k) => W(x, y, k, an, () => { B(-20, 0, -4, 0, 9, X.black); B(-20, 0, -4, 0, 5.4, X.skin); D(0, 0, 7, X.black); D(0, 0, 5.4, X.skin); for (let i = -2; i <= 2; i++) { P([[3, i * 3 - 2], [17, i * 5], [3, i * 3 + 2]], X.black); P([[4, i * 3 - 1], [14, i * 4.6], [4, i * 3 + 1]], X.ice); } });
export const godspeedKidStar3 = pic("godspeed_kid star 3", 7305, "Tóc trắng dựng đứng vì điện, những tàn ảnh bước không tiếng vây quái rồi vuốt nhọn cào từ bốn phía",
  () => { hush(up(0, 0.2, 0.85, 1), 84); F(1 - s(0.9, 1), () => { spiky(-48, -22, 1.5); for (let i = 0; i < 5; i++) Z(-48, -30, ...at(-48, -26, -PI + i * PI / 4, 44), 8, i + Math.floor(u * 22), so(0.1, 0.6), X.blue); }); },
  () => { hush(up(0, 0.08, 0.7, 0.92), 104); gone(0.68, 0.88, () => { [[-62, -10], [52, -16], [-34, -48], [30, -46]].forEach(([x, y], i) => { const t = 0.02 + i * 0.07; if (u > t) spiky(x, y, 0.9, 0.85 - 0.45 * s(t + 0.1, t + 0.4)); }); }); },
  () => { [[-30, -30, 0.7], [28, -26, 2.5], [-28, 12, -0.6], [30, 10, -2.6]].forEach(([x, y, an], i) => { const t = 0.12 + i * 0.09, f = si(t, t + 0.08); if (f > 0 && u < t + 0.2) claw(x * (1.5 - 0.7 * f), -6 + (y + 6) * (1.5 - 0.7 * f), an, 1.1); contact(t + 0.08, 0, -8, 8); if (u > t + 0.08) gone(0.66, 0.86, () => { for (let j = -1; j <= 1; j++) Z(x * 0.7 - j * 4, y * 0.7 - 6 + j * 5, -x * 0.5 - j * 4, -y * 0.3 - 6 + j * 5, 3, j + i, 1, j ? X.blue : X.ice); }); }); shock(0.5, 0, -8, 62, X.ice, 5); chips(0.5, 18, 0, 6.3, 90, [X.ice, X.blue, WHITE]); });
export const godspeedKidStar4 = pic("godspeed_kid star 4", 7306, "Killua nhảy lên cao, tay vuốt giơ trời, cả cột sét trắng xanh Narukami giáng xuống qua người cậu vào quái",
  () => { hush(up(0, 0.2, 0.85, 1), 92); F(1 - s(0.9, 1), () => { const j = so(0.1, 0.6); spiky(-36, -4 - 34 * j, 1.5); claw(-14, -20 - 34 * j, -1.3, 1.4); for (let i = 0; i < 6; i++) Z(-14, -34 - 34 * j, ...at(-14, -34 - 34 * j, i * PI / 3, 30), 7, i + Math.floor(u * 22), so(0.3, 0.8), X.blue); }); },
  () => { hush(up(0, 0.08, 0.7, 0.94), 110); gone(0.7, 0.9, () => { E(0, 25, 70 * so(HIT, 0.34), 8, X.blue, 0.8); }); },
  () => { gone(0.56, 0.76, () => { spiky(-30, -56, 1.1); claw(-12, -62, 0.6, 1.1); }); const g = so(HIT - 0.05, HIT + 0.03); if (g > 0 && u < 0.66) { const w = 1 - s(0.4, 0.66); for (let i = -1; i <= 1; i++) { Z(-12 + i * 6, -62, i * 12, -62 + 86 * g, 13, i + 2 + Math.floor(u * 26), 1, i ? X.blue : X.ice); } B(-8, -60, 0, -60 + 82 * g, 9 * w, X.blue); B(-8, -60, 0, -60 + 82 * g, 4 * w, WHITE); } contact(HIT, 0, 0, 13); if (u > HIT) gone(0.68, 0.9, () => { for (let i = 0; i < 8; i++) { const sd = i % 2 ? 1 : -1; Z(0, 23, sd * (26 + i * 8) * so(HIT, 0.4), 24 - 3 * (i % 3), 6, i + Math.floor(u * 20), 1, i % 3 ? X.blue : X.ice); } }); shock(HIT, 0, 0, 70, X.ice, 6); chips(HIT, 20, -PI / 2, 3, 96, [X.ice, X.blue, WHITE]); });

// ---- storm_avenger: the chirping lightning in the hand and along the blade
/** A thousand birds: little forked wings flickering round the point. */
const birds = (x, y, r, n) => { for (let i = 0; i < n; i++) { const k = Math.floor(u * 24) + i * 7, [bx, by] = at(x, y, h(k) * TAU, r * (0.45 + 0.6 * h(k + 3))), w = 4 + 3 * h(k + 5); L(bx - w, by - w * 0.7, bx, by, WHITE); L(bx, by, bx + w, by - w * 0.7, X.ice); } };
const chidori = d(
  () => { const f = si(0.02, IN), x = -66 + 58 * f; gone(0.62, 0.8, () => { claw(x - 8, -2, -0.1, 1.2); D(x + 6, -5, 8 + 2 * sin(u * 40), C[2]); D(x + 6, -5, 5, WHITE); for (let i = 0; i < 7; i++) Z(x + 6, -5, ...at(x + 6, -5, i * TAU / 7 + Math.floor(u * 22), 22), 7, i + Math.floor(u * 24), 1, i % 2 ? X.ice : C[2]); birds(x + 6, -5, 26, 8); }); contact(IN, 0, -8, 10); chips(IN, 12, 0, 5, 74, [X.ice, WHITE, C[2]]); },
  () => { hush(up(0, 0.06, 0.6, 0.84), 82); gone(0.56, 0.76, () => { Z(-86, 22, -20, 4, 9, Math.floor(u * 22), so(0, IN), C[2]); Z(-80, 24, -30, 16, 7, 3 + Math.floor(u * 22), so(0, IN), X.ice); }); if (u > IN) gone(0.56, 0.82, () => birds(0, -8, 44, 10)); },
);
const chidoriSword = d(
  () => { const f = so(IN - 0.12, IN + 0.04), an = -1.5 + 2.1 * f; gone(0.56, 0.76, () => W(-24, -4, 1, an, () => { B(-22, 0, -8, 0, 6, X.black); B(-6, -6, -6, 6, 4, X.iron); P([[-5, -3.4], [50, -2.4], [58, 0], [-5, 2]], X.black); P([[-4, -2], [50, -1], [55, 0], [-4, 1]], X.bone); for (let i = 0; i < 3; i++) Z(-2, 0, 56, 0, 8, i + Math.floor(u * 26), 1, i ? C[2] : X.ice); birds(36, 0, 16, 5); })); contact(IN, 0, -10, 9); if (u > IN) gone(0.56, 0.8, () => { swath((k) => at(-22, -4, -1.3 + 1.8 * k, 52), 5, max(0, s(IN, 0.6) - 0.3), so(IN - 0.06, IN + 0.06), X.ice, WHITE, C[2], 16); for (let i = 0; i < 4; i++) Z(0, -8, ...at(0, -8, i * PI / 2 + 0.6, 38), 8, i + Math.floor(u * 20), 1, C[2]); }); chips(IN, 10, 0.3, 2, 70, [X.ice, WHITE, C[2]]); },
  () => { hush(up(0, 0.06, 0.6, 0.84), 78); },
);

// ---- pegasus_knight: the thirteen stars of Pegasus and the rain of fists
const STARS = [[-66, -20], [-52, -38], [-34, -34], [-20, -46], [-2, -38], [-8, -60], [14, -66], [30, -52], [52, -58], [34, -30], [50, -16], [14, -12], [-16, -16]];
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [4, 7], [7, 8], [4, 9], [9, 10], [9, 11], [11, 12], [12, 2]];
const meteor = d(
  () => { for (let i = 0; i < 11; i++) { const t = 0.04 + i * 0.045, f = si(t, t + 0.14), y = -34 + 52 * h(i + 2); if (f <= 0 || u > t + 0.2) continue; const x = -92 + 90 * f, yy = y - 14 * (1 - f); B(x - 40 * f, yy - 6, x - 6, yy, 4.4, i % 2 ? X.blue : C[2]); L(x - 30 * f, yy - 4, x - 6, yy, WHITE); D(x, yy, 7.4, X.black); D(x, yy, 6, X.skin); for (let j = 0; j < 3; j++) L(x + 2, yy - 4 + j * 3.4, x + 6, yy - 4 + j * 3.4, X.black); glint(x - 40 * f, yy - 6, 5); if (f >= 1) O(2, y, 4 + 60 * (u - t - 0.14), 1.6, WHITE); } contact(IN, 0, -8, 9); chips(0.4, 14, 0, 2.4, 80, [X.blue, X.gold, WHITE]); },
  () => { hush(up(0, 0.06, 0.66, 0.9), 88); gone(0.66, 0.86, () => { for (const [a0, b] of LINKS) if (u > 0.04 + b * 0.012) L(...STARS[a0], ...STARS[b], X.ice); STARS.forEach(([x, y], i) => { if (u > 0.02 + i * 0.012) { D(x, y, 2.6, WHITE); glint(x, y, 5 + 2 * sin(u * 20 + i), X.gold); } }); }); },
);

// ---- shadow_summoner: divine dogs from the pool, the elephant's flood
const pool = (x, rx) => { E(x, 25, rx + 3, rx * 0.22 + 2, X.purple); E(x, 25, rx, rx * 0.2, X.black); };
const hound = (x, y, k, body, flip) => W(x, y, k, 0, () => { P([[-22, -2], [-10, -12], [2, -10], [8, -22], [12, -12], [17, -22], [18, -10], [28, -5], [28, -1], [16, 0], [27, 5], [24, 8], [8, 6], [10, 18], [4, 18], [0, 8], [-10, 8], [-14, 18], [-20, 18], [-16, 4], [-30, -8]], body === WHITE ? X.iron : X.purple); P([[-20, -2], [-9, -10], [3, -8], [8, -19], [12, -9], [16, -19], [16, -8], [26, -4], [14, -2], [25, 5], [7, 4], [-12, 6], [-28, -7]], body); D(16, -7, 2.2, X.red); for (let i = 0; i < 3; i++) P([[17 + i * 3, -1], [18.5 + i * 3, 3], [20 + i * 3, -1]], WHITE); }, 1, flip);
const dogs = d(
  () => { const f = si(0.04, IN); gone(0.56, 0.78, () => { hound(-58 + 36 * f, 6 - 18 * sin(f * PI * 0.8), 1.05, WHITE, false); hound(56 - 34 * f, 6 - 18 * sin(f * PI * 0.8), 1.05, X.black, true); }); contact(IN, 0, -8, 10); if (u > IN) gone(0.52, 0.74, () => { for (let i = 0; i < 4; i++) for (const sg of [-1, 1]) P([[-12 + i * 8, -8 + sg * 14], [-8 + i * 8, -8 + sg * 4], [-4 + i * 8, -8 + sg * 14]], WHITE); }); chips(IN, 10, -PI / 2, 4, 62, [X.purple, X.black, WHITE]); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 80); gone(0.66, 0.9, () => { pool(-52, 26 * so(0, 0.12)); pool(50, 26 * so(0, 0.12)); }); },
);
const elephant = d(
  () => { gone(0.66, 0.86, () => W(-54, -6 + 30 * (1 - so(0, 0.16)), 1, 0, () => { for (const [dx, c] of [[-16, X.purple], [14, X.purple]]) { E(dx, -8, 13, 17, X.black); E(dx, -8, 10, 14, c); } D(0, -10, 17, X.black); D(0, -10, 14.5, X.iron); for (const dx of [-7, 7]) { D(dx, -13, 3, WHITE); D(dx + 1, -13, 1.4, X.black); P([[dx - 2, -2], [dx + 2, -2], [dx * 1.9, 10]], X.bone); } swath((k) => [2 + 24 * k, -8 + 20 * sin(PI * k * 0.9) - 6 * k], 6, 0, 1, X.iron, X.steel, X.black, 10); })); const g = so(IN - 0.1, IN); if (g > 0 && u < 0.72) gone(0.56, 0.72, () => { for (const [w, c] of [[13, X.blue], [8, X.ice], [2.6, WHITE]]) { let p0 = [-28, -8]; for (let i = 1; i <= 9; i++) { const k = i / 9 * g, q = [-28 + 40 * k, -8 - 10 * sin(PI * k) + 2.4 * sin(u * 50 + i)]; B(...p0, ...q, w * (0.6 + k * 0.5), c); p0 = q; } } }); contact(IN, 0, -8, 9); thrown(IN, 16, -0.2, 2.6, 84, (x, y, i, k) => D(x, y, 3.4 * (1 - k) + 0.6, i % 2 ? X.blue : X.ice), { y: -6 }); },
  () => { hush(up(0, 0.06, 0.6, 0.86), 82); gone(0.66, 0.9, () => { pool(-54, 34 * so(0, 0.12)); if (u > IN) E(4, 26, 50 * so(IN, 0.55), 5, X.blue, 0.8); }); },
);

// ---- chain_hunter: the scythe whirled on the red stitched thread
const jason = (x, y, an, k) => W(x, y, k, an, () => { B(0, 20, 0, -18, 6, X.black); B(0, 20, 0, -18, 3.4, X.brown); P([[-2, -22], [16, -32], [34, -26], [46, -8], [31, -17], [16, -19], [0, -12]], X.black); P([[0, -20], [16, -28], [32, -23], [41, -12], [30, -20], [15, -22], [1, -15]], X.steel); L(2, -18, 30, -22, WHITE); D(0, -17, 3.4, X.red); });
const thread = (x0, y0, x1, y1) => { L(x0, y0, x1, y1, X.red); B(x0, y0, x1, y1, 1.8, X.red); const l = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l, ny = (x1 - x0) / l; for (let i = 1; i < l / 10; i++) { const k = i * 10 / l, x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k; L(x - nx * 4, y - ny * 4, x + nx * 4, y + ny * 4, X.red); } };
export const chainHunterStar3 = pic("chain_hunter star 3", 7307, "Lưỡi hái 13 Jason buộc chỉ đỏ quay tít trên tay rồi phóng đi, xoáy cắt quái và để lại đường khâu rách toạc",
  () => { hush(up(0, 0.2, 0.85, 1), 84); F(1 - s(0.9, 1), () => { const an = u * u * 40; thread(-46, -12, -46 + 30 * cos(an), -12 + 30 * sin(an)); jason(-46 + 30 * cos(an), -12 + 30 * sin(an), an * 1.4, 0.9); swath((k) => at(-46, -12, an - 2.4 + 2.4 * k, 40), 6, 0, 1, X.wine, X.red, X.black, 14); D(-46, -12, 5, X.skin); }); },
  () => { hush(up(0, 0.08, 0.7, 0.92), 100); if (u > 0.44) gone(0.76, 0.94, () => { thread(-52, -46, -52 + 104 * so(0.44, 0.52), -46 + 74 * so(0.44, 0.52)); thread(52, -46, 52 - 104 * so(0.5, 0.58), -46 + 74 * so(0.5, 0.58)); }); },
  () => { const f = si(0.04, HIT + 0.06), back = si(0.52, 0.76), x = -70 + 70 * f - 74 * back, an = u * 34; gone(0.76, 0.9, () => { thread(-78, -6, x, -8); swath((k) => at(x, -8, an - 3 + 3 * k, 36), 8, 0, 1, X.wine, X.red, X.black, 16); jason(x, -8, an, 1.3); }); contact(HIT + 0.06, 0, -8, 11); contact(0.44, 0, -8, 9); shock(0.44, 0, -8, 56, X.red, 5); chips(HIT + 0.06, 20, 0, 6.3, 92, [X.red, X.steel, WHITE]); });

// ---- frost_flame: ice from one side, fire from the other
const floe = (x, ht, w) => { if (ht < 2) return; P([[x - w - 2, 26], [x + 3, 23 - ht], [x + w + 2, 26]], X.blue); P([[x - w, 26], [x + 3, 26 - ht], [x + w, 26]], X.ice); P([[x - 1, 26], [x + 3, 28 - ht], [x + w * 0.5, 26]], WHITE); };
const blaze2 = (x, ht, w) => { if (ht < 2) return; for (const [c, k] of [[X.red, 1], [X.orange, 0.7], [X.gold, 0.4]]) P([[x - w * k, 26], [x - w * k * 0.5 + 3 * sin(u * 30 + x), 26 - ht * k * 0.6], [x + 4 * sin(u * 23 + x), 26 - ht * k], [x + w * k * 0.8, 26 - ht * k * 0.45], [x + w * k, 26]], c); };
export const frostFlameStar2 = pic("frost_flame star 2", 7308, "Đường băng trườn từ chân phải tạo băng sơn bên trái quái, tay trái phóng tường lửa bên phải, hai nửa gặp nhau nổ hơi nước",
  () => { hush(up(0, 0.2, 0.85, 1), 82); F(1 - s(0.9, 1), () => { const g = so(0, 0.6); for (let i = 0; i < 4; i++) { floe(-58 + i * 8, (20 + i * 6) * g, 6); blaze2(-18 + i * 9, (38 - i * 5) * g, 7); } }); },
  () => { hush(up(0, 0.08, 0.7, 0.92), 100); gone(0.68, 0.9, () => { for (let i = 0; i < 6; i++) { const t = 0.04 + i * 0.028; floe(-66 + i * 11, (14 + i * 9) * so(t, t + 0.07), 7); blaze2(66 - i * 11, (14 + i * 9) * so(t, t + 0.07), 9); } }); },
  () => { gone(0.6, 0.8, () => { E(-44, 26, 40 * so(0, 0.2), 4, X.ice); E(44, 26, 40 * so(0, 0.2), 4, X.orange); }); contact(HIT + 0.04, 0, -6, 12); if (u > 0.42) gone(0.72, 0.96, () => { const g = so(0.42, 0.66); for (let i = 0; i < 11; i++) { const [x, y] = at(0, -10, i * TAU / 11, (14 + 46 * g) * (0.7 + 0.4 * h(i))); D(x, y * 0.8, (6 + 8 * g) * (0.7 + 0.5 * h(i + 3)) * (1 - s(0.66, 0.96)), i % 3 ? X.bone : WHITE); } }); shock(0.42, 0, -8, 66, WHITE, 6); chips(HIT, 10, -PI * 0.8, 1.4, 80, [X.ice, X.blue, WHITE]); chips(HIT, 10, -PI * 0.2, 1.4, 80, [X.orange, X.gold, X.red]); });

// ---- iron_monk: the hundred-type Guanyin behind him, palms falling one after another
const goldHand = (x, y, an, k) => W(x, y, k, an, () => { D(0, 0, 9, X.brown); D(0, 0, 7.4, X.gold); for (let i = -2; i <= 1; i++) { B(3, i * 3.6 + 2, 17, i * 4 + 2, 4.6, X.brown); B(3, i * 3.6 + 2, 16, i * 4 + 2, 2.8, X.gold); } B(-1, 6, 6, 12, 4, X.gold); O(0, 0, 3.4, 1.4, X.orange); });
const buddha = (y, k, open) => W(0, y, k, 0, () => { for (let i = 0; i < 12; i++) { const an = -PI - 0.35 + i * (PI + 0.7) / 11, r = 20 + 34 * open; B(0, -6, ...at(0, -6, an, r), 4.4, X.orange); goldHand(...at(0, -6, an, r + 4), an, 0.62); } O(0, -26, 17, 2.6, X.gold); P([[-22, 26], [-13, -2], [13, -2], [22, 26]], X.brown); P([[-19, 24], [-11, -1], [11, -1], [19, 24]], X.gold); D(0, -18, 12, X.brown); D(0, -18, 10.4, X.gold); D(0, -30, 5, X.gold); D(0, -23, 1.8, X.red); for (const dx of [-5, 5]) L(dx - 3, -18, dx + 3, -18, X.brown); L(-4, -11, 4, -11, X.brown); });
/** Two palms pressed together. */
const prayer = (x, y, k) => W(x, y, k, 0, () => { for (const sg of [-1, 1]) { P([[0, -20], [sg * 9, -8], [sg * 9, 8], [sg * 4, 14], [0, 14]], X.brown); P([[0, -17], [sg * 7, -7], [sg * 7, 7], [sg * 3, 12], [0, 12]], X.skin); B(sg * 5, 12, sg * 16, 22, 10, X.wine); } L(0, -17, 0, 12, X.brown); });
export const ironMonkStar1 = pic("iron_monk star 1", 7309, "Lão tăng chắp tay, tượng Bồ Tát vàng nghìn tay hiện ra sau lưng rồi từng bàn tay lần lượt giáng xuống",
  () => { hush(up(0, 0.2, 0.85, 1), 92); F(1 - s(0.9, 1), () => { buddha(-18 + 16 * (1 - so(0, 0.5)), 0.95, so(0.3, 0.8)); prayer(-52, -2, 1.2); O(-52, -4, 24 + 4 * sin(u * 14), 1.4, X.gold); }); },
  () => { hush(up(0, 0.08, 0.72, 0.94), 110); gone(0.74, 0.94, () => buddha(-24, 1.05, 1)); },
  () => { const hits = [[-20, -18], [18, -4], [-8, 8], [14, -26], [0, -6]]; hits.forEach(([x, y], i) => { const t = 0.04 + i * 0.1, f = si(t, t + 0.12), k = i === 4 ? 2 : 1.25; if (f > 0 && u < t + 0.2) { const sx = -70 + i * 30, px = sx + (x - sx) * f, py = -76 + (y + 76) * f; B(sx * 0.5, -64, px, py, 6 * k, X.brown); B(sx * 0.5, -64, px, py, 3.8 * k, X.gold); goldHand(px, py, Math.atan2(y + 76, x - sx), k); } if (u > t + 0.12) { contact(t + 0.12, x, y, 8); const g = s(t + 0.12, t + 0.3); if (g < 1) O(x, y, 8 + 22 * g, 3 * (1 - g) + 0.6, X.gold); } }); shock(0.56, 0, -4, 72, X.gold, 7); scar(0.56, -60, 60, 5); chips(0.56, 22, -PI / 2, 5, 96, [X.gold, X.orange, WHITE]); roll(0.56, 0, 8, 84, C[1], X.gold); });

export const b2Pictures = {
  steel_alchemist: { blade },
  moon_sailor: { tiara: tiaraThrow },
  godspeed_kid: { yoyo: yoyoWhip },
  storm_avenger: { chidori, chidoriSword },
  pegasus_knight: { meteor },
  shadow_summoner: { dogs, elephant },
};
