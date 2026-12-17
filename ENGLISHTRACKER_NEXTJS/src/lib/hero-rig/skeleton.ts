import type { HeroMove } from '@/components/exercises/vocabulary-blocks/combat-engine';
import type { ChibiCombatPose } from '../hero-chibi';

export const RIG_128_WIDTH = 128;
export const RIG_128_HEIGHT = 96;

export const UPGRADED_5_HERO_IDS = [
  'azure_blade',
  'crimson_moon',
  'flame_brawler',
  'steel_vanguard',
  'lunar_samurai',
] as const;

export type UpgradedHeroId = (typeof UPGRADED_5_HERO_IDS)[number];

export function isUpgradedHeroId(id?: string | null): id is UpgradedHeroId {
  return Boolean(id && id.length > 0);
}

export type RigFacing = 'front' | 'side';

export interface RigSocket {
  x: number;
  y: number;
  angle: number; // radians
}

/**
 * Shared 2D Skeletal Sockets (128x96).
 * Every clothing, hair, headgear, and weapon PNG attaches to one of these sockets via its pivot.
 */
export interface RigSockets {
  facing: RigFacing;
  cx: number;
  baseY: number;
  cape: RigSocket;
  leftLeg: RigSocket;
  rightLeg: RigSocket;
  torso: RigSocket;
  head: RigSocket;
  leftArm: RigSocket;
  rightArm: RigSocket;
  weaponL: RigSocket;
  weaponR: RigSocket;
  slashArc: number; // 0 = none, >0 = smear progress
}

/**
 * Computes socket transforms for the shared skeleton.
 * - Idle (no active move): FRONT-FACING.
 * - Combat actions (dash, windup, attack, hit, stunned, defeated): SIDE-FACING.
 */
export function computeRigSockets(
  pose: ChibiCombatPose,
  frame = 0,
  move?: HeroMove | null,
  moveT = 0,
  time = 0
): RigSockets {
  const isIdleFront = pose === 'idle' && !move;
  const facing: RigFacing = isIdleFront ? 'front' : 'side';

  if (facing === 'front') {
    const breath = time > 0 ? Math.round(Math.sin(time * 4)) : frame % 2 === 1 ? -1 : 0;
    const cx = 64;
    const baseY = 89;
    const torsoY = 58 + breath;
    const headY = 44 + breath;
    const lArm: RigSocket = { x: cx - 12, y: 50 + breath, angle: 0.14 };
    const rArm: RigSocket = { x: cx + 12, y: 50 + breath, angle: -0.14 };

    return {
      facing: 'front',
      cx,
      baseY,
      cape: { x: cx, y: 52 + breath, angle: 0 },
      leftLeg: { x: cx - 5, y: 67 + Math.floor(breath / 2), angle: 0 },
      rightLeg: { x: cx + 5, y: 67 + Math.floor(breath / 2), angle: 0 },
      torso: { x: cx, y: torsoY, angle: 0 },
      head: { x: cx, y: headY, angle: 0 },
      leftArm: lArm,
      rightArm: rArm,
      weaponL: { x: lArm.x - 4, y: lArm.y + 11, angle: -0.25 },
      weaponR: { x: rArm.x + 4, y: rArm.y + 11, angle: 0.25 },
      slashArc: 0,
    };
  }

  // SIDE-FACING combat rig
  // Note: Canvas rotate(a) maps downward arm (0, +L) to (-L*sin(a), +L*cos(a)).
  // So negative armAngle swings the arm FORWARD (+X), and sword (drawn upward 0, -L) uses armAngle + PI.
  const cx = 50;
  const baseY = 89;
  const t = Math.max(0, Math.min(1, moveT));
  let leanX = 2;
  let leanAngle = 0.06;
  let bobY = frame % 2 === 1 ? -1 : 0;
  let rArmAngle = -0.65;
  let lArmAngle = 0.35;
  let capeAngle = 0.15;
  let lLegAngle = 0.15;
  let rLegAngle = -0.2;
  let stride = 6;
  let slashArc = 0;

  if (pose === 'dash') {
    leanX = 4;
    leanAngle = 0.16;
    bobY = -2;
    rArmAngle = 0.45; // trailing back while dashing
    lArmAngle = -0.8;
    capeAngle = 0.45;
    lLegAngle = 0.45;
    rLegAngle = -0.45;
    stride = 9;
  } else if (pose === 'windup') {
    leanX = -2;
    leanAngle = -0.1;
    bobY = 1;
    rArmAngle = -2.45; // raised overhead & slightly back
    lArmAngle = -1.2;
    capeAngle = -0.1;
    stride = 6;
  } else if (pose === 'attack') {
    const swing = t > 0 ? Math.sin(t * Math.PI) : 1;
    leanX = 4;
    leanAngle = 0.16;
    bobY = -1;
    rArmAngle = -1.35 + swing * 0.25; // forward horizontal slash (+X)
    lArmAngle = -0.5;
    capeAngle = 0.48;
    lLegAngle = 0.45;
    rLegAngle = -0.4;
    stride = 9;
    slashArc = t > 0 ? t : 0.6;
  } else if (pose === 'hit' || pose === 'stunned') {
    leanX = -4;
    leanAngle = -0.18;
    bobY = 2;
    rArmAngle = 0.4;
    lArmAngle = -0.4;
    capeAngle = -0.2;
    stride = 4;
  } else if (pose === 'defeated') {
    leanX = -6;
    leanAngle = -0.45;
    bobY = 8;
    rArmAngle = 0.6;
    lArmAngle = 0.4;
    stride = 3;
  }

  const torsoX = cx + Math.round(leanX * 0.6);
  const torsoY = 58 + bobY;
  const headX = cx + leanX;
  const headY = 44 + bobY;
  const lArm: RigSocket = { x: torsoX + 2, y: 50 + bobY, angle: lArmAngle };
  const rArm: RigSocket = { x: torsoX + 5, y: 50 + bobY, angle: rArmAngle };

  // Hand tip exact world position after Canvas rotate(arm.angle) on local vector (0, +9)
  const handLX = lArm.x - Math.sin(lArm.angle) * 9;
  const handLY = lArm.y + Math.cos(lArm.angle) * 9;
  const handRX = rArm.x - Math.sin(rArm.angle) * 9;
  const handRY = rArm.y + Math.cos(rArm.angle) * 9;

  return {
    facing: 'side',
    cx,
    baseY,
    cape: { x: torsoX - 3, y: 51 + bobY, angle: capeAngle },
    leftLeg: { x: cx - stride + Math.round(leanX * 0.3), y: 67 + bobY, angle: lLegAngle },
    rightLeg: { x: cx + stride + Math.round(leanX * 0.3), y: 67 + bobY, angle: rLegAngle },
    torso: { x: torsoX, y: torsoY, angle: leanAngle },
    head: { x: headX, y: headY, angle: leanAngle * 0.5 },
    leftArm: lArm,
    rightArm: rArm,
    weaponL: { x: handLX, y: handLY, angle: lArm.angle + Math.PI - 0.15 },
    weaponR: { x: handRX, y: handRY, angle: rArm.angle + Math.PI - 0.15 },
    slashArc,
  };
}
