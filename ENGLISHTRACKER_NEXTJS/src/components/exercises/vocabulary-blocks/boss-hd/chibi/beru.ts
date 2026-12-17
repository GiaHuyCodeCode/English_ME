// Beru, chibi: a black chitin knight with a mantis face, long mandibles, red compound eyes, antennae and four great wings.
import type { Ramp } from '../painter';
import type { BossPainter } from '../parts';
import { ctxOf, fist, head, legs, torso, type Chibi } from './kit';

const CHITIN: Ramp = ['#050806', '#121a14', '#26382a', '#5a8a3a'];
const GLOW: Ramp = ['#365314', '#84cc16', '#c8f070', '#f0ffc0'];
const WING: Ramp = ['#1a2a10', '#4a6a2a', '#8ab84a', '#e0ffb0'];
const C: Chibi = { skin: CHITIN, cloth: CHITIN, trim: GLOW, boots: CHITIN, eye: '#ff3a3a' };

export const beru: BossPainter = (p, r, { phase, damage }) => {
  const { U, H } = ctxOf(r);
  const spread = r.flare * 3 + (phase === 2 ? 6 : 0);
  // Four translucent wings, spread wider in phase 2.
  for (const [sx, sy, ex, ey] of [[-1, 0, 36, 4], [1, 0, 36, 4], [-1, 1, 30, 30], [1, 1, 30, 30]] as const) {
    const bx = 48 + sx * 6, by = 40;
    p.layer(WING, (m) => m.poly([[bx, by], [bx + sx * (ex + spread), by - ey - spread * (sy ? -.2 : .5)], [bx + sx * (ex + 12 + spread), by - ey + 12 + (sy ? 10 : 0)], [bx + sx * 10, by + 14 + sy * 8]]), { bare: true });
    p.line('#e0ffb0', [bx, by], [bx + sx * (ex + spread), by - ey - spread * (sy ? -.2 : .5)]);
  }
  legs(p, r, C, 3);
  torso(p, r, C, 13, 36);
  // Ribbed carapace with green glow lines and a spiked collar.
  for (const y of [42, 46, 50, 54]) p.line('#84cc16', U(38, y), U(48, y - 2), U(58, y));
  p.layer(CHITIN, (m) => { m.poly([U(14, 46), U(16, 32), U(28, 30), U(38, 38), U(34, 46)]); m.poly([U(58, 38), U(68, 30), U(80, 32), U(82, 46), U(62, 46)]); });
  p.layer(GLOW, (m) => { m.poly([U(18, 32), U(10, 16), U(24, 30)]); if (damage < 1) m.poly([U(72, 30), U(86, 14), U(78, 32)]); m.poly([U(40, 36), U(36, 24), U(46, 34)]); m.poly([U(56, 36), U(60, 24), U(52, 34)]); });
  // Mantis head: broad, with huge angled red eyes, antennae and mandibles.
  const [hx, hy] = head(p, r, C, 13, 11.5, CHITIN);
  p.line('#84cc16', [hx - 6, hy - 11], [hx - 12, hy - 21 - r.sway], [hx - 7, hy - 24 - r.sway]); p.line('#84cc16', [hx + 6, hy - 11], [hx + 12, hy - 21 + r.sway], [hx + 7, hy - 24 + r.sway]);
  const hurt = r.face === 'hurt' || r.face === 'dazed' ? 2 : 4;
  if (r.face !== 'blink') { p.layer(['#5c0a0a', '#e02a2a', '#ff7a7a', '#ffffff'], (m) => { m.poly([[hx - 11, hy - 3], [hx - 2, hy + 1], [hx - 4, hy + 1 + hurt], [hx - 11, hy + 1 + hurt]]); m.poly([[hx + 11, hy - 3], [hx + 2, hy + 1], [hx + 4, hy + 1 + hurt], [hx + 11, hy + 1 + hurt]]); }, { bare: true }); }
  if (r.face !== 'blink') { p.eye('#ff3a3a', hx - 8, hy, 3, 2); p.eye('#ff3a3a', hx + 5, hy, 3, 2); }
  const jaw = r.face === 'roar' || r.face === 'laugh' ? 5 : 2;
  p.layer(GLOW, (m) => { m.poly([[hx - 6, hy + 8], [hx - 9, hy + 12 + jaw], [hx - 3, hy + 10]]); m.poly([[hx + 6, hy + 8], [hx + 9, hy + 12 + jaw], [hx + 3, hy + 10]]); });
  // Claws: the near arm ends in a giant blade-claw.
  const far: [number, number] = [r.far[0] + 3, r.far[1] - 1];
  fist(p, CHITIN, CHITIN, U(66, 42), far, 5, 4, 4.6);
  for (const k of [-1, 0, 1]) p.layer(GLOW, (m) => m.poly([[far[0] + k * 3, far[1] + 2], [far[0] + k * 4 + 3, far[1] + 13], [far[0] + k * 3 + 3, far[1] + 2]]));
  if (r.pose === 'windup' || r.pose === 'attack' || r.pose === 'flex') p.layer(GLOW, (m) => { m.ellipse(r.near[0], r.near[1], 17, 17); m.cut(() => m.ellipse(r.near[0], r.near[1], 12, 12)); }, { bare: true });
  const hand = r.near;
  fist(p, CHITIN, CHITIN, U(32, 42), hand, 5.5, -4, 5);
  const reach = r.pose === 'attack' ? 22 : 17;
  for (const k of [-1, 0, 1]) p.layer(GLOW, (m) => m.poly([[hand[0] - 3, hand[1] + k * 4 - 1.5], [hand[0] - reach, hand[1] + k * 6], [hand[0] - 3, hand[1] + k * 4 + 1.5]]));
};
