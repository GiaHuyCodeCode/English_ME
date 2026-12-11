// Beru (ant_emperor): mirrored wings, a hunched carapace, four-way jaws and claws as long as a hero.
import { type Painter, type Pt, type Ramp } from './painter';
import { elbow, headAt, upper } from './rig';
import { limb2, type BossPainter } from './parts';

const SHELL: Ramp = ['#101c25', '#25404c', '#437080', '#b8f5de'];
const JOINT: Ramp = ['#142008', '#2f4a10', '#548018', '#a3e635'];
const WING: Ramp = ['#3f6b78', '#7fb7c4', '#c4ecf2', '#ffffff'];
const CLAW: Ramp = ['#3a4a12', '#7ea31f', '#c6ee52', '#f4ffc2'];

/** A thin wing: dithered so the arena shows through, with its veins drawn over. */
function wing(p: Painter, points: Pt[], root: Pt) {
  p.layer(WING, (m) => {
    m.poly(points);
    m.cut(() => {
      for (let y = 0; y < 72; y++) for (let x = (y & 1); x < 96; x += 2) m.rect(x, y, 1, 1);
    });
  }, { bare: true, flat: true });
  for (const [x, y] of points) p.line('#c4ecf2', root, [x, y]);
  p.line('#ffffff', ...points);
}

export const beru: BossPainter = (p, r, { phase, damage }) => {
  const U = (x: number, y: number) => upper(r, x, y);
  const H = (x: number, y: number) => headAt(r, x, y);
  // Phase 2 swells the muscles by half.
  const bulk = phase === 2 ? 1.45 : 1;
  const buzz = r.frame % 2;
  const lift = r.flare * 3;

  wing(p, [U(48, 28), [18 - lift, 4 + buzz], [6, 10 + buzz * 2], [10, 20], [26, 28]], U(48, 30));
  wing(p, [U(58, 26), [76 + lift, 2 + buzz], [92, 6 + buzz * 2], [93, 18], [74, 28]], U(56, 28));
  wing(p, [U(58, 32), [86 + lift, 24 + buzz], [94, 36], [80, 40]], U(58, 32));

  // The hunched back, with spikes once it swells.
  const [bx, by] = U(60, 33);
  p.layer(SHELL, (m) => m.ellipse(bx, by, 17 * (phase === 2 ? 1.12 : 1), 15 * (phase === 2 ? 1.1 : 1)));
  p.line('#2e4a55', U(48, 24), U(62, 22), U(74, 28));
  p.line('#080d12', U(52, 33), U(66, 31), U(76, 37));
  p.line('#9fe3c8', U(52, 21), U(60, 19), U(67, 21));
  const spikes: Pt[] = phase === 2 ? [[52, 20], [62, 17], [71, 21], [77, 30], [80, 39]] : [[63, 19], [75, 27]];
  spikes.slice(damage >= 2 ? 1 : 0).forEach(([x, y], i) => {
    p.layer(CLAW, (m) => m.poly([U(x - 3, y + 2), U(x + 4 + i, y - 8), U(x + 3, y + 4)]));
  });
  // Segmented abdomen hanging behind.
  ([[68, 46, 9], [75, 52, 7], [80, 58, 5]] as const).forEach(([x, y, rx], i) => {
    p.layer(i % 2 ? JOINT : SHELL, (m) => m.ellipse(x + r.sway * (i + 1) / 3, y + r.crouch / 2, rx, rx * 0.75));
  });

  // Digitigrade legs on splayed claws.
  const leg = (hip: Pt, knee: Pt, heel: Pt, foot: number) => {
    limb2(p, SHELL, hip, knee, heel, 6 * bulk, 3.5 * bulk, 2.5);
    p.layer(JOINT, (m) => m.ellipse(knee[0], knee[1], 3, 3));
    limb2(p, SHELL, heel, [foot + 2, 66], [foot - 4, 68], 2.5, 2.2, 1.2);
    p.line('#c6ee52', [foot - 5, 68], [foot - 8, 69]);
    p.line('#c6ee52', [foot - 1, 68], [foot - 3, 69]);
  };
  leg(U(46, 46), [34, 54], [42, 62], 38);
  leg(U(58, 46), [68, 53], [60, 61], 62);

  // Claw arms: forearm thick, three hooked talons.
  const claw = (shoulder: Pt, hand: Pt, bend: number, dir: -1 | 1) => {
    const joint = elbow(shoulder, hand, bend);
    limb2(p, SHELL, shoulder, joint, hand, 6 * bulk, 3.2 * bulk, 4.5 * bulk);
    p.layer(JOINT, (m) => m.ellipse(joint[0], joint[1], 3.2, 3.2));
    p.line('#9fe3c8', [joint[0], joint[1] - 2], [hand[0], hand[1] - 3]);
    for (let i = 0; i < 3; i++) {
      const y = hand[1] - 3 + i * 4;
      const reach = (r.pose === 'attack' ? 8 : 10) + (i === 1 ? 2 : 0);
      p.layer(CLAW, (m) => m.poly([[hand[0], y - 2], [hand[0] + dir * reach, y + 3], [hand[0] + dir * (reach - 2), y + 6], [hand[0], y + 2]]));
    }
  };
  claw(U(66, 36), [Math.min(82, r.far[0] + 3), r.far[1] - 2], 8, 1);

  // Thorax, plated and veined with green.
  const [tx, ty] = U(49, 37);
  p.layer(SHELL, (m) => m.ellipse(tx, ty, 13 * bulk * 0.95, 12));
  p.layer(JOINT, (m) => m.poly([U(42, 33), U(49, 30), U(56, 33), U(52, 47), U(46, 47)]), { bare: true });
  for (let y = 36; y <= 45; y += 3) p.line('#142008', U(43, y), U(49, y + 2), U(55, y));
  p.line('#a3e635', U(49, 31), U(49, 46));

  // Head: antennae, great compound eyes, jaws that open four ways.
  const twitch = r.frame % 4 === 2 ? 2 : 0;
  p.line('#2e4a55', H(40, 17), H(30 - twitch, 4), H(20 - twitch, 3 + twitch));
  p.line('#2e4a55', H(50, 15), H(54 + twitch, 2), H(64 + twitch, 1));
  p.dot('#a3e635', ...H(20 - twitch, 3 + twitch), 2, 2);
  p.dot('#a3e635', ...H(63 + twitch, 1), 2, 2);
  const [hx, hy] = H(43, 22);
  p.layer(SHELL, (m) => {
    m.ellipse(hx, hy, 11, 9);
    m.poly([H(34, 18), H(36, 10), H(43, 15)]);
    m.poly([H(46, 14), H(55, 9), H(53, 19)]);
  });
  p.line('#9fe3c8', H(38, 15), H(45, 14), H(50, 17));
  if (r.face === 'dazed') {
    p.line('#d9ff4d', H(34, 19), H(39, 23));
    p.line('#d9ff4d', H(46, 19), H(51, 23));
  } else if (r.face !== 'blink') {
    p.eye('#d9ff4d', ...H(34, 19), 5, r.face === 'hurt' ? 2 : 3);
    p.eye('#d9ff4d', ...H(46, 19), 5, r.face === 'hurt' ? 2 : 3);
  }
  const jaw = r.face === 'roar' || r.face === 'laugh' ? 6 : 3;
  p.layer(['#12040a', '#2a0a12', '#43121c', '#7a2733'], (m) => m.ellipse(...H(41, 29), 3 + jaw / 2, 1.5 + jaw / 2), { flat: true });
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
    const [cx, cy] = H(41 + sx * (3 + jaw), 29 + sy * (1 + jaw / 2));
    p.layer(CLAW, (m) => m.poly([[cx, cy - sy * 3], [cx + sx * 5, cy + sy * 3], [cx - sx * 5, cy + sy], [cx - sx * 3, cy - sy]]));
  }
  // Drool.
  const drip = (r.frame * 2) % 12;
  p.dot('#d9f99d', ...H(39, 32), 1, 1 + (drip >> 1));
  p.dot('#d9f99d', ...H(44, 32 + (drip > 6 ? drip - 6 : 0)), 1, 2);

  claw(U(35, 36), [Math.max(13, r.near[0]), r.near[1] - 3], -9, -1);

  if (damage >= 1) p.line('#f4ffc2', U(56, 26), U(62, 33), U(59, 39), U(66, 42));
};
