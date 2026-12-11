// Kaido (storm_dragon): long horns, a bare wall of a chest with its cross scar, and the spiked club.
import { type Pt, type Ramp } from './painter';
import { headAt, upper } from './rig';
import { arm, limb2, SKIN, type BossPainter } from './parts';

const HAIR: Ramp = ['#06050a', '#14111d', '#2a2438', '#574d70'];
const HORN: Ramp = ['#4a3b2c', '#8d7458', '#c9ad86', '#fff0d4'];
const IRON: Ramp = ['#0b0d13', '#232834', '#414a5e', '#aab6cc'];
const PANTS: Ramp = ['#170c28', '#2e1850', '#4a2a7a', '#8a5cc4'];
const SCALE: Ramp = ['#06313a', '#0e6070', '#1ea0a6', '#a5f3e8'];
const ROPE: Ramp = ['#6b4a12', '#a8842a', '#dbb94e', '#fff0b0'];

export const kaido: BossPainter = (p, r, { phase, damage }) => {
  const U = (x: number, y: number) => upper(r, x, y);
  const H = (x: number, y: number) => headAt(r, x, y);
  const s = r.sway;

  // Phase 2: half dragon — the tail curls round behind.
  if (phase === 2) {
    p.layer(SCALE, (m) => {
      m.limb(62, 54, 82, 60 + s, 7, 5.5);
      m.limb(82, 60 + s, 91, 46 + s, 5.5, 3);
      m.limb(91, 46 + s, 84, 36, 3, 1.5);
    });
    for (const [x, y] of [[70, 50], [79, 53], [89, 50], [90, 42]] as const) p.layer(HORN, (m) => m.poly([[x - 2, y + 2 + s], [x + 2, y - 5 + s], [x + 3, y + 2 + s]]));
  }

  // Wild hair behind the shoulders.
  p.layer(HAIR, (m) => m.poly([
    H(44, 8), H(58, 8), H(70, 16), [82 + r.flare * 3 + s, 30], [74 + s, 30], [84 + s, 46], [68, 40], [66, 52], H(56, 30),
    H(38, 28), [30 - s, 34], H(36, 16),
  ]));

  // Legs.
  limb2(p, PANTS, U(42, 48), [36, 57], [34, 65], 8, 6, 4.5);
  limb2(p, PANTS, U(58, 48), [65, 57], [67, 65], 8, 6, 4.5);
  p.layer(IRON, (m) => m.poly([[27, 69], [29, 63], [39, 63], [40, 69]]));
  p.layer(IRON, (m) => m.poly([[62, 69], [62, 63], [72, 63], [75, 69]]));

  // Far arm.
  const farHand: Pt = [r.far[0] + 3, r.far[1] - 2];
  const farJoint = arm(p, SKIN, U(70, 30), farHand, 8, 6.5, 5.5, 7);
  p.layer(SKIN, (m) => m.ellipse(farHand[0], farHand[1] + 3, 5.5, 5.5));
  p.line('#14111d', [farJoint[0] - 3, farJoint[1]], [farJoint[0] + 4, farJoint[1] + 3]);

  // The chest: huge, bare, scarred.
  p.layer(SKIN, (m) => m.poly([U(23, 30), U(34, 22), U(64, 22), U(77, 30), U(65, 40), U(62, 50), U(38, 50), U(35, 40)]));
  p.line('#7d4a38', U(50, 25), U(50, 34));
  p.line('#7d4a38', U(32, 34), U(40, 38), U(49, 35));
  p.line('#7d4a38', U(51, 35), U(60, 38), U(68, 34));
  p.line('#f3c4b0', U(42, 37), U(58, 49));
  p.line('#f3c4b0', U(58, 37), U(42, 49));
  p.line('#8a3a30', U(43, 37), U(59, 49));
  p.line('#8a3a30', U(59, 37), U(43, 49));
  // Dragon-scale tattoo over the shoulder.
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 4; i++) {
      const [x, y] = U(60 + i * 4 + (row & 1) * 2, 26 + row * 3);
      p.dot('#1f4f7a', x, y, 2, 1);
      p.dot('#1f4f7a', x + 1, y + 1, 1, 1);
    }
  }
  if (phase === 2) {
    for (let row = 0; row < 5; row++) {
      for (let i = 0; i < 4; i++) {
        const [x, y] = U(26 + i * 4 + (row & 1) * 2, 27 + row * 3);
        p.layer(SCALE, (m) => m.ellipse(x + 1, y + 1, 2, 1.6), { bare: true });
      }
    }
  }
  // Rope belt with its knot.
  p.layer(ROPE, (m) => m.poly([U(37, 47), U(63, 47), U(62, 53), U(38, 53)]));
  for (let x = 40; x < 62; x += 4) p.line('#6b4a12', U(x, 48), U(x + 2, 52));
  p.layer(ROPE, (m) => {
    m.limb(...U(48, 52), 45 + s, 62, 2.5, 1);
    m.limb(...U(52, 52), 55 + s, 62, 2.5, 1);
  });

  // Head: horns, beard and the long moustache.
  const [hx, hy] = H(47, 18);
  p.layer(SKIN, (m) => {
    m.ellipse(hx, hy, 8, 8);
    m.poly([H(40, 19), H(55, 19), H(52, 27), H(43, 27)]);
  });
  p.layer(HAIR, (m) => m.poly([H(38, 15), H(41, 8), H(48, 6), H(55, 9), H(57, 18), H(53, 12), H(47, 11), H(42, 13)]));
  p.layer(HORN, (m) => {
    m.poly([H(40, 13), H(31, 12), H(22, 7), H(20, 1), H(28, 5), H(36, 7), H(45, 9)]);
    m.poly([H(51, 9), H(61, 7), H(69, 3), H(76, 1), H(72, 8), H(63, 13), H(55, 14)]);
  });
  p.line('#4a3b2c', H(34, 6), H(37, 10));
  p.line('#4a3b2c', H(61, 7), H(63, 10));
  p.line('#14111d', H(41, 15), H(46, 16));
  p.line('#14111d', H(50, 16), H(55, 14));
  if (r.face === 'dazed') {
    p.line('#ffd84d', H(42, 16), H(44, 18));
    p.line('#ffd84d', H(50, 16), H(52, 18));
  } else if (r.face !== 'blink') {
    p.eye('#ffd84d', ...H(42, 17), 3, r.face === 'hurt' ? 1 : 2);
    p.eye('#ffd84d', ...H(50, 17), 3, r.face === 'hurt' ? 1 : 2);
  }
  const roar = r.face === 'roar' || r.face === 'laugh';
  p.dot('#2a070c', ...H(43, 22), 10, roar ? 4 : 1);
  if (roar) for (let i = 0; i < 5; i++) p.dot('#f4efe2', ...H(43 + i * 2, 22), 1, i % 2 ? 1 : 2);
  p.layer(HAIR, (m) => m.poly([H(42, 26), H(54, 26), H(52, 31), H(49, 28), H(46, 33)]));
  p.line('#2a2438', H(45, 21), H(37, 23), H(32 - s, 31), H(34 - s, 36));
  p.line('#2a2438', H(51, 21), H(59, 23), H(63 + s, 31), H(61 + s, 36));

  // The kanabo: a studded iron club taller than a hero.
  const hand: Pt = [r.near[0] + 2, r.near[1] - 3];
  const aim: Record<string, Pt> = { windup: [30, -4], attack: [-4, 8], flex: [8, -18], dash: [24, -16] };
  const [dx, dy] = aim[r.pose] ?? [-8, 20];
  const head: Pt = [Math.max(6, Math.min(90, hand[0] + dx)), Math.max(6, Math.min(64, hand[1] + dy))];
  p.layer(IRON, (m) => m.limb(hand[0] - dx * 0.15, hand[1] - dy * 0.15, head[0], head[1], 1.8, 5));
  for (let i = 0; i < 4; i++) {
    const t = 0.45 + i * 0.17;
    const x = hand[0] + (head[0] - hand[0]) * t, y = hand[1] + (head[1] - hand[1]) * t;
    p.dot('#aab6cc', x - 5, y - 1, 2, 2);
    p.dot('#aab6cc', x + 3, y - 1, 2, 2);
    p.dot('#e6ecf8', x - 1, y, 1, 1);
  }
  // Black-and-red lightning crawling over the club.
  const bolt = r.frame % 3;
  p.line('#09040a', [head[0] - 6, head[1] - 8 + bolt], [head[0] - 2, head[1] - 4], [head[0] - 7, head[1] + bolt], [head[0] - 3, head[1] + 6]);
  p.line('#ef2b3c', [head[0] + 7, head[1] - 7 - bolt], [head[0] + 3, head[1] - 2], [head[0] + 8 - bolt, head[1] + 2], [head[0] + 4, head[1] + 7]);

  const joint = arm(p, SKIN, U(29, 30), [hand[0] + 4, hand[1]], 9, 7, 6, -8);
  p.layer(IRON, (m) => m.limb(hand[0] + 5, hand[1], hand[0] + 9, hand[1] + (joint[1] - hand[1]) * 0.3, 5.5, 5.5));
  p.layer(SKIN, (m) => m.ellipse(hand[0], hand[1], 5.5, 5.5));
  p.line('#7d4a38', [hand[0] - 4, hand[1] + 1], [hand[0] + 3, hand[1] + 1]);

  if (phase === 2) {
    // Scales climbing both arms and the cheek.
    const patch = (cx: number, cy: number, n: number) => {
      for (let i = 0; i < n; i++) p.layer(SCALE, (m) => m.ellipse(cx + (i % 3) * 4 - 4 + (Math.floor(i / 3) & 1) * 2, cy + Math.floor(i / 3) * 3 - 3, 2, 1.7), { bare: true });
    };
    patch(joint[0], joint[1], 9);
    patch(...U(29, 31), 6);
    patch(farJoint[0], farJoint[1], 6);
    p.line('#1ea0a6', H(54, 18), H(55, 24), H(52, 26));
    p.line('#a5f3e8', H(40, 18), H(41, 23));
  }

  // Black smoke breathed out.
  const [mx, my] = H(39, 23);
  for (let i = 0; i < 4; i++) {
    const t = (r.frame + i * 2) % 8;
    p.dot(t < 4 ? '#1b1624' : '#3b3350', mx - 3 - t * 2, my - ((t * t) >> 4) + (i % 2), 2, 2);
  }
  if (damage >= 1) p.line('#8a1a22', U(30, 28), U(37, 33), U(34, 39));
  if (damage >= 2) p.line('#8a1a22', U(68, 27), U(62, 34), U(66, 42), U(58, 46));
};
