// Sukuna (curse_king): four arms, spiked hair, four eyes, a second mouth on the belly, black marks.
import { type Pt, type Ramp } from './painter';
import { headAt, upper } from './rig';
import { arm, BONE, SKIN, type BossPainter } from './parts';

const HAIR: Ramp = ['#7c2c46', '#cf5875', '#f492a4', '#ffd8de'];
const CLOTH: Ramp = ['#676172', '#a39daf', '#d6d2de', '#ffffff'];
const SASH: Ramp = ['#14101c', '#2b2338', '#473a5a', '#7a679a'];
const MARK = '#140a12';

export const sukuna: BossPainter = (p, r, { phase, damage }) => {
  const U = (x: number, y: number) => upper(r, x, y);
  const H = (x: number, y: number) => headAt(r, x, y);

  // Phase 2: a throne of bones rises behind him.
  if (phase === 2) {
    p.layer(BONE, (m) => m.poly([[22, 69], [20, 22], [27, 34], [30, 10], [38, 26], [50, 3], [62, 26], [70, 10], [73, 34], [82, 22], [80, 69]]));
    p.layer(SASH, (m) => m.poly([[30, 66], [31, 28], [50, 18], [70, 28], [71, 66]]), { bare: true });
    for (const [x, y] of [[25, 44], [77, 44], [26, 58], [76, 58], [50, 12]] as const) {
      p.layer(BONE, (m) => m.ellipse(x, y, 4, 4));
      p.dot(MARK, x - 2, y - 1, 2, 2);
      p.dot(MARK, x + 1, y - 1, 2, 2);
    }
  }

  // Lower pair of arms first, then the far upper one.
  const fist = (hand: Pt) => {
    p.layer(SKIN, (m) => m.ellipse(hand[0], hand[1], 4, 4));
    p.line('#7d4a38', [hand[0] - 3, hand[1] + 1], [hand[0] + 2, hand[1] + 1]);
  };
  const marked = (shoulder: Pt, hand: Pt, bend: number, size: number) => {
    const joint = arm(p, SKIN, shoulder, hand, size, size - 1.5, size - 2.5, bend);
    const mid: Pt = [(joint[0] + hand[0]) / 2, (joint[1] + hand[1]) / 2];
    p.line(MARK, [mid[0] - 3, mid[1] - 2], [mid[0] + 3, mid[1] + 2]);
    p.line(MARK, [mid[0] - 3, mid[1] + 1], [mid[0] + 3, mid[1] + 5]);
    fist(hand);
  };
  marked(U(62, 37), [Math.min(90, r.far[0] + 6), Math.min(62, r.far[1] + 11)], 5, 5);
  marked(U(38, 37), [r.near[0] + 12, Math.min(63, r.near[1] + 12)], -5, 5);
  marked(U(67, 28), [r.far[0] + 3, r.far[1] - 7], 8, 6.5);

  // Hakama wide to the floor.
  p.layer(CLOTH, (m) => m.poly([U(38, 47), U(62, 47), [72 + r.flare, 69], [56, 69], [50, 57], [44, 69], [28 - r.flare, 69]]));
  p.line('#676172', U(43, 50), [36, 67]);
  p.line('#676172', U(57, 50), [65, 67]);
  p.line('#676172', U(50, 52), [50, 58]);
  p.layer(SASH, (m) => m.poly([U(37, 45), U(63, 45), U(62, 51), U(38, 51)]));
  p.layer(SASH, (m) => m.poly([U(46, 50), U(52, 50), [54 + r.sway, 62], [48 + r.sway, 62]]));

  // Bare chest, shoulders twice a hero's width.
  p.layer(SKIN, (m) => m.poly([U(28, 28), U(38, 23), U(60, 23), U(71, 29), U(62, 46), U(38, 46)]));
  p.line('#7d4a38', U(49, 26), U(49, 36));
  p.line('#7d4a38', U(34, 33), U(41, 36), U(48, 34));
  p.line('#7d4a38', U(50, 34), U(57, 36), U(65, 33));
  p.line(MARK, U(31, 28), U(40, 30), U(45, 27));
  p.line(MARK, U(53, 27), U(58, 30), U(68, 28));
  p.line(MARK, U(36, 38), U(40, 44));
  p.line(MARK, U(62, 38), U(58, 44));
  if (damage >= 1) p.line('#c8423f', U(40, 29), U(46, 33), U(44, 37));
  if (damage >= 2) {
    p.line('#c8423f', U(57, 30), U(53, 37), U(60, 42));
    // The sash is cut through and the hakama torn open.
    p.layer(SKIN, (m) => m.poly([U(54, 45), U(61, 44), U(58, 58)]), { bare: true });
    p.line('#c8423f', U(55, 46), U(58, 56));
  }

  // The mouth on the belly.
  const gape = r.face === 'roar' || r.face === 'laugh' ? 7 : r.frame % 8 < 4 ? 3 : 4;
  p.layer(['#2b0610', '#5c0f1e', '#8f1d30', '#e0596b'], (m) => m.poly([U(39, 38), U(48, 36), U(59, 38), U(55, 38 + gape), U(49, 39 + gape), U(43, 38 + gape)]));
  for (let i = 0; i < 6; i++) {
    p.dot('#f8f4ea', ...U(41 + i * 3, 38), 2, 2);
    if (gape > 3) p.dot('#f8f4ea', ...U(43 + i * 2.4, 37 + gape), 1, 2);
  }
  if (gape > 5) p.dot('#e0596b', ...U(45, 42), 8, 2);

  // Head, hair and the four eyes.
  const [hx, hy] = H(47, 18);
  p.layer(SKIN, (m) => {
    m.ellipse(hx, hy, 7, 8);
    m.poly([H(41, 19), H(54, 19), H(48, 28), H(45, 27)]);
  });
  p.layer(HAIR, (m) => m.poly([
    H(38, 18), H(33, 11), H(40, 11), H(37, 3), H(45, 7), H(47, 0), H(52, 7), H(59, 2), H(57, 10), H(65, 11), H(57, 15), H(60, 22), H(54, 17), H(53, 12), H(43, 12), H(40, 14),
  ]));
  p.line(MARK, H(46, 12), H(47, 16));
  p.line(MARK, H(41, 21), H(44, 24));
  p.line(MARK, H(55, 20), H(52, 24));
  if (r.face === 'dazed') {
    p.line('#ff2d55', H(42, 15), H(44, 17));
    p.line('#ff2d55', H(50, 15), H(52, 17));
  } else if (r.face !== 'blink') {
    p.eye('#ff2d55', ...H(42, 15), 2, r.face === 'hurt' ? 1 : 2);
    p.eye('#ff2d55', ...H(50, 15), 2, r.face === 'hurt' ? 1 : 2);
    p.eye('#ff7a90', ...H(42, 20), 2, 1);
    p.eye('#ff7a90', ...H(51, 20), 2, 1);
  }
  const grin = r.face === 'roar' || r.face === 'laugh';
  p.dot(MARK, ...H(44, 23), 8, grin ? 3 : 1);
  if (grin) for (let i = 0; i < 4; i++) p.dot('#f8f4ea', ...H(44 + i * 2, 23), 1, 1);

  // Near upper arm: the cutting hand.
  marked(U(31, 28), [r.near[0], r.near[1] - 6], -8, 7);

  // Idle: a finger flicks and a slash appears in the air.
  const flick = r.frame % 8;
  if (flick >= 3 && flick <= 5) {
    const [x, y] = [r.near[0] - 6 - (flick - 3) * 3, r.near[1] - 14 + (flick - 3) * 4];
    p.line('#ff2d55', [x + 8, y - 6], [x - 4, y + 4]);
    p.line('#ffd6de', [x + 6, y - 5], [x - 2, y + 2]);
  }
};
