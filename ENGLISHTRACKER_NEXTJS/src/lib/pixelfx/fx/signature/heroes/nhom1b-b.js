// Gon, Sukuna, Kakashi and Killua: a new first ultimate, a new finisher and two techniques each.
import { u, C, h, X, s, so, si, up, B, L, D, E, O, S as P, G, W, F, Z, trail, puff, move, sin, cos, PI, abs, max, min, TAU, WHITE, clamp } from "./_kit.js";
import { HIT, contact, hush, thrown, roll, scar, swath } from "./_blow.js";
import { IN, out, ring, spikes, strikeAt, orb, spike, dress, knuckle, openHand } from "./nhom1b-kit.js";

const chips = (t0, n, speed, y = 16, c = X.iron, c2 = X.steel) => thrown(t0, n, -PI / 2, 3, speed, (x, Y, i, k) => P([[x - 4, Y + 2], [x - 1, Y - 4], [x + 5, Y - 1], [x + 1, Y + 3]], i % 3 ? c : c2), { y, fall: 92 });
const motes = (t0, n, speed, c, c2 = WHITE) => thrown(t0, n, -PI / 2, TAU, speed, (x, y, i, k) => D(x, y, 2.8 * (1 - k) + 0.5, i % 2 ? c : c2), { fall: 20, y: -4 });

// ---- Gon: orange nen round a plain fist
const aura = (x, y, r, k = 1) => { for (let i = 0; i < 9; i++) { const an = -PI / 2 + (i - 4) * 0.34, len = r * (1.15 + 0.5 * h(i) + 0.2 * sin(u * 34 + i * 2)); spike(x + cos(an) * r * 0.5, y + sin(an) * r * 0.5, x + cos(an) * len * 1.4 * k, y + sin(an) * len * 1.4 * k, r * 0.22 * k, i % 2 ? X.orange : X.gold, X.orange); } };
const hand = (x, y, r, dir = 1) => W(x, y, 1, 0, () => { G(0, 0, r * 2, X.orange, 0.8); D(0, 0, r + 6, X.orange); knuckle(0, 0, r, dir); });

// ---- Sukuna: a shrine with a mouth, and cuts that nobody swings
const roofline = (w, y) => { P([[-w - 14, y - 10], [-w + 8, y - 2], [0, y - 22], [w - 8, y - 2], [w + 14, y - 10], [w - 4, y + 8], [-w + 4, y + 8]], C[0]); P([[-w - 6, y - 5], [-w + 8, y + 1], [0, y - 18], [w - 8, y + 1], [w + 6, y - 5], [w - 6, y + 4], [-w + 6, y + 4]], X.wine); B(-w + 4, y + 8, w - 4, y + 8, 3, X.bone); };
const skull = (x, y, r) => { D(x, y, r + 1.5, C[0]); D(x, y, r, X.bone); R2(x - r * 0.6, y + r * 0.5, r * 1.2, r * 0.7); D(x - r * 0.4, y, r * 0.28, C[0]); D(x + r * 0.4, y, r * 0.28, C[0]); };
const R2 = (x, y, w, ht) => P([[x, y], [x + w, y], [x + w, y + ht], [x, y + ht]], X.bone);
const shrine = (g) => { const y = 26 - 78 * g; for (const d of [-1, 1]) { P([[d * 44, 26], [d * 40, y + 8], [d * 54, y + 8], [d * 60, 26]], C[0]); for (let i = 0; i < 4; i++) skull(d * (66 + (i % 2) * 7), 22 - i * 10 * g, 6); } P([[-34, 26], [-34, y + 14], [34, y + 14], [34, 26]], C[0]); P([[-28, y + 22], [28, y + 22], [22, y + 52], [-22, y + 52]], X.wine); for (let i = 0; i < 6; i++) { const x = -26 + i * 10; spike(x, y + 22, x + 3, y + 34, 4, X.bone); spike(x, y + 52, x + 3, y + 42, 3.4, X.bone); } roofline(58, y + 6); roofline(36, y - 16); };
const hairline = (x0, y0, x1, y1, t, w = 4) => { const g = so(t, t + 0.05), q = s(t + 0.09, t + 0.24); if (g <= 0 || q >= 1) return; const X0 = x0 + (x1 - x0) * q, Y0 = y0 + (y1 - y0) * q, X1 = x0 + (x1 - x0) * g, Y1 = y0 + (y1 - y0) * g; B(X0, Y0, X1, Y1, w * (1 - q) + 3, C[0]); B(X0, Y0, X1, Y1, w * (1 - q) + 1, X.red); L(X0, Y0, X1, Y1, WHITE); };

// ---- Kakashi: an eye that folds space, lightning held in the hand
const sharingan = (x, y, r, open) => { if (open <= 0.02) return; P([[x - r * 1.9, y], [x, y - r * 1.2 * open], [x + r * 1.9, y], [x, y + r * 1.2 * open]], C[0]); P([[x - r * 1.6, y], [x, y - r * open], [x + r * 1.6, y], [x, y + r * open]], WHITE); D(x, y, r * 0.82 * open, X.red); O(x, y, r * 0.48 * open, 1.2, X.black); D(x, y, r * 0.18, X.black); for (let i = 0; i < 3; i++) { const an = u * 9 + i * TAU / 3, px = x + cos(an) * r * 0.48 * open, py = y + sin(an) * r * 0.48 * open; D(px, py, r * 0.15, X.black); L(px, py, px + cos(an + 2) * r * 0.3, py + sin(an + 2) * r * 0.3, X.black); } };
const vortex = (x, y, R, turn, w, c, squash = 0.8) => { for (let arm = 0; arm < 3; arm++) swath((k) => { const an = turn + arm * TAU / 3 + k * 4.2, r = R * (1 - k * 0.86); return [x + cos(an) * r, y + sin(an) * r * squash]; }, w, 0, 1, c, C[3], C[0], 16); };
const crackle = (x, y, r, n, seed) => { for (let i = 0; i < n; i++) { const an = i * TAU / n + h(i) + ((u * 20) | 0); Z(x, y, x + cos(an) * r, y + sin(an) * r, 6, seed + i + ((u * 24) | 0), 1, i % 2 ? X.ice : X.blue); } };
/** A hound of lightning running towards +x. */
const hound = (x, y, k) => W(x, y, k, 0, () => { const run = sin(u * 40); for (const [lx, d] of [[-24, 1], [-14, -1], [8, -1], [18, 1]]) { B(lx, 2, lx + d * 9 * run - 4, 18, 6, X.blue); B(lx, 2, lx + d * 9 * run - 4, 18, 2.4, WHITE); } P([[-36, -10], [-10, -14], [14, -12], [24, -24], [28, -16], [42, -10], [40, -4], [26, -3], [16, 6], [-26, 6]], X.blue); P([[-30, -8], [12, -9], [24, -17], [36, -9], [22, -6], [12, 2], [-24, 2]], X.ice); D(28, -11, 2.2, WHITE); Z(-36, -10, -56, -20, 9, 7 + ((u * 20) | 0), 1, X.ice); for (let i = 0; i < 3; i++) Z(-20 + i * 13, -12, -30 + i * 13, -26, 6, i + ((u * 22) | 0), 1, X.blue); });

// ---- Killua: white afterimages, claws and static
const ghost = (x, y, k, flip, al) => F(al, () => W(x, y, k, 0, () => { P([[-9, 24], [-11, 0], [-15, -8], [-7, -12], [7, -12], [15, -8], [11, 0], [9, 24], [3, 24], [0, 8], [-3, 24]], C[2]); D(0, -19, 9, C[3]); for (let i = 0; i < 7; i++) { const an = PI + 0.15 + i * 0.47; spike(cos(an) * 5, -19 + sin(an) * 5, cos(an) * 18, -21 + sin(an) * 17, 3.4, WHITE, C[3]); } L(2, -19, 8, -19, C[0]); }, 1, flip));
const claws = (x, y, an, len, t) => { const g = so(t, t + 0.06), q = s(t + 0.05, t + 0.15); if (g <= 0 || q >= 1) return; const nx = -sin(an) * 7, ny = cos(an) * 7; for (let i = -1; i < 2; i++) { const p0 = (k) => [x + nx * i + cos(an) * len * (k - 0.5), y + ny * i + sin(an) * len * (k - 0.5)]; swath(p0, 2.4 - abs(i) * 0.6, q, g, X.ice, WHITE, C[1], 6); } };
const palmUp = (x, y, an, r) => W(x, y, 1, 0, () => { G(0, 0, r * 2.4, X.ice, 0.7); W(0, 0, 1, an, () => openHand(0, 0, r)); });

export const PICTURES = {
  levellingFarmer: {
    // Paper: an open hand, and the nen leaves it.
    paper: {
      back: () => { const g = so(IN, IN + 0.14); F(out(0.56, 0.84), () => ring(IN, 4, -4, 56, X.gold, 6)); if (g > 0) F(out(0.6, 0.86), () => { for (let i = 0; i < 8; i++) { const an = i * TAU / 8; spike(2, -4, cos(an) * 62 * g, -4 + sin(an) * 48 * g, 6, X.orange, X.orange); } }); },
      front: () => {
        const f = si(0.06, IN);
        F(out(0.3, 0.5), () => { G(-74, -4, 30, X.orange, 0.7); openHand(-74, -4, 14); });
        if (f > 0 && f < 1) { const x = -62 + 66 * f; for (let i = 1; i < 4; i++) D(x - i * 13, -4, 10 - i * 2.4, i % 2 ? X.orange : X.gold); orb(x, -4, 11, X.gold, X.orange, X.straw); }
        const l = s(IN, IN + 0.22); if (l > 0 && l < 1) orb(2, -4, 14 * (1 - l), X.gold, X.orange, X.straw);
        strikeAt(IN, 4, -4, 13, X.gold); motes(IN, 12, 64, X.orange, X.gold);
      },
    },
    // Scissors: two blades of nen out of two fingers.
    scissors: {
      back: () => { const g = up(IN, IN + 0.06, 0.6, 0.86); F(g, () => { spike(-6, -4, 74, -36, 7, X.orange, X.orange); spike(-6, -4, 74, 28, 7, X.orange, X.orange); }); },
      front: () => {
        const c = si(0.08, IN), an = 0.62 * (1 - c) + 0.06, z = out(0.44, 0.68);
        F(z, () => { const x = -62 + 14 * so(0, IN); hand(x, -4, 11); for (const d of [-1, 1]) { const tx = x + cos(d * an) * 92, ty = -4 + sin(d * an) * 92; spike(x + 8, -4 + d * 4, tx, ty, 8, X.gold, X.orange, WHITE); } });
        strikeAt(IN, 6, -4, 13, X.gold); thrown(IN, 10, 0, 1.6, 70, (px, py, i, k) => spike(px, py, px + 9 * (1 - k), py + (i % 2 ? 5 : -5) * (1 - k), 2.4, X.gold, X.orange), { x: 6 });
      },
    },
  },
  abyssKing: {
    // Cleave: one heavy cross, and the pieces do not stay where they were.
    cleave: {
      back: () => { const g = so(IN, IN + 0.1); F(out(0.54, 0.84), () => { const k = 12 * so(0.4, 0.7); for (const [an, d] of [[0, -1], [PI / 2, 1], [PI, 1], [-PI / 2, -1]]) { const m = an + PI / 4; P([[cos(m) * k, -4 + sin(m) * k], [cos(an) * 66 * g + cos(m) * k, -4 + sin(an) * 56 * g + sin(m) * k], [cos(an + PI / 2) * 66 * g + cos(m) * k, -4 + sin(an + PI / 2) * 56 * g + sin(m) * k]], d < 0 ? C[1] : C[0]); } }); },
      front: () => { for (const [d, t] of [[1, 0.1], [-1, 0.18]]) { const g = so(t, t + 0.07), q = s(0.46, 0.66); if (g > 0 && q < 1) swath((k) => [d * (-54 + 108 * k), -48 + 88 * k], 13 * (1 - q), q * 0.5, g, X.black, X.red, X.wine, 10); if (g > 0) L(d * -54, -48, d * (-54 + 108 * g), -48 + 88 * g, WHITE); } strikeAt(0.26, 0, -4, 14, X.red); thrown(0.28, 12, -PI / 2, TAU, 66, (px, py, i, k) => spike(px, py, px + cos(i) * 8 * (1 - k), py + sin(i) * 8 * (1 - k), 2.6, i % 2 ? X.red : X.black), { y: -4 }); },
    },
    // World-cutting slash: one line across everything, and the two halves of the picture slide.
    worldcut: {
      back: () => { const g = s(IN, IN + 0.06), k = 20 * so(IN + 0.04, 0.5); F(g * out(0.6, 0.86), () => { P([[-108 - k, 30], [108 - k, -46], [108 - k, -58], [-108 - k, 18]], C[0]); P([[-108 + k, 40], [108 + k, -36], [108 + k, -46], [-108 + k, 30]], C[1]); }); },
      front: () => {
        const g = so(0.14, IN), q = s(0.42, 0.7);
        if (g > 0 && q < 1) { const x0 = -108 + 216 * q, x1 = -108 + 216 * g, Y = (x) => -10 - x * 0.35; B(x0, Y(x0), x1, Y(x1), 9 * (1 - q) + 2, C[0]); B(x0, Y(x0), x1, Y(x1), 4 * (1 - q) + 1, WHITE); L(x0, Y(x0) + 6, x1, Y(x1) + 6, X.red); }
        contact(IN, 0, -10, 14); spikes(IN, 0, -10, 6, 46, X.red, -0.34);
        const k = so(IN, 0.6); if (k > 0) F(out(0.6, 0.84), () => { for (let i = 0; i < 6; i++) { const x = -66 + i * 26, d = i % 2 ? 1 : -1; spike(x + d * 14 * k, -10 - x * 0.35 + d * 18 * k, x + d * 14 * k + 8, -13 - x * 0.35 + d * 18 * k, 3, i % 2 ? X.red : C[3]); } });
      },
    },
  },
  scarletSharingan: {
    // Raikiri: the hand itself is the blade, and it screams.
    raikiri: {
      back: () => { ring(IN, 4, -4, 52, X.blue, 6); const g = up(IN, IN + 0.05, 0.52, 0.78); F(g, () => { for (let i = 0; i < 6; i++) Z(4, -4, cos(i * 1.05 + 0.4) * 72, -4 + sin(i * 1.05 + 0.4) * 50, 11, 21 + i + ((u * 18) | 0), 1, X.blue); }); },
      front: () => {
        const f = si(0.02, IN), x = -92 + 88 * f;
        F(out(0.48, 0.72), () => { trail([[-112, 18], [-90, 4], [-70, 10], [x - 10, -4]], 9, X.blue, f); Z(-108, 14, x, -4, 16, (u * 24) | 0, 1, X.ice); crackle(x, -4, 24, 7, 3); G(x, -4, 30, X.blue, 0.9); knuckle(x - 6, -4, 9); spike(x, -4, x + 26, -4, 6, X.ice, X.blue, WHITE); });
        strikeAt(IN, 8, -4, 14, X.ice); thrown(IN, 10, 0, 2.4, 74, (px, py, i, k) => Z(px, py, px + 12 * (1 - k), py + (i % 2 ? 9 : -9), 5, i + 50, 1, X.ice), { x: 6 });
      },
    },
    // Lightning Hound: it runs, and it bites.
    hound: {
      back: () => { roll(0.1, -1, 8, 80, C[1], C[2]); ring(IN, 0, -6, 54, X.blue, 5); },
      front: () => {
        const f = si(0, IN), x = -108 + 82 * f, z = out(0.46, 0.68);
        F(z, () => { hound(x, -6 - 12 * sin(f * PI), 1.12); Z(x - 52, 4, -112, 20, 12, 9 + ((u * 20) | 0), 1, X.blue); });
        const j = so(IN - 0.04, IN + 0.06); F(out(0.44, 0.62), () => { if (j > 0) for (const d of [-1, 1]) for (let i = 0; i < 4; i++) spike(-12 + i * 8, -6 + d * (26 - 12 * j), -9 + i * 8, -6 + d * (13 - 9 * j), 3.4, WHITE, X.blue); });
        contact(IN, 2, -6, 13); spikes(IN, 2, -6, 9, 38, X.ice); crackle(2, -6, 30 * up(IN, IN + 0.04, 0.4, 0.6), 6, 31);
      },
    },
  },
  godspeedKid: {
    // Lightning Palm: both hands at once, and the floor lights up under it.
    palm: {
      back: () => { const g = so(IN, IN + 0.1); F(out(0.58, 0.84), () => { for (let i = 0; i < 9; i++) Z((i - 4) * 4, 25, (i - 4) * 19 * g, 25 - (44 + 26 * h(i)) * g, 9, i + ((u * 20) | 0), 1, i % 2 ? X.ice : C[2]); E(0, 25, 66 * g, 7 * g, C[1]); E(0, 25, 46 * g, 4.6 * g, X.ice); }); },
      front: () => {
        const f = so(0.04, IN);
        F(out(0.48, 0.72), () => { for (const d of [-1, 1]) { const x = d * (70 - 50 * f); palmUp(x, -2 + d * 3, d > 0 ? PI : 0, 12); Z(x, -2, 0, -4, 9, (d > 0 ? 3 : 8) + ((u * 24) | 0), f, X.ice); } });
        strikeAt(IN, 0, -4, 14, X.ice); motes(IN, 14, 58, X.ice);
      },
    },
    // Narukami: thunder that falls where he says.
    narukami: {
      back: () => { const g = so(0, 0.16); F(out(0.52, 0.8), () => { for (let i = 0; i < 5; i++) puff(-48 + i * 24, -66 + (i % 2) * 6, 13 * g, C[0], C[1]); }); ring(IN, 0, 25, 68, X.ice, 6, 0.24); const k = up(IN - 0.02, IN + 0.02, 0.4, 0.62); F(k, () => B(0, -66, 0, 25, 30 * k, C[1], 0.85)); },
      front: () => {
        const k = up(IN - 0.04, IN, 0.42, 0.66);
        F(k, () => { Z(0, -66, 2, 24, 18, (u * 24) | 0, 1, X.ice); Z(-12, -62, -4, 20, 13, 7 + ((u * 24) | 0), 1, C[2]); Z(14, -62, 5, 20, 13, 11 + ((u * 24) | 0), 1, C[2]); });
        for (let i = 0; i < 4; i++) Z(-36 + i * 24, -64, -32 + i * 21, -52, 6, i + ((u * 20) | 0), up(0.02, 0.1, 0.2, 0.3), X.ice);
        strikeAt(IN, 0, 2, 14, X.ice); scar(IN, -36, 36, 4); chips(IN, 8, 60);
      },
    },
  },
};

export const levellingFarmerStar1 = move("levelling farmer star 1", {
  is: "Bóng mái tóc dài dựng cao như thác đen sau lưng boss, nắm đấm cam to giáng từ trên, sàn lõm thành hố", d: 1.2,
  tell: () => { const g = so(0, 0.85); G(-70, -6, 40 * g, X.orange, 0.8); aura(-70, -6, 16 * g); hand(-70, -6, 5 + 11 * g); for (let i = 0; i < 12; i++) { const an = i * TAU / 12, r = 52 * (1 - ((u * 2.4 + h(i)) % 1)) + 10; L(-70 + cos(an) * r, -6 + sin(an) * r, -70 + cos(an) * (r + 8), -6 + sin(an) * (r + 8), i % 2 ? X.gold : X.orange); } },
  back: () => {
    hush(up(0, 0.08, 0.58, 0.88), 92);
    const g = so(0, HIT); F(out(0.56, 0.84), () => { for (let i = 0; i < 11; i++) { const x = (i - 5) * 12; spike(x, 25, x * 1.7 + 4 * sin(u * 14 + i), 25 - (96 + 24 * h(i) - abs(i - 5) * 8) * g, 11, X.black, C[1]); } });
    ring(HIT, 0, 25, 96, X.orange, 9, 0.24, 0.38); ring(HIT + 0.07, 0, -6, 80, X.gold, 6);
  },
  front: () => {
    const f = si(0, HIT), z = out(0.38, 0.58), y = -92 + 74 * f;
    F(z, () => { swath((k) => [-30 + 30 * k, -110 + (y + 92) * k], 40 * out(0.2, 0.4), 0, 1, X.orange, X.gold, X.wine, 8); aura(0, y, 20); hand(0, y, 22); });
    contact(HIT, 0, -10, 17); spikes(HIT, 0, -8, 12, 54, X.gold);
    const g = so(HIT, HIT + 0.08); if (g > 0) F(out(0.72, 0.94), () => { E(0, 26, 58 * g, 8 * g, C[0]); E(0, 25, 44 * g, 4 * g, X.wine); for (let i = 0; i < 7; i++) Z(0, 26, (i - 3) * 31 * g, 24 + (i % 2) * 4, 7, 60 + i, 1, X.orange); });
    chips(HIT, 18, 96, 20); roll(HIT, 0, 12, 96, X.iron, X.steel);
  },
}, 7621);
export const levellingFarmerFinish = move("levelling farmer finish", {
  is: "Cầu nen cam tụ ở nắm đấm rồi móc thẳng lên, ba vòng áp lực chồng nhau bay theo", d: 0.85,
  back: () => { [0, 0.06, 0.12].forEach((dt, i) => ring(0.3 + dt, 0, -10 - i * 20, 58 - i * 10, i % 2 ? X.gold : X.orange, 6, 0.3)); const g = up(0.28, 0.36, 0.56, 0.84); F(g, () => B(0, -88, 0, 24, 24 * g, X.orange, 0.7)); },
  front: () => {
    const c = so(0, 0.16), f = si(0.16, 0.3), x = -62 + 58 * f, y = 14 - 24 * f;
    F(out(0.34, 0.5), () => { aura(x, y, 9 + 6 * c, c); hand(x, y, 7 + 6 * c); });
    const r = so(0.3, 0.5); F(out(0.5, 0.68), () => { if (r > 0) { swath((k) => [-60 + 66 * k, 22 - 92 * r * k * k], 17, 0.2, 1, X.orange, X.gold, X.wine, 12); hand(4, -14 - 52 * r, 13); } });
    strikeAt(0.3, 0, -10, 15, X.gold); motes(0.32, 16, 82, X.orange, X.gold);
  },
}, 7622);

export const abyssKingStar1 = move("abyss king star 1", {
  is: "Điện thờ mái cong mọc lên sau lưng boss với hàm răng há và cột sọ, rồi vô số đường cắt đan lưới phủ xuống", d: 1.3,
  tell: () => { const g = so(0, 0.5); E(0, 26, 92 * g, 9 * g, X.wine); E(0, 26, 66 * g, 5 * g, C[0]); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) skull(d * (66 + (i % 2) * 7), 22 - i * 10 * so(0.3 + i * 0.08, 0.7 + i * 0.08), 5 * so(i * 0.1, 0.4 + i * 0.1)); },
  back: () => { hush(up(0, 0.06, 0.68, 0.94), 98); F(out(0.74, 0.96), () => { E(0, 26, 92, 9, X.wine); shrine(0.5 + 0.5 * so(0, HIT)); }); },
  front: () => {
    for (let i = 0; i < 22; i++) { const t = HIT - 0.02 + i * 0.024, x = (h(i) - 0.5) * 120, y = -14 + (h(i + 3) - 0.5) * 64, an = h(i + 7) < 0.5 ? 0.5 + h(i + 9) * 0.5 : -0.5 - h(i + 9) * 0.5, l = 24 + 26 * h(i + 11); hairline(x - cos(an) * l, y - sin(an) * l, x + cos(an) * l, y + sin(an) * l, t, 3.4); }
    contact(HIT, 0, -8, 15); spikes(HIT, 0, -8, 8, 42, X.red); contact(0.62, 0, -8, 12);
    hairline(-96, 16, 96, -34, 0.6, 9); hairline(-96, -38, 96, 20, 0.64, 9);
    motes(0.66, 20, 88, X.red, X.wine); scar(HIT, -56, 56, 4);
  },
}, 7623);
export const abyssKingFinish = move("abyss king finish", {
  is: "Cung lửa được kéo căng giữa hai tay, mũi tên lửa cắm thẳng vào boss rồi dựng thành cột lửa", d: 0.9,
  back: () => {
    const g = so(0.34, 0.46); F(g * out(0.62, 0.9), () => { for (let i = 0; i < 9; i++) { const x = (i - 4) * 9, H = (86 - abs(i - 4) * 13 + 9 * sin(u * 40 + i * 2)) * g; spike(x, 26, x + 4 * sin(u * 24 + i), 26 - H, 9, i % 2 ? X.orange : X.red, X.wine); if (i % 2 === 0) spike(x, 26, x, 26 - H * 0.6, 5, X.gold, X.orange); } ring(0.36, 0, 25, 76, X.orange, 6, 0.24); });
  },
  front: () => {
    const d = so(0, 0.18), f = si(0.2, 0.34), x = -66 + 68 * f;
    F(out(0.2, 0.34), () => { swath((k) => [-66 - 16 * sin(k * PI), -44 + 80 * k], 7, 0, d, X.orange, X.gold, X.red, 12); L(-66, -44, -66 - 24 * d, -4, X.gold); L(-66 - 24 * d, -4, -66, 36, X.gold); });
    F(out(0.34, 0.46), () => { if (d > 0) { const tip = f > 0 ? x + 8 : -52; spike(tip - 56 * d, -4, tip, -4, 4, X.gold, X.red, WHITE); spike(tip - 14, -4, tip + 10, -4, 8, X.orange, X.red); for (let i = 0; i < 4; i++) puff(tip - 40 - i * 11, -4 + (i % 2 ? 4 : -4), 6 - i, X.red, X.orange); } });
    strikeAt(0.34, 2, -4, 15, X.gold); thrown(0.38, 16, -PI / 2, 2.2, 84, (px, py, i, k) => D(px, py, 3.2 * (1 - k) + 0.5, i % 2 ? X.gold : X.orange), { fall: -10, y: 4 }); scar(0.36, -40, 44, 5);
  },
}, 7624);

export const scarletSharinganStar1 = move("scarlet sharingan star 1", {
  is: "Con mắt đỏ mở trên trời, không gian quanh boss xoáy lại, bàn tay sét bạc đâm xuyên qua tâm xoáy", d: 1.2,
  tell: () => { const o = so(0.05, 0.4); sharingan(0, -54, 15, o); G(0, -54, 40 * o, X.red, 0.7); const g = so(0.45, 0.95); crackle(-72, 4, 22 * g, 8, 5); knuckle(-72, 4, 9 * g); },
  back: () => {
    hush(up(0, 0.06, 0.6, 0.88), 94);
    const g = so(0, HIT); F(out(0.62, 0.88), () => { sharingan(0, -60, 12, 1); vortex(0, -8, 84 * (0.5 + 0.5 * g) * (1 - 0.5 * s(0.4, 0.8)), u * 13, 12, C[1]); });
    ring(HIT, 0, -6, 88, X.blue, 7); ring(0.56, 0, -8, 70, C[2], 5);
  },
  front: () => {
    const f = si(0, HIT), x = -108 + 104 * f, z = out(0.44, 0.66), x2 = x + 46 * so(HIT, 0.42);
    F(z, () => { trail([[-120, 24], [-94, 8], [-72, 18], [x2 - 16, -4]], 12, X.blue); Z(-116, 22, x2, -4, 18, (u * 26) | 0, 1, X.ice); Z(-116, -10, x2, -4, 14, 9 + ((u * 26) | 0), 1, X.blue); crackle(x2, -4, 30, 9, 13); G(x2, -4, 38, X.blue, 0.9); knuckle(x2 - 7, -4, 11); spike(x2, -4, x2 + 34, -4, 7, X.ice, X.blue, WHITE); });
    contact(HIT, 0, -4, 16); spikes(HIT, 0, -4, 11, 52, X.ice);
    for (let i = 0; i < 6; i++) Z(0, -4, cos(i * 1.05) * 90, -4 + sin(i * 1.05) * 60, 12, 70 + i + ((u * 16) | 0), up(HIT, HIT + 0.04, 0.34, 0.6), i % 2 ? X.ice : X.blue);
    const k = so(0.5, 0.62), q = s(0.66, 0.84); if (k > 0 && q < 1) F(1 - q, () => vortex(0, -8, 34 * (1 - q), -u * 20, 6 * k, C[2]));
    scar(HIT, -90, 40, 4); thrown(HIT, 14, 0, 2.6, 88, (px, py, i, a0) => Z(px, py, px + 13 * (1 - a0), py + (i % 2 ? 10 : -10), 5, i + 80, 1, X.ice));
  },
}, 7625);
export const scarletSharinganFinish = move("scarlet sharingan finish", {
  is: "Không gian quanh boss bị xoáy vặn từ con mắt, siết vào một điểm rồi đóng phắt", d: 0.9,
  back: () => { const g = so(0, 0.22), c = si(0.3, 0.6); F(out(0.6, 0.7), () => { E(0, -8, 66 * g * (1 - c), 54 * g * (1 - c), C[0]); vortex(0, -8, 82 * g * (1 - c * 0.9), u * 15 + c * 6, 13 * (1 - c * 0.5), C[2]); }); ring(0.62, 0, -8, 74, X.red, 6); },
  front: () => {
    sharingan(-66, -38, 11, up(0.02, 0.14, 0.5, 0.66));
    const g = so(0.14, 0.3), c = si(0.3, 0.6); if (g > 0) F(out(0.58, 0.68), () => swath((k) => { const an = u * 17 + k * 3.4, r = 46 * (1 - c) * (1 - k * 0.7); return [cos(an) * r, -8 + sin(an) * r * 0.8]; }, 7, 0, g, X.black, X.red, C[0], 16));
    L(-52, -34, -52 + 52 * g, -34 + 26 * g, X.red, up(0.14, 0.2, 0.34, 0.46));
    strikeAt(0.6, 0, -8, 14, C[3]); thrown(0.62, 12, -PI / 2, TAU, 60, (px, py, i, k) => spike(px, py, px + cos(i * 2) * 7 * (1 - k), py + sin(i * 2) * 7 * (1 - k), 2.4, i % 2 ? X.black : X.red), { y: -8, fall: 16 });
  },
}, 7626);

export const godspeedKidStar1 = move("godspeed kid star 1", {
  is: "Tàn ảnh trắng vây quanh boss trong một lồng sét, vuốt cào tới từ mọi phía rồi một cột sét giáng xuống", d: 1.3,
  tell: () => { const g = so(0.1, 0.6); ghost(-72, 0, 1, false, 1); for (let i = 0; i < 9; i++) Z(-72 + (i - 4) * 4, -20, -72 + (i - 4) * 9, -20 - 26 * g, 6, i + ((u * 20) | 0), g, i % 2 ? X.ice : C[2]); E(-72, 25, 20 * g, 3 * g, X.ice); },
  back: () => {
    hush(up(0, 0.06, 0.66, 0.92), 96);
    const g = so(0, HIT); F(out(0.62, 0.86), () => { for (let i = 0; i < 8; i++) { const x = -70 + i * 20; Z(x, 26, x * 0.45, -76 * g, 10, i + ((u * 14) | 0), 1, i % 2 ? X.blue : C[2]); } E(0, -74, 34, 6, X.blue); E(0, 26, 74, 8, C[1]); });
    for (const [x, y, flip, t] of [[-62, 0, false, 0.02], [60, -2, true, 0.1], [-40, -40, false, 0.18], [44, -36, true, 0.26]]) ghost(x, y, 0.9, flip, up(t, t + 0.05, 0.56, 0.7) * 0.85);
    ring(0.6, 0, 25, 100, X.ice, 9, 0.26, 0.34);
  },
  front: () => {
    for (let i = 0; i < 9; i++) { const t = HIT - 0.04 + i * 0.045, an = h(i + 2) * PI - PI / 2 + (i % 2 ? PI : 0); claws((h(i) - 0.5) * 22, -6 + (h(i + 4) - 0.5) * 24, an, 66, t); if (i % 2 === 0) contact(t + 0.05, (h(i) - 0.5) * 22, -6 + (h(i + 4) - 0.5) * 24, 8); }
    contact(HIT, 0, -6, 15);
    const k = up(0.57, 0.6, 0.72, 0.9); F(k, () => { Z(0, -92, 0, 24, 20, (u * 26) | 0, 1, X.ice); Z(-16, -88, -4, 22, 14, 5 + ((u * 26) | 0), 1, C[2]); Z(16, -88, 5, 22, 14, 8 + ((u * 26) | 0), 1, C[2]); });
    strikeAt(0.6, 0, -4, 17, X.ice); motes(0.62, 18, 92, X.ice); scar(0.6, -50, 50, 5); chips(0.6, 10, 76);
  },
}, 7627);
export const godspeedKidFinish = move("godspeed kid finish", {
  is: "Một đường sét trắng gấp khúc xuyên qua boss bốn lần, rồi tàn ảnh đứng lại phía sau", d: 0.85,
  back: () => { ghost(62, 0, 1, false, up(0.36, 0.44, 0.7, 0.9)); ring(0.34, 0, -6, 70, X.ice, 6); },
  front: () => {
    const Q = [[-104, 18], [34, -34], [-32, -26], [32, 16], [-30, 14], [62, -12]], g = s(0.04, 0.34), q = s(0.42, 0.72), n = Q.length - 1;
    for (let i = 0; i < n; i++) { const a0 = clamp(g * n - i); if (a0 <= 0 || q * n > i + 1) continue; const [x0, y0] = Q[i], [x1, y1] = Q[i + 1], x = x0 + (x1 - x0) * a0, y = y0 + (y1 - y0) * a0, w = 8 * (1 - q * 0.7); B(x0, y0, x, y, w + 3, C[1]); B(x0, y0, x, y, w * 0.7, X.ice); Z(x0, y0, x, y, 6, i + ((u * 24) | 0), 1, C[2]); L(x0, y0, x, y, WHITE); }
    strikeAt(0.3, 0, -6, 15, X.ice); motes(0.34, 16, 70, X.ice); ghost(62, 0, 1, false, up(0.36, 0.4, 0.44, 0.56) * 0.6);
  },
}, 7628);

export function dressB(all) {
  dress(all.levelling_farmer.strike, PICTURES.levellingFarmer, "paper", 7631);
  dress(all.abyss_king.strike, PICTURES.abyssKing, "worldcut", 7632);
  dress(all.scarlet_sharingan.strike, PICTURES.scarletSharingan, "hound", 7633);
  dress(all.godspeed_kid.strike, PICTURES.godspeedKid, "palm", 7634);
}
