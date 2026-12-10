// Ainz (spectral_lich): high collar, horned pauldrons, an open ribcage with the red orb, the seven-snake staff.
import { type Pt, type Ramp } from './painter';
import { headAt, upper } from './rig';
import { arm, BONE, VOID, type BossPainter } from './parts';

const ROBE: Ramp = ['#0b0820', '#191342', '#2c2368', '#6154b8'];
const ARMOR: Ramp = ['#171022', '#352a52', '#574782', '#9d8ad8'];
const GOLD: Ramp = ['#6b4a12', '#b58a25', '#e8c352', '#fff1b0'];
const ORB: Ramp = ['#5c0710', '#c81e2b', '#ff5560', '#ffd0d4'];

export const ainz: BossPainter = (p, r, { phase, damage }) => {
  const U = (x: number, y: number) => upper(r, x, y);
  const H = (x: number, y: number) => headAt(r, x, y);
  const spread = r.flare * 3 + (phase === 2 ? 6 : 0);

  // Phase 2: a black magic circle turns behind the head.
  if (phase === 2) {
    const [cx, cy] = H(48, 19);
    p.layer(['#1b0b33', '#3b1670', '#5b21b6', '#a78bfa'], (m) => {
      m.ellipse(cx, cy, 21, 20);
      m.cut(() => m.ellipse(cx, cy, 18, 17));
    });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + (r.frame % 8) * 0.065;
      p.dot(i % 3 === 0 ? '#e9d5ff' : '#8b5cf6', cx + Math.cos(a) * 15, cy + Math.sin(a) * 14, 2, 2);
    }
  }

  // Far sleeve and bony hand.
  const farHand: Pt = [r.far[0] + 2, r.far[1] - 2];
  arm(p, ROBE, U(64, 33), farHand, 5, 5, 6.5, 6);
  p.layer(BONE, (m) => m.ellipse(farHand[0] + 1, farHand[1] + 4, 2.5, 3));

  // The robe: wide ragged hem on the floor.
  p.layer(ROBE, (m) => m.poly([
    U(37, 38), U(63, 38), U(68, 50),
    [76 + spread + r.sway, 69], [68 + r.sway, 63], [62, 69], [55 + r.sway, 64], [48, 69], [41 - r.sway, 63], [35, 69],
    [29 - spread + r.sway, 69], [36 - spread / 2, 56], U(33, 48),
  ]));
  // Gold trim down the front, and its shadowed folds.
  p.line('#b58a25', U(43, 44), [40, 60], [36 - spread / 2, 68]);
  p.line('#e8c352', U(55, 44), [58, 60], [62, 68]);
  p.line('#0b0820', U(49, 50), [48 + r.sway, 66]);
  p.line('#6154b8', [66, 55], [71 + spread, 67]);

  // Chest: the robe hangs open over the ribs and the red orb.
  p.layer(VOID, (m) => m.poly([U(41, 28), U(56, 28), U(52, 45), U(46, 46)]), { flat: true });
  for (let i = 0; i < 4; i++) {
    p.line('#c2b9a0', U(42 + i, 31 + i * 3), U(48, 30 + i * 3), U(55 - i, 31 + i * 3));
  }
  p.line('#e9e2cc', U(48, 29), U(48, 42));
  const [ox, oy] = U(48, 38);
  p.layer(ORB, (m) => m.ellipse(ox, oy, phase === 2 ? 5 : 3.5, phase === 2 ? 5 : 3.5));
  p.dot('#ffd0d4', ox - 1, oy - 2, 2, 1);

  // High collar behind the skull.
  p.layer(ROBE, (m) => {
    m.poly([U(40, 30), U(32, 7), U(39, 15), U(45, 24)]);
    m.poly([U(54, 30), U(52, 22), U(60, 13), U(66, 7), U(60, 31)]);
  });
  p.line('#b58a25', U(33, 9), U(41, 28));
  p.line('#b58a25', U(65, 9), U(58, 28));

  // Pauldrons: curved, horned, gold rimmed.
  p.layer(ARMOR, (m) => m.poly([U(24, 35), U(26, 26), U(33, 22), U(42, 26), U(42, 33), U(33, 39)]));
  p.line('#e8c352', U(26, 27), U(33, 23), U(41, 27));
  p.layer(ARMOR, (m) => m.poly([U(55, 26), U(64, 22), U(72, 27), U(74, 35), U(64, 39), U(55, 33)]));
  p.line('#e8c352', U(56, 26), U(64, 23), U(71, 28));
  if (damage < 1) p.layer(GOLD, (m) => m.poly([U(27, 29), U(19, 24), U(12, 11), U(18, 17), U(24, 20), U(33, 24)]));
  else p.layer(GOLD, (m) => m.poly([U(27, 29), U(21, 24), U(23, 21), U(33, 24)]));
  p.layer(GOLD, (m) => m.poly([U(65, 24), U(74, 19), U(86, 8), U(81, 19), U(77, 26), U(71, 28)]));

  // Skull, bowed toward the hero.
  const [sx, sy] = H(47, 18);
  p.layer(BONE, (m) => {
    m.ellipse(sx, sy, 7.5, 8);
    m.poly([H(41, 21), H(52, 21), H(50, 28), H(44, 28)]);
  });
  p.dot('#02010a', ...H(41, 17), 4, 4);
  p.dot('#02010a', ...H(48, 17), 4, 4);
  if (r.face === 'dazed') {
    p.line('#ff5560', H(42, 18), H(44, 20));
    p.line('#ff5560', H(49, 18), H(51, 20));
  } else if (r.face !== 'blink') {
    const lit = r.face === 'hurt' || r.face === 'laugh' ? 1 : 2;
    p.eye('#ff2b3a', ...H(42, 18), 2, lit);
    p.eye('#ff2b3a', ...H(49, 18), 2, lit);
  }
  p.dot('#3d3628', ...H(46, 21), 1, 2);
  const open = r.face === 'roar' || r.face === 'laugh' ? 2 : 0;
  p.dot('#02010a', ...H(43, 24), 9, 1 + open);
  for (let i = 0; i < 4; i++) p.dot('#e9e2cc', ...H(44 + i * 2, 24), 1, 1);
  p.line('#7f7766', H(40, 14), H(44, 11), H(51, 11), H(54, 15));

  // Near sleeve, bone forearm, the staff and the fingers on it.
  const hand = r.near;
  const swing: Record<string, [Pt, Pt]> = {
    attack: [[-6, -10], [24, 6]],
    windup: [[12, -10], [-12, 8]],
    flex: [[-2, -20], [3, 30]],
  };
  const [top, foot] = swing[r.pose] ?? [[-2, -36], [4, 18]];
  const tip: Pt = [Math.max(8, hand[0] + top[0]), Math.max(10, hand[1] + top[1])];
  const butt: Pt = [hand[0] + foot[0], Math.min(68, hand[1] + foot[1])];
  p.layer(GOLD, (m) => m.limb(tip[0], tip[1], butt[0], butt[1], 1.3));
  // Seven snakes crowding the head of the staff.
  p.layer(GOLD, (m) => m.ellipse(tip[0], tip[1], 3.5, 3.5));
  for (const [dx, dy] of [[-6, -1], [-5, -5], [-1, -7], [3, -6], [6, -2], [-6, 3], [5, 3]] as const) {
    p.line('#b58a25', tip, [tip[0] + dx, tip[1] + dy]);
    p.dot('#e8c352', tip[0] + dx - 1, tip[1] + dy - 1, 2, 2);
    p.dot('#ff2b3a', tip[0] + dx - 1, tip[1] + dy - 1, 1, 1);
  }
  p.dot('#67e8f9', tip[0] - 1, tip[1] - 1, 2, 2);

  const joint = arm(p, ROBE, U(35, 33), [hand[0] + 5, hand[1] - 1], 5.5, 5.5, 5, -6);
  p.layer(BONE, (m) => m.limb(joint[0] - 2, joint[1] + 2, hand[0] + 1, hand[1], 2, 1.5));
  p.layer(BONE, (m) => m.ellipse(hand[0], hand[1], 3, 3));
  const tap = r.pose === 'idle' && r.frame % 4 === 1 ? 1 : 0;
  for (let i = 0; i < 3; i++) p.line('#e9e2cc', [hand[0] - 1, hand[1] - 2 + i * 2], [hand[0] - 4, hand[1] - 2 + i * 2 - (i === 0 ? tap : 0)]);

  // Blue souls winding round the hem.
  for (let i = 0; i < 7; i++) {
    const x = 28 + ((i * 11 + r.frame * 3) % 48);
    const y = 66 - ((i * 5 + r.frame) % 7);
    p.dot(i % 2 ? '#67e8f9' : '#38bdf8', x, y, 1, 2);
    p.dot('#e0f2fe', x, y, 1, 1);
  }
};
