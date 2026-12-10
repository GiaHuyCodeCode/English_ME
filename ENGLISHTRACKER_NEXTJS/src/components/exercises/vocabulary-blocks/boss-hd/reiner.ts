// Reiner (crimson_juggernaut): the tallest of the eight, layered plates over red muscle, a lipless jaw.
import { type Pt, type Ramp } from './painter';
import { headAt, upper, type Rig } from './rig';
import { arm, limb2, type BossPainter } from './parts';

const PLATE: Ramp = ['#4b4552', '#8f8794', '#c8c0c9', '#ffffff'];
const MUSCLE: Ramp = ['#430b12', '#86202b', '#c0404a', '#ff9a9a'];
const GUM: Ramp = ['#2a0509', '#5c0f18', '#8a2530', '#c0404a'];
const HAIR: Ramp = ['#6d5a2a', '#a98d44', '#d9bd6a', '#fff0b0'];

export const reiner: BossPainter = (p, base, { phase, damage }) => {
  // Without its knee plates it crouches into a charge.
  const r: Rig = phase === 2 ? { ...base, lean: base.lean - 7, crouch: base.crouch + 5, head: [base.head[0] - 2, base.head[1] + 3] } : base;
  const U = (x: number, y: number) => upper(r, x, y);
  const H = (x: number, y: number) => headAt(r, x, y);

  // Legs: muscle, shin plates, knee plates until phase 2.
  const leg = (hip: Pt, knee: Pt, foot: Pt) => {
    limb2(p, MUSCLE, hip, knee, foot, 7, 5.5, 4.5);
    p.line('#430b12', [hip[0], hip[1] + 3], [knee[0] + 1, knee[1] - 2]);
    p.layer(PLATE, (m) => m.poly([[knee[0] - 5, knee[1] + 3], [knee[0] + 5, knee[1] + 3], [foot[0] + 5, 66], [foot[0] - 4, 66]]));
    if (phase === 1) p.layer(PLATE, (m) => m.poly([[knee[0] - 6, knee[1] - 4], [knee[0], knee[1] - 7], [knee[0] + 6, knee[1] - 4], [knee[0] + 3, knee[1] + 3], [knee[0] - 4, knee[1] + 3]]));
    else p.line('#ff9a9a', [knee[0] - 3, knee[1] - 3], [knee[0] + 2, knee[1]]);
    p.layer(PLATE, (m) => m.poly([[foot[0] - 7, 69], [foot[0] - 4, 63], [foot[0] + 5, 63], [foot[0] + 6, 69]]));
  };
  leg(U(42, 47), [37, 56 + r.crouch / 2], [34, 66]);
  leg(U(58, 47), [64, 56 + r.crouch / 2], [66, 66]);

  // Far arm.
  const forearm = (joint: Pt, hand: Pt) => {
    p.layer(PLATE, (m) => m.limb((joint[0] + hand[0]) / 2, (joint[1] + hand[1]) / 2, hand[0], hand[1], 5.5, 6.5));
    p.layer(PLATE, (m) => m.ellipse(hand[0], hand[1] + 3, 6, 6));
    for (let i = 0; i < 3; i++) p.line('#4b4552', [hand[0] - 4 + i * 4, hand[1] + 4], [hand[0] - 4 + i * 4, hand[1] + 8]);
  };
  const farHand: Pt = [r.far[0] + 3, r.far[1] - 1];
  forearm(arm(p, MUSCLE, U(68, 26), farHand, 7, 5, 4.5, 7), farHand);

  // Trunk: muscle with plates strapped over it.
  p.layer(MUSCLE, (m) => m.poly([U(30, 18), U(70, 18), U(66, 34), U(60, 50), U(40, 50), U(34, 34)]));
  for (let y = 36; y < 48; y += 4) p.line('#430b12', U(41, y), U(59, y));
  p.line('#430b12', U(50, 20), U(50, 49));
  p.line('#ff9a9a', U(38, 38), U(41, 46));
  p.line('#ff9a9a', U(62, 38), U(59, 46));
  if (phase === 1 && damage < 2) {
    p.layer(PLATE, (m) => m.poly([U(31, 21), U(48, 20), U(48, 33), U(41, 36), U(34, 31)]));
    p.line('#4b4552', U(35, 27), U(47, 27));
  } else {
    p.line('#ff9a9a', U(34, 23), U(40, 29), U(37, 33));
    p.line('#ff9a9a', U(40, 29), U(46, 31));
  }
  if (phase === 1) {
    p.layer(PLATE, (m) => m.poly([U(52, 20), U(69, 21), U(66, 31), U(59, 36), U(52, 33)]));
    p.line('#4b4552', U(53, 27), U(65, 27));
    p.layer(PLATE, (m) => m.poly([U(43, 37), U(57, 37), U(55, 42), U(45, 42)]));
  } else {
    // The plates are off the front: raw muscle, glowing between the fibres.
    for (let i = 0; i < 4; i++) p.line('#ff9a9a', U(53 + i * 4, 22 + i), U(51 + i * 2, 33 + i));
    p.line('#ffd23f', U(50, 26), U(50, 44));
  }
  p.layer(PLATE, (m) => m.poly([U(40, 47), U(60, 47), U(56, 53), U(50, 50), U(44, 53)]));

  // Pauldrons with their spikes.
  p.layer(PLATE, (m) => m.poly([U(18, 26), U(21, 16), U(31, 12), U(41, 18), U(38, 28), U(26, 32)]));
  p.line('#4b4552', U(22, 23), U(37, 20));
  if (damage < 1) p.layer(PLATE, (m) => m.poly([U(21, 18), U(9, 6), U(27, 14)]));
  p.layer(PLATE, (m) => m.poly([U(60, 18), U(70, 12), U(80, 16), U(83, 26), U(74, 32), U(63, 28)]));
  p.line('#4b4552', U(64, 20), U(79, 23));
  p.layer(PLATE, (m) => m.poly([U(73, 14), U(88, 5), U(80, 18)]));

  // Neck of cords, then the head: pointed skull, lipless clenched teeth.
  p.layer(MUSCLE, (m) => m.poly([H(43, 19), H(58, 19), U(60, 24), U(41, 24)]));
  p.line('#430b12', H(47, 20), U(45, 23));
  p.line('#430b12', H(54, 20), U(56, 23));
  p.layer(PLATE, (m) => m.poly([H(39, 17), H(38, 9), H(45, 2), H(52, 4), H(59, 10), H(59, 18), H(50, 21), H(41, 21)]));
  p.layer(HAIR, (m) => m.poly([H(50, 4), H(58, 8), H(62, 17), H(57, 13), H(56, 8)]), { bare: true });
  p.layer(GUM, (m) => m.poly([H(39, 14), H(56, 14), H(53, 22), H(42, 22)]));
  const gape = r.face === 'roar' || r.face === 'laugh' ? 2 : 0;
  for (let i = 0; i < 7; i++) {
    p.dot('#f4efe2', ...H(40 + i * 2, 16), 1, 3);
    p.dot('#f4efe2', ...H(41 + i * 2, 19 + gape), 1, 2);
  }
  if (gape) p.dot('#1a0206', ...H(41, 19), 14, gape);
  p.layer(PLATE, (m) => m.poly([H(38, 9), H(46, 8), H(46, 13), H(39, 14)]), { bare: true });
  p.layer(PLATE, (m) => m.poly([H(51, 8), H(59, 10), H(57, 14), H(51, 13)]), { bare: true });
  p.layer(PLATE, (m) => m.poly([H(47, 6), H(50, 7), H(49, 15), H(46, 17)]), { bare: true });
  if (r.face === 'dazed') {
    p.line('#ffd23f', H(41, 10), H(44, 12));
    p.line('#ffd23f', H(52, 10), H(55, 12));
  } else if (r.face !== 'blink') {
    p.eye('#ffd23f', ...H(42, 11), 2, r.face === 'hurt' ? 1 : 2);
    p.eye('#ffd23f', ...H(52, 11), 2, r.face === 'hurt' ? 1 : 2);
  }

  // Near arm: the hammering fist.
  const hand: Pt = [r.near[0], r.near[1] - 1];
  forearm(arm(p, MUSCLE, U(31, 26), hand, 7.5, 5.5, 5, -7), hand);

  // Steam from the mouth and grit shaken off the plates.
  const [mx, my] = H(38, 20);
  for (let i = 0; i < 4; i++) {
    const t = (r.frame + i * 2) % 8;
    p.dot(t < 4 ? '#f1f5f9' : '#94a3b8', mx - 2 - t * 2, my - ((t * t) >> 3) - (i % 2), t < 4 ? 2 : 1, t < 4 ? 2 : 1);
  }
  if (phase === 2) {
    // Titan heat pouring off its back.
    for (let i = 0; i < 6; i++) {
      const t = (r.frame + i * 3) % 8;
      const [x, y] = U(60 + i * 5, 16);
      p.dot(t < 4 ? '#f8fafc' : '#9ca8bd', x + (t >> 1), y - t * 2 - (i % 3), t < 5 ? 3 : 2, t < 5 ? 3 : 2);
    }
  }
  for (let i = 0; i < 4; i++) {
    const t = (r.frame * 3 + i * 7) % 18;
    p.dot('#8f8794', 24 + i * 15, 44 + t + (i % 2) * 4 > 68 ? 68 : 44 + t + (i % 2) * 4, 1, 1);
  }
};
