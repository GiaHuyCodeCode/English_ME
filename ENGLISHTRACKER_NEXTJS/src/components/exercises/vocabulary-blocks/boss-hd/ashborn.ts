// Ashborn (shadow_monarch): a horned crown, a cloak of shadow spread like wings, no face but the eyes.
import { type Pt, type Ramp } from './painter';
import { headAt, upper } from './rig';
import { arm, limb2, VOID, type BossPainter } from './parts';

const CLOAK: Ramp = ['#150b30', '#2a1963', '#43299a', '#8a63ee'];
const ARMOR: Ramp = ['#161033', '#342b66', '#5b4ca0', '#b6a6ff'];
const FLAME: Ramp = ['#2e1065', '#5b21b6', '#8b5cf6', '#ddd6fe'];
const SOLDIER: Ramp = ['#0b0618', '#190f33', '#2f1c5e', '#6d28d9'];

export const ashborn: BossPainter = (p, r, { phase, damage }) => {
  const U = (x: number, y: number) => upper(r, x, y);
  const H = (x: number, y: number) => headAt(r, x, y);
  const open = r.flare * 3 + (phase === 2 ? 5 : 0);
  const s = r.sway;

  // Shadow soldiers waiting behind him.
  for (const [x, i] of [[9, 0], [87, 3], [78, 5]] as const) {
    const bob = ((r.frame + i) % 8) < 4 ? 0 : 1;
    p.layer(SOLDIER, (m) => {
      m.ellipse(x, 52 + bob, 4, 5);
      m.poly([[x - 7, 69], [x - 5, 57 + bob], [x + 5, 57 + bob], [x + 7, 69]]);
    });
    p.eye('#a78bfa', x - 3, 51 + bob, 1, 1);
    p.eye('#a78bfa', x + 1, 51 + bob, 1, 1);
  }

  // The cloak, spread like two torn wings.
  p.layer(CLOAK, (m) => m.poly([
    U(42, 26), U(24 - open, 12 - r.flare), [16 - open + s, 28], [6 - open, 33], [15 - open / 2, 39], [5 + s, 52], [19, 48],
    [14 + s, 66], [30, 56], [34, 69], U(44, 48),
  ]));
  p.layer(CLOAK, (m) => m.poly([
    U(58, 26), U(76 + open, 10 - r.flare), [82 + open + s, 27], [92 + open / 2, 32], [83, 40], [93 + s, 54], [79, 49],
    [84 + s, 66], [70, 57], [66, 69], U(56, 48),
  ]));
  p.line('#5b34c0', U(40, 28), U(24 - open, 14), [10, 33]);
  p.line('#5b34c0', U(60, 28), U(76 + open, 12), [90, 33]);
  p.line('#2b1860', U(42, 34), [16, 49]);
  p.line('#2b1860', U(58, 34), [84, 50]);

  // Far arm with its claws.
  const claws = (hand: Pt, dir: -1 | 1, reach: number) => {
    p.layer(ARMOR, (m) => m.ellipse(hand[0], hand[1], 4, 4));
    for (let i = 0; i < 4; i++) {
      const y = hand[1] - 4 + i * 3;
      p.line('#c4b5fd', [hand[0] + dir * 2, y], [hand[0] + dir * (reach - 2), y + 1], [hand[0] + dir * reach, y + 4]);
    }
  };
  const farHand: Pt = [r.far[0] + 2, r.far[1] - 3];
  arm(p, ARMOR, U(65, 30), farHand, 5, 4, 4, 6);
  claws(farHand, 1, 7);

  // Legs and greaves.
  limb2(p, ARMOR, U(44, 48), [40, 58], [37, 66], 5.5, 4, 3.5);
  limb2(p, ARMOR, U(56, 48), [61, 58], [64, 66], 5.5, 4, 3.5);
  p.layer(ARMOR, (m) => m.poly([[29, 69], [34, 63], [41, 64], [41, 69]]));
  p.layer(ARMOR, (m) => m.poly([[60, 69], [60, 64], [68, 63], [71, 69]]));
  p.dot('#8b5cf6', 37, 57, 3, 2);
  p.dot('#8b5cf6', 61, 57, 3, 2);

  // Torso: a V of black plate split by violet light.
  p.layer(ARMOR, (m) => m.poly([U(32, 26), U(44, 23), U(58, 23), U(68, 27), U(58, 49), U(50, 52), U(42, 49)]));
  p.line('#8b5cf6', U(50, 28), U(50, 48));
  p.line('#8b5cf6', U(38, 29), U(50, 37), U(62, 29));
  p.line('#6d4fd6', U(43, 43), U(50, 47), U(57, 43));
  const [cx, cy] = U(50, 37);
  p.dot('#ddd6fe', cx - 1, cy - 1, 3, 3);

  // Spiked pauldrons.
  p.layer(ARMOR, (m) => m.poly([U(23, 33), U(22, 22), U(14, 14), U(29, 21), U(31, 14), U(37, 23), U(42, 28), U(33, 36)]));
  if (damage < 2) p.layer(ARMOR, (m) => m.poly([U(58, 28), U(63, 22), U(69, 13), U(71, 21), U(86, 14), U(77, 22), U(77, 33), U(66, 36)]));
  else p.layer(ARMOR, (m) => m.poly([U(60, 27), U(70, 24), U(73, 33), U(64, 35)]));
  p.line('#8b76e0', U(25, 25), U(39, 28));

  // The head: a void, a horned crown, two violet eyes.
  const rise = phase === 2 ? 3 : 0;
  const [hx, hy] = H(47, 19);
  p.layer(VOID, (m) => m.ellipse(hx, hy, 7, 8), { flat: true });
  const crown: Pt[] = [H(39, 16), H(32, 6 - rise), H(39, 10), H(40, 2 - rise), H(45, 10), H(48, 1 - rise), H(51, 10), H(57, 2 - rise), H(57, 10), H(64, 6 - rise), H(56, 16), H(52, 13), H(44, 13)];
  if (damage >= 1) crown.splice(7, 1, H(55, 7));
  p.layer(ARMOR, (m) => m.poly(crown));
  p.line('#8b5cf6', H(40, 14), H(48, 11), H(56, 14));
  p.dot('#ddd6fe', ...H(47, 11), 2, 2);
  if (r.face === 'dazed') {
    p.line('#a855f7', H(42, 18), H(45, 21));
    p.line('#a855f7', H(50, 18), H(53, 21));
  } else if (r.face !== 'blink') {
    p.eye('#c77dff', ...H(42, 19), 3, r.face === 'hurt' || r.face === 'laugh' ? 1 : 2);
    p.eye('#c77dff', ...H(50, 19), 3, r.face === 'hurt' || r.face === 'laugh' ? 1 : 2);
  }
  if (r.face === 'roar' || r.face === 'laugh') {
    p.dot('#7c3aed', ...H(44, 24), 8, 2);
    p.dot('#ddd6fe', ...H(45, 24), 1, 1);
    p.dot('#ddd6fe', ...H(50, 24), 1, 1);
  }

  // Phase 2: the crown burns with shadow fire.
  if (phase === 2) {
    for (let i = 0; i < 5; i++) {
      const flick = (r.frame + i * 3) % 4;
      const [fx, fy] = H(34 + i * 7, 6 + (i & 1) * 2);
      p.layer(FLAME, (m) => m.limb(fx, fy + 3, fx + (flick - 1.5) * 1.5, fy - 7 - flick * 2, 2.2, 0.6));
    }
    p.line('#b6a6ff', H(40, 14), H(48, 11), H(56, 14));
  }

  // Near arm: long claws reaching for the hero.
  const hand = r.near;
  arm(p, ARMOR, U(33, 30), [hand[0] + 3, hand[1] - 1], 5.5, 4.5, 4, -7);
  claws(hand, -1, r.pose === 'attack' ? 8 : 10);

  // Embers of shadow rising off him.
  for (let i = 0; i < 6; i++) {
    const t = (r.frame + i * 3) % 12;
    p.dot(t < 6 ? '#a78bfa' : '#5b21b6', 24 + ((i * 17) % 52), 64 - t * 3, 1, t < 6 ? 2 : 1);
  }
};
