// Kokushibo (six_eyed_swordsman): the high-tied hair, the purple haori, six eyes and the branching flesh blade.
import { type Pt, type Ramp } from './painter';
import { headAt, upper } from './rig';
import { arm, SKIN, type BossPainter } from './parts';

const HAORI: Ramp = ['#1d0f33', '#3d2062', '#5f3290', '#b07ce8'];
const HAKAMA: Ramp = ['#08070d', '#15121f', '#2a2540', '#564d7a'];
const HAIR: Ramp = ['#07050b', '#161022', '#2c2140', '#6f5f94'];
const FLESH: Ramp = ['#4d0f1f', '#92233a', '#d04c60', '#ffd2d2'];
const HORN: Ramp = ['#5b5048', '#a89a86', '#dccfb6', '#ffffff'];

export const kokushibo: BossPainter = (p, r, { phase, damage }) => {
  const U = (x: number, y: number) => upper(r, x, y);
  const H = (x: number, y: number) => headAt(r, x, y);
  const blown = r.flare * 4;
  const s = r.sway;

  // Phase 2: blades of flesh growing out of his back.
  if (phase === 2) {
    p.layer(FLESH, (m) => {
      m.poly([U(58, 30), U(84, 8), U(74, 30)]);
      m.poly([U(62, 36), U(92, 28), U(70, 42)]);
      m.poly([U(40, 28), U(20, 6), U(34, 32)]);
    });
    p.line('#ffd2d2', U(60, 30), U(82, 11));
    p.line('#ffd2d2', U(38, 27), U(22, 9));
  }

  // The long ponytail, tied high and streaming back.
  p.layer(HAIR, (m) => m.poly([
    H(50, 9), H(58, 6), H(68, 10), [76 + blown + s, 28], [88 + blown / 2 + s, 38], [80 + s, 36], [84 + blown + s, 52],
    [72 + s, 40], [70, 54], [64, 32], H(55, 18),
  ]));
  p.line('#6f5f94', H(56, 10), [72, 24], [80 + s, 36]);
  p.dot('#c0394f', ...H(54, 8), 3, 3);

  // Far arm in its wide sleeve.
  const farHand: Pt = [r.far[0] + 2, r.far[1] - 1];
  arm(p, HAORI, U(64, 31), farHand, 5.5, 6, 7, 6);
  p.layer(SKIN, (m) => m.ellipse(farHand[0] + 1, farHand[1] + 6, 3, 3));

  // Hakama, planted wide.
  p.layer(HAKAMA, (m) => m.poly([U(40, 46), U(60, 46), [70 + blown, 69], [57, 69], [50, 55], [43, 69], [30, 69]]));
  p.line('#564d7a', U(45, 50), [38, 66]);
  p.line('#564d7a', U(55, 50), [63, 66]);

  // Haori: broad shoulders, hexagon cloth, crossed collar.
  p.layer(HAORI, (m) => m.poly([U(28, 30), U(36, 23), U(62, 23), U(72, 31), U(65, 38), U(62, 52), [70 + blown, 60], U(56, 50), U(40, 50), [31, 60], U(38, 38)]));
  for (let y = 30; y < 50; y += 5) {
    for (let x = 36 + ((y / 5) & 1) * 3; x < 64; x += 7) p.dot('#8a55c0', ...U(x, y), 2, 1);
  }
  p.layer(HAKAMA, (m) => m.poly([U(42, 24), U(56, 24), U(49, 40)]), { bare: true });
  p.line('#d6d2de', U(42, 24), U(49, 40), U(56, 24));
  p.layer(['#5c1220', '#a5253a', '#d9546a', '#ffc4cc'], (m) => m.poly([U(40, 44), U(60, 44), U(60, 49), U(40, 49)]));

  // Face: six eyes in three rows, the flame marks.
  const [hx, hy] = H(48, 18);
  p.layer(SKIN, (m) => {
    m.ellipse(hx, hy, 7.5, 9);
    m.poly([H(42, 20), H(54, 20), H(49, 29), H(46, 29)]);
  });
  p.layer(HAIR, (m) => m.poly([H(39, 15), H(42, 8), H(50, 6), H(57, 10), H(58, 22), H(54, 14), H(47, 11), H(41, 14), H(39, 24)]));
  p.line('#b0283c', H(43, 11), H(45, 13), H(42, 15));
  p.line('#b0283c', H(54, 21), H(52, 25), H(54, 26));
  if (r.face === 'dazed') {
    p.line('#ffcf33', H(43, 15), H(46, 17));
    p.line('#ffcf33', H(50, 15), H(53, 17));
  } else if (r.face !== 'blink') {
    // The pupils roll on their own, row by row.
    for (let row = 0; row < 3; row++) {
      const roll = ((r.frame + row * 3) % 8) < 4 ? 0 : 1;
      const y = 14 + row * 3;
      p.eye('#ffcf33', ...H(43, y), 3, 1);
      p.eye('#ffcf33', ...H(50, y), 3, 1);
      p.dot('#c0142c', ...H(43 + roll + 1, y), 1, 1);
      p.dot('#c0142c', ...H(50 + roll + 1, y), 1, 1);
    }
  }
  const roar = r.face === 'roar' || r.face === 'laugh';
  p.dot('#3a0a12', ...H(45, 24), 7, roar ? 3 : 1);
  if (phase === 2) {
    p.layer(HORN, (m) => {
      m.poly([H(42, 12), H(33, 1), H(46, 9)]);
      m.poly([H(52, 9), H(62, 0), H(56, 12)]);
    });
    p.dot('#ffffff', ...H(45, 25), 1, 3);
    p.dot('#ffffff', ...H(51, 25), 1, 3);
  }

  // The flesh blade, studded with its own eyes and branching teeth.
  const hand: Pt = [r.near[0] + 2, r.near[1] - 4];
  const aim: Record<string, Pt> = { windup: [22, -18], attack: [-6, 4], flex: [-8, -18], dash: [-14, 8] };
  const [dx, dy] = aim[r.pose] ?? [-20, 14];
  const tip: Pt = [Math.max(2, hand[0] + dx), Math.max(3, Math.min(67, hand[1] + dy))];
  p.layer(FLESH, (m) => m.limb(hand[0], hand[1], tip[0], tip[1], 2.6, 1));
  const len = Math.hypot(tip[0] - hand[0], tip[1] - hand[1]) || 1;
  const nx = -(tip[1] - hand[1]) / len, ny = (tip[0] - hand[0]) / len;
  const along = (t: number, off: number): Pt => [hand[0] + (tip[0] - hand[0]) * t + nx * off, hand[1] + (tip[1] - hand[1]) * t + ny * off];
  for (const [t, side] of [[0.35, 1], [0.6, -1], [0.82, 1]] as const) p.layer(FLESH, (m) => m.poly([along(t - 0.08, side * 2), along(t + 0.12, side * 8), along(t + 0.09, side * 2)]));
  p.line('#ffd2d2', along(0.15, -1), along(0.95, 0));
  [0.28, 0.52, 0.74].forEach((t, i) => {
    const shut = r.pose === 'idle' && (r.frame + i * 2) % 8 === 6;
    const [ex, ey] = along(t, 0);
    if (!shut) p.eye('#ffcf33', ex - 1, ey - 1, 2, 1);
  });

  // Near sleeve and the hand on the hilt.
  arm(p, HAORI, U(35, 31), [hand[0] + 5, hand[1] + 1], 6, 6.5, 6, -7);
  p.layer(SKIN, (m) => m.ellipse(hand[0], hand[1], 3.5, 3.5));
  p.layer(['#5b4a12', '#b0912c', '#e8cd5a', '#fff2b0'], (m) => m.ellipse(hand[0] - 3, hand[1] + 1, 1.5, 3.5));

  if (damage >= 1) p.line('#ffd2d2', U(30, 31), U(37, 34), U(35, 38));
  if (damage >= 2) {
    p.line('#ffd2d2', U(60, 28), U(55, 36), U(60, 43));
    p.line('#ffd2d2', H(55, 12), H(52, 18), H(56, 21));
  }
};
