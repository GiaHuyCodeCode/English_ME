// Ainz, chibi: a crowned skull under a towering collar, a golden robe that pools on the floor, the red orb and the seven-snake staff.
import type { Ramp } from '../painter';
import type { BossPainter } from '../parts';
import { BONE, VOID } from '../parts';
import { ctxOf, face, fist, head, legs, torso, type Chibi } from './kit';

const ROBE: Ramp = ['#0b0820', '#1d1650', '#33288a', '#7b6ee0'];
const GOLD: Ramp = ['#6b4a12', '#b58a25', '#e8c352', '#fff1b0'];
const ARMOR: Ramp = ['#171022', '#3a2e5c', '#5c4b8c', '#a894e8'];
const ORB: Ramp = ['#5c0710', '#c81e2b', '#ff5560', '#ffd0d4'];
const C: Chibi = { skin: BONE, cloth: ROBE, trim: GOLD, boots: ARMOR, eye: '#ff2b3a' };

export const ainz: BossPainter = (p, r, { phase, damage }) => {
  const { U, H } = ctxOf(r);
  const spread = r.flare * 3 + (phase === 2 ? 5 : 0);
  // The black circle behind the head; it grows and spins faster in phase 2.
  const [cx0, cy0] = H(48, 20);
  const ring = phase === 2 ? 27 : 21;
  p.layer(['#1b0b33', '#3b1670', '#5b21b6', '#a78bfa'], (m) => { m.ellipse(cx0, cy0, ring, ring - 1); m.cut(() => m.ellipse(cx0, cy0, ring - 3, ring - 4)); });
  for (let i = 0; i < (phase === 2 ? 14 : 9); i++) {
    const a = (i / (phase === 2 ? 14 : 9)) * Math.PI * 2 + (r.frame % 8) * 0.07;
    p.dot(i % 3 === 0 ? '#e9d5ff' : '#8b5cf6', cx0 + Math.cos(a) * (ring - 1.5), cy0 + Math.sin(a) * (ring - 2.5), 2, 2);
  }
  legs(p, r, C, 2);
  // A wide robe, ragged hem on the floor.
  p.layer(ROBE, (m) => m.poly([U(34, 40), U(62, 40), U(70, 54), [82 + spread + r.sway, 69], [70 + r.sway, 64], [62, 69], [53 + r.sway, 64], [48, 69], [40 - r.sway, 64], [34, 69], [14 - spread + r.sway, 69], [26 - spread / 2, 54]]));
  p.line('#e8c352', U(40, 44), [37, 60], [30 - spread / 2, 68]);
  p.line('#e8c352', U(56, 44), [59, 60], [66, 68]);
  // The collar rising behind the skull, and the horned, gold-rimmed pauldrons.
  p.layer(ROBE, (m) => { m.poly([U(36, 38), U(26, 6), U(34, 16), U(42, 30)]); m.poly([U(60, 38), U(54, 30), U(62, 16), U(70, 6)]); });
  p.line('#e8c352', U(27, 8), U(37, 36));
  p.line('#e8c352', U(69, 8), U(59, 36));
  p.layer(ARMOR, (m) => m.poly([U(22, 44), U(25, 34), U(34, 30), U(40, 36), U(36, 44)]));
  p.layer(ARMOR, (m) => m.poly([U(56, 36), U(62, 30), U(71, 34), U(74, 44), U(60, 44)]));
  p.layer(GOLD, (m) => m.poly([U(26, 36), U(16, 30), U(10, 14), U(18, 22), U(26, 28)]));
  if (damage < 1) p.layer(GOLD, (m) => m.poly([U(70, 34), U(80, 30), U(86, 14), U(78, 22), U(70, 28)]));
  torso(p, r, C, 12, 36);
  p.layer(ROBE, (m) => m.poly([U(38, 36), U(58, 36), U(56, 58), U(40, 58)]), { bare: true });
  // The open chest with the red orb.
  p.layer(VOID, (m) => m.poly([U(41, 38), U(55, 38), U(53, 52), U(43, 52)]), { flat: true });
  for (let i = 0; i < 3; i++) p.line('#c2b9a0', U(42, 40 + i * 4), U(48, 39 + i * 4), U(54, 40 + i * 4));
  const [ox, oy] = U(48, 46);
  p.layer(ORB, (m) => m.ellipse(ox, oy, phase === 2 ? 5.5 : 4, phase === 2 ? 5.5 : 4));
  p.dot('#ffd0d4', ox - 2, oy - 2, 2, 1);
  // The skull: big, grinning, crowned with black thorns.
  const [hx, hy] = head(p, r, C, 13, 11.5, BONE);
  p.layer(['#06050f', '#16102c', '#2a2050', '#5b4a9c'], (m) => {
    for (const k of [-10, -5, 0, 5, 10]) m.poly([[hx + k - 3, hy - 9], [hx + k, hy - 17 - (k === 0 ? 4 : 0)], [hx + k + 3, hy - 9]]);
  });
  p.dot('#02010a', hx - 9, hy - 1, 7, 6); p.dot('#02010a', hx + 2, hy - 1, 7, 6);
  const lit = r.face === 'hurt' || r.face === 'laugh' ? 1 : 2;
  if (r.face === 'dazed') { p.line('#ff5560', [hx - 8, hy], [hx - 4, hy + 4]); p.line('#ff5560', [hx + 3, hy], [hx + 7, hy + 4]); }
  else if (r.face !== 'blink') { p.eye('#ff2b3a', hx - 7, hy + 1, 3, lit); p.eye('#ff2b3a', hx + 4, hy + 1, 3, lit); }
  p.dot('#3d3628', hx - 1, hy + 5, 2, 3);
  const open = r.face === 'roar' || r.face === 'laugh' ? 3 : 0;
  p.dot('#02010a', hx - 7, hy + 9, 14, 2 + open);
  for (let i = 0; i < 6; i++) p.dot('#e9e2cc', hx - 7 + i * 2.4, hy + 9, 1, 1);
  // The far hand, the staff with its seven snakes, the near hand.
  const far: [number, number] = [r.far[0] + 2, r.far[1] - 2];
  fist(p, ROBE, BONE, U(64, 40), far, 5, 4, 4);
  const hand = r.near;
  const swing = ({ attack: [[-8, -12], [26, 8]], windup: [[14, -12], [-14, 10]], flex: [[-2, -22], [3, 30]] } as Record<string, [[number, number], [number, number]]>)[r.pose] ?? [[-2, -38], [4, 18]];
  const tip: [number, number] = [Math.max(10, hand[0] + swing[0][0]), Math.max(8, hand[1] + swing[0][1])];
  p.layer(GOLD, (m) => { m.limb(tip[0], tip[1], hand[0] + swing[1][0], Math.min(68, hand[1] + swing[1][1]), 1.8); m.ellipse(tip[0], tip[1], 4.5, 4.5); });
  for (const [dx, dy] of [[-7, -1], [-6, -6], [-1, -8], [4, -7], [8, -2], [-7, 4], [6, 4]] as const) {
    p.line('#b58a25', tip, [tip[0] + dx, tip[1] + dy]); p.dot('#e8c352', tip[0] + dx - 1, tip[1] + dy - 1, 2, 2); p.dot('#ff2b3a', tip[0] + dx - 1, tip[1] + dy - 1, 1, 1);
  }
  p.dot('#67e8f9', tip[0] - 1, tip[1] - 1, 3, 3);
  fist(p, ROBE, BONE, U(34, 40), hand, 5.5, -5, 4.2);
  for (let i = 0; i < 8; i++) { const x = 18 + ((i * 11 + r.frame * 3) % 58), y = 66 - ((i * 5 + r.frame) % 7); p.dot(i % 2 ? '#67e8f9' : '#38bdf8', x, y, 1, 2); p.dot('#e0f2fe', x, y, 1, 1); }
};
