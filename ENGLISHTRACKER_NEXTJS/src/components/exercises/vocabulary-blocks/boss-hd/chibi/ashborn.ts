// Ashborn, chibi: a faceless black helm with violet eyes, a cape of rising shadow, and a greatsword of dark light.
import type { Ramp } from '../painter';
import type { BossPainter } from '../parts';
import { ctxOf, fist, legs, torso, type Chibi } from './kit';

const ARMOR: Ramp = ['#05030a', '#150d24', '#2a1c48', '#5b3a9a'];
const CAPE: Ramp = ['#07040f', '#1a0f33', '#341c66', '#7a4ad8'];
const VIOLET: Ramp = ['#3b0764', '#8b3ff0', '#c8a0ff', '#f5ecff'];
const C: Chibi = { skin: ARMOR, cloth: ARMOR, trim: VIOLET, boots: ARMOR, eye: '#d8b4ff' };

export const ashborn: BossPainter = (p, r, { phase, damage }) => {
  const { U, H } = ctxOf(r);
  const fl = r.flare * 3 + (phase === 2 ? 5 : 0);
  // Phase 2: a column of shadow soldiers rising behind.
  if (phase === 2) for (let i = 0; i < 5; i++) { const x = 8 + i * 19; p.layer(['#05030a', '#12091f', '#241240', '#4a2a8a'], (m) => { m.ellipse(x, 22 + (i % 2) * 3, 4, 4.5); m.rect(x - 4, 26 + (i % 2) * 3, 8, 14); }); p.dot('#c8a0ff', x - 2, 21 + (i % 2) * 3, 1, 1); p.dot('#c8a0ff', x + 1, 21 + (i % 2) * 3, 1, 1); }
  // The cape, torn into shadow flames.
  p.layer(CAPE, (m) => m.poly([U(30, 36), U(66, 36), [84 + fl + r.sway, 30 - fl], [80 + fl, 50], [90 + fl + r.sway, 56], [72, 69], [60, 62], [48, 69], [38, 62], [22, 69], [14 - fl, 56], [8 - fl + r.sway, 46], [14 - fl, 30 - fl]]));
  p.line('#7a4ad8', U(34, 40), [20 - fl, 60]); p.line('#7a4ad8', U(62, 40), [78 + fl, 60]);
  legs(p, r, C, 3);
  torso(p, r, C, 13, 36);
  p.layer(VIOLET, (m) => m.ellipse(...U(48, 46), 3, 4), { bare: true });
  // Spiked pauldrons.
  p.layer(ARMOR, (m) => { m.poly([U(16, 46), U(18, 32), U(30, 30), U(38, 38), U(34, 46)]); m.poly([U(58, 38), U(66, 30), U(78, 32), U(80, 46), U(62, 46)]); });
  p.layer(VIOLET, (m) => { m.poly([U(20, 34), U(14, 20), U(26, 31)]); if (damage < 1) m.poly([U(70, 32), U(82, 18), U(76, 34)]); });
  // The helm: smooth black, a crown of thorns, two burning eyes.
  const [hx, hy] = (() => { const [x, y] = H(48, 23); return [x, y] as const; })();
  p.layer(ARMOR, (m) => { m.ellipse(hx, hy, 13, 11.5); m.rect(hx - 10, hy + 3, 20, 9); });
  p.layer(VIOLET, (m) => { for (const k of [-10, -5, 0, 5, 10]) m.poly([[hx + k - 2, hy - 9], [hx + k, hy - 17 - (k === 0 ? 5 : k % 10 === 0 ? 0 : 2)], [hx + k + 2, hy - 9]]); });
  p.layer(['#02010a', '#02010a', '#02010a', '#02010a'], (m) => m.poly([[hx - 10, hy - 1], [hx + 9, hy - 1], [hx + 7, hy + 7], [hx - 8, hy + 7]]), { flat: true });
  const slit = r.face === 'hurt' || r.face === 'dazed' ? 1 : r.face === 'blink' ? 0 : 2;
  if (slit) { p.eye('#d8b4ff', hx - 8, hy + 1, 5, slit); p.eye('#d8b4ff', hx + 2, hy + 1, 5, slit); }
  // Far hand holding a short blade; the near hand a great sword of shadow.
  const far: [number, number] = [r.far[0] + 2, r.far[1] - 2];
  fist(p, ARMOR, VIOLET, U(66, 42), far, 5, 4, 4.4);
  p.layer(VIOLET, (m) => m.poly([[far[0] - 1, far[1] - 4], [far[0] + 3, far[1] - 18], [far[0] + 6, far[1] - 4]]));
  const hand = r.near;
  if (r.pose === 'windup' || r.pose === 'attack' || r.pose === 'flex') p.layer(VIOLET, (m) => { m.ellipse(hand[0], hand[1], 12, 12); m.cut(() => m.ellipse(hand[0], hand[1], 9, 9)); }, { bare: true });
  const len = r.pose === 'attack' ? 30 : 26;
  const tilt = ({ attack: [-1.6, .5], windup: [.35, -1.2], flex: [0, -1.2] } as Record<string, [number, number]>)[r.pose] ?? [-.25, -1];
  const tx = hand[0] + tilt[0] * len, ty = hand[1] + tilt[1] * len;
  p.layer(VIOLET, (m) => { m.limb(hand[0], hand[1], tx, ty, 3.4, 1.4); });
  p.layer(['#e8d8ff', '#f5ecff', '#ffffff', '#ffffff'], (m) => m.limb(hand[0], hand[1], tx, ty, 1.2, .5), { bare: true });
  p.layer(CAPE, (m) => m.rect(hand[0] - 5, hand[1] - 2, 10, 3));
  fist(p, ARMOR, ARMOR, U(32, 42), hand, 5.5, -4, 4.8);
};
