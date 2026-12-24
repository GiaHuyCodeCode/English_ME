import { LANDING_MOVES, LAUNCH_MOVES, type HeroMove } from '@/components/exercises/vocabulary-blocks/combat-engine';
import type { Boss3DId, ChibiCombatPose } from './registry';
import type { Hero3DSkeleton } from './skeleton';
import type { DanceJoints } from './dances-3d';
import type { LivingJoints } from '@/components/exercises/vocabulary-blocks/hero-living-rhythm';
import { applyBodyKey } from './body-motion-3d';
import { bossKey, bossSlotAt, type BossFrame } from './boss-poses-3d';
import { hurtKey, hurtSlotAt, type HurtFrame, type HurtStyle } from './hero-hurt-3d';
import { gatherKey, gatherSlotAt, type GatherFrame } from './hero-gather-3d';
import { cheerKey, cheerSlotAt, type CheerFace, type CheerFrame, type LaughKind } from './hero-cheer-3d';
import { bossDuelKey, duelOrbs, duelSlotAt, heroDuelKey, type BossDuelAct, type DuelAct, type DuelFrame, type HeroDuelAct } from './duel-3d';
import { BACKDASH_KEYS, DASH_KEYS, GUARD, LANDING, TUCK, airborne, blendKeys, familyOf, mirrorKey, strikeKey, type CombatKey } from './combat-keys-3d';

export interface Pose3DContext {
  pose: ChibiCombatPose;
  frame?: number;
  move?: HeroMove | null;
  moveT?: number;
  time?: number;
  tier?: 1 | 2 | 3 | 4;
  isUlti?: boolean;
  /** Audition: joint angles of the dance to show while the hero faces the camera. */
  dance?: DanceJoints;
  /** Hero Living Rhythm: procedural idle/groove joint angles. */
  livingJoints?: LivingJoints;
  /** Hero Living Rhythm: shuts eyes briefly during blink frames. */
  blink?: boolean;
  /** Every other hit of a flurry: punch with the other hand. */
  alt?: boolean;
  /** Off the floor for this swing: the legs hang instead of standing. */
  air?: boolean;
  /** A boss acting: its own body for this frame, instead of the hero poses. */
  boss?: { id: Boss3DId; frame: BossFrame };
  /** A hero taking a blow, landing or getting up, the way its weapon makes it. */
  hurt?: { style: HurtStyle; frame: HurtFrame };
  /** A hero one answer from its ultimate: spinning its weapon, then gathering power. */
  gather?: { style: HurtStyle; frame: GatherFrame };
  /** The hero after a win: weapon play, a pose and its own laugh. */
  cheer?: { style: HurtStyle; laugh: LaughKind; shaft: boolean; frame: CheerFrame };
  /** Fighting on between two answers: a hero by its weapon's style, a boss by its own body as well. */
  duel?: { style: HurtStyle; bossId?: Boss3DId; frame: DuelFrame };
}

function applyFace(rig: Hero3DSkeleton, { mouth, eyes, wide }: CheerFace): void {
  const open = mouth > 0.05;
  rig.mouth.visible = !open;
  rig.laughMouth.visible = open;
  if (open) rig.laughMouth.scale.set(wide, 0.25 + 0.75 * mouth, 1);
  rig.laughEyes.visible = eyes === 'happy';
  rig.eyesGroup.visible = eyes !== 'happy';
  if (eyes === 'narrow') rig.eyesGroup.scale.y = 0.55;
}

/** Height of the body's middle above the hips: the back flip turns about it. */
const FLIP_PIVOT = 0.45;

function applyKey(rig: Hero3DSkeleton, k: CombatKey): void {
  rig.hips.position.set(0, 0.65 + k.y, 0);
  rig.spine.rotation.set(...k.spine);
  rig.head.rotation.set(...k.head);
  rig.armL.rotation.set(...k.armL);
  rig.armR.rotation.set(...k.armR);
  rig.elbowL.rotation.x = k.elbowL;
  rig.elbowR.rotation.x = k.elbowR;
  rig.legL.rotation.set(...k.legL);
  rig.legR.rotation.set(...k.legR);
  rig.kneeL.rotation.x = k.kneeL;
  rig.kneeR.rotation.x = k.kneeR;
  rig.capeSocket.rotation.set(k.cape, 0, 0);
  // The renderer sets the weapon's own angle after posing; it adds this on top.
  rig.weaponSocketR.userData.wrist = k.wrist;
  // A trailing off-hand blade stays inside the sprite's frame instead of pointing through the floor.
  rig.weaponSocketL.userData.wrist = -Math.max(0, k.spine[0] + k.armL[0] + k.elbowL + 0.8);
}

/**
 * Blends what is posed now into the standing, front-facing hero (w = 1: exactly the idle frame), so the hero turns out of
 * its stance and into it instead of switching between two pictures.
 */
function towardsIdle(rig: Hero3DSkeleton, amount: number): void {
  const w = Math.max(0, Math.min(1, amount));
  if (w === 0) return;
  const to = (o: { rotation: { x: number; y: number; z: number; set(x: number, y: number, z: number): unknown } }, x: number, y: number, z: number) => {
    const r = o.rotation;
    r.set(r.x + (x - r.x) * w, r.y + (y - r.y) * w, r.z + (z - r.z) * w);
  };
  for (const o of [rig.root, rig.spine, rig.head, rig.legL, rig.legR, rig.elbowL, rig.elbowR, rig.kneeL, rig.kneeR]) to(o, 0, 0, 0);
  to(rig.armL, 0.1, 0, -0.18);
  to(rig.armR, 0.1, 0, 0.18);
  to(rig.capeSocket, 0.08, 0, 0);
  rig.hips.position.y += (0.68 - rig.hips.position.y) * w;
  for (const socket of [rig.weaponSocketR, rig.weaponSocketL]) socket.userData.grip = 1 - w;
}

/** The drawn body of a duel act, before its weapon is brought to where it has to be. */
export const applyDuelBody = (rig: Hero3DSkeleton, style: HurtStyle, bossId: Boss3DId | undefined, act: DuelAct, u: number): void => {
  applyBodyKey(rig, bossId ? bossDuelKey(bossId, style, act as BossDuelAct, u) : heroDuelKey(style, act as HeroDuelAct, u));
  seatHeadOnNeck(rig);
};

/** The head group's own middle above the chest, and how far below it the neck is. */
const HEAD_Y = 0.72;
const NECK_DROP = 0.36;

/**
 * Turns the head about the neck. The head group turns about its own middle, which swings the chin back into the chest
 * on every nod; moving the group along the turn keeps the chin in front of the collar. No turn: no change.
 */
function seatHeadOnNeck(rig: Hero3DSkeleton): void {
  rig.head.position.set(0, NECK_DROP, 0).applyEuler(rig.head.rotation);
  rig.head.position.y += HEAD_Y - NECK_DROP;
}

export function applyHero3DMoveAndPose(rig: Hero3DSkeleton, ctx: Pose3DContext): void {
  poseHero3D(rig, ctx);
  seatHeadOnNeck(rig);
}

/**
 * Applies rich 3D skeletal animations for all 38 HeroMoves and 4-tier Ultimate styles.
 * Idle (no move) remains FRONT-FACING; combat moves switch to dynamic 3/4 side angle.
 */
function poseHero3D(rig: Hero3DSkeleton, ctx: Pose3DContext): void {
  const { pose, frame = 0, move = null, moveT = 0, time = 0, tier = 1, isUlti = false, alt = false } = ctx;
  const isIdleFront = pose === 'idle' && !move;

  // Reset combat VFX visibility (keep 3D primitives minimal so PixelFX stays crisp)
  rig.eyesGroup.scale.y = ctx.blink ? 0.08 : 1;
  rig.eyesGroup.visible = true;
  rig.mouth.visible = true;
  rig.laughMouth.visible = false;
  rig.laughEyes.visible = false;
  rig.slashArcMesh.visible = false;
  rig.groundRingMesh.visible = false;
  rig.ultiDomainMesh.visible = false;
  rig.handOrbL.visible = false;
  rig.handOrbR.visible = false;
  rig.slashArcMesh.rotation.set(Math.PI / 2 - 0.28, 0.12, -0.35);
  rig.slashArcMesh.scale.setScalar(1);
  // Rigs are cached and reused: clear what only some poses set.
  rig.hips.rotation.set(0, 0, 0);
  for (const joint of [rig.elbowL, rig.elbowR, rig.kneeL, rig.kneeR]) joint.rotation.set(0, 0, 0);
  rig.weaponSocketR.userData.wrist = 0;
  rig.weaponSocketL.userData.wrist = 0;
  rig.weaponSocketR.userData.grip = 1;
  rig.weaponSocketL.userData.grip = 1;
  rig.weaponSocketR.userData.twirl = undefined;
  rig.weaponSocketL.userData.twirl = undefined;

  if (ctx.boss) {
    const { id, frame: f } = ctx.boss;
    applyBodyKey(rig, bossKey(id, f.act, bossSlotAt(f.act, f.slot), f.kind));
    return;
  }

  if (ctx.hurt) {
    const { style, frame: f } = ctx.hurt;
    applyBodyKey(rig, hurtKey(style, f.act, hurtSlotAt(f), f.kind));
    return;
  }

  if (ctx.cheer) {
    const { style, laugh, shaft, frame: f } = ctx.cheer;
    const k = cheerKey(style, laugh, f.act, cheerSlotAt(f), shaft);
    applyBodyKey(rig, k.body);
    applyFace(rig, k.face);
    rig.weaponSocketR.userData.twirl = k.right;
    rig.weaponSocketL.userData.twirl = k.left;
    rig.handOrbL.visible = k.orbs > 0;
    if (k.orbs > 0) rig.handOrbL.scale.setScalar(k.orbs);
    return;
  }

  if (ctx.gather) {
    const k = gatherKey(ctx.gather.style, ctx.gather.frame.act, gatherSlotAt(ctx.gather.frame));
    applyBodyKey(rig, k.body);
    rig.weaponSocketR.userData.twirl = k.right;
    rig.weaponSocketL.userData.twirl = k.left;
    for (const orb of [rig.handOrbL, rig.handOrbR]) {
      orb.visible = k.orbs > 0;
      if (k.orbs > 0) orb.scale.setScalar(k.orbs);
    }
    return;
  }

  if (ctx.duel) {
    const { style, bossId, frame: f } = ctx.duel;
    const u = duelSlotAt(f);
    applyDuelBody(rig, style, bossId, f.act, u);
    const orbs = duelOrbs(style, f.act);
    for (const orb of [rig.handOrbL, rig.handOrbR]) {
      orb.visible = orbs > 0;
      if (orbs > 0) orb.scale.setScalar(orbs);
    }
    return;
  }

  if (isIdleFront) {
    const breath = time > 0 ? Math.sin(time * 4) * 0.03 : frame % 2 === 1 ? 0.025 : 0;
    rig.root.rotation.set(0, 0, 0);
    rig.hips.position.set(0, 0.68 + breath, 0);
    rig.spine.rotation.set(0, 0, 0);
    rig.head.rotation.set(0, 0, 0);
    rig.armL.rotation.set(0.1, 0, -0.18);
    rig.armR.rotation.set(0.1, 0, 0.18);
    rig.legL.rotation.set(0, 0, 0);
    rig.legR.rotation.set(0, 0, 0);
    rig.capeSocket.rotation.set(0.08 + breath, 0, 0);
    if (ctx.dance) {
      const d = ctx.dance;
      rig.root.rotation.set(0, d.rootYaw, 0);
      const [x, z] = d.shift ?? [0, 0];
      const cos = Math.cos(d.rootYaw), sin = Math.sin(d.rootYaw);
      // The shift is measured on the stage; the hips hang inside the turned body.
      rig.hips.position.set(x * cos - z * sin, d.hipsY, x * sin + z * cos);
      rig.hips.rotation.set(...(d.hips ?? [0, 0, 0]));
      rig.spine.rotation.set(...d.spine);
      rig.head.rotation.set(...d.head);
      rig.armL.rotation.set(...d.armL);
      rig.armR.rotation.set(...d.armR);
      rig.legL.rotation.set(...d.legL);
      rig.legR.rotation.set(...d.legR);
      rig.elbowL.rotation.x = d.elbowL ?? 0;
      rig.elbowR.rotation.x = d.elbowR ?? 0;
      rig.kneeL.rotation.x = d.kneeL ?? 0;
      rig.kneeR.rotation.x = d.kneeR ?? 0;
    } else if (ctx.livingJoints) {
      const j = ctx.livingJoints;
      rig.root.rotation.set(0, j.rootYaw, 0);
      rig.hips.position.set(0, j.hipsY, 0);
      rig.spine.rotation.set(...j.spine);
      rig.head.rotation.set(...j.head);
      rig.armL.rotation.set(...j.armL);
      rig.armR.rotation.set(...j.armR);
      rig.legL.rotation.set(...j.legL);
      rig.legR.rotation.set(...j.legR);
      rig.capeSocket.rotation.set(...j.cape);
    }
    return;
  }

  const t = Math.max(0, Math.min(1, moveT));
  rig.root.rotation.set(0, 0.85, 0);

  if (pose === 'dash') {
    const [push, fly, brake] = DASH_KEYS;
    applyKey(rig, t < 0.5 ? blendKeys(push, fly, t * 2) : blendKeys(fly, brake, t * 2 - 1));
    towardsIdle(rig, 1 - t / 0.3);
    return;
  }

  if (pose === 'backdash') {
    const [push, fly, land] = BACKDASH_KEYS;
    applyKey(rig, t < 0.2 ? blendKeys(GUARD, push, t / 0.2) : t < 0.5 ? blendKeys(push, fly, (t - 0.2) / 0.3) : t < 0.85 ? blendKeys(fly, land, ((t - 0.5) / 0.35) ** 2) : blendKeys(land, GUARD, (t - 0.85) / 0.15));
    return;
  }

  if (pose === 'land') {
    applyKey(rig, t < 0.4 ? blendKeys(GUARD, LANDING, Math.sin((t / 0.4) * Math.PI * 0.5)) : blendKeys(LANDING, GUARD, (t - 0.4) / 0.6));
    towardsIdle(rig, (t - 0.45) / 0.55);
    return;
  }

  if (pose === 'flip') {
    const tuck = Math.sin(t * Math.PI);
    applyKey(rig, blendKeys(GUARD, TUCK, tuck));
    const turn = -(t * t * (3 - 2 * t)) * Math.PI * 2;
    rig.hips.rotation.x = turn;
    rig.hips.position.y += FLIP_PIVOT * (1 - Math.cos(turn));
    rig.hips.position.z = -FLIP_PIVOT * Math.sin(turn);
    return;
  }

  // ---- ATTACK: one swing per hit, keyed by move family (a windup is the first part of the same swing) ----
  const family = familyOf(move ?? 'slashDown');
  const swingT = !move && pose === 'windup' ? 0.28 : t;
  let k = strikeKey(family, swingT);
  if (family === 'flurry' && alt) k = mirrorKey(k);
  if (move === 'aerialRave') k = { ...k, y: k.y + 0.3 };
  // A blow that throws the boss up takes the hero with it; one that comes down starts from the air.
  const lifted = ctx.air || move === 'aerialRave' ? 1
    : move && LAUNCH_MOVES.has(move) ? Math.max(0, (swingT - 0.5) / 0.5)
      : move && LANDING_MOVES.has(move) ? Math.max(0, 1 - swingT / 0.42) : 0;
  if (lifted > 0) k = airborne(k, family === 'kick' ? lifted * 0.4 : lifted);
  if (move === 'glacierWall') k = { ...k, y: Math.min(k.y, 0.22) };
  applyKey(rig, k);
  // A full turn per hit: 0 and 1 are the same angle, so consecutive spins join without a jump.
  if (family === 'spin') rig.root.rotation.y = 0.85 + swingT * swingT * (3 - 2 * swingT) * Math.PI * 2;
  // Side-on, or the kicking leg points at the camera and disappears.
  if (family === 'kick') rig.root.rotation.y = 0.85 + 0.6 * Math.sin(swingT * Math.PI);
  if (family === 'cast') {
    rig.handOrbR.visible = true;
    rig.handOrbR.scale.setScalar(0.8 + tier * 0.2);
  }

  // By the swing's own clock, not the pose name: windup and attack share baked frames.
  if (isUlti && tier >= 3 && swingT < 0.4) {
    rig.groundRingMesh.visible = true;
    rig.groundRingMesh.scale.setScalar(0.9 + tier * 0.18);
  }

  // ---- 4-LEVEL ULTIMATE ESCALATION (clean, non-cluttered) ----
  if (isUlti) {
    if (tier >= 3) {
      rig.ultiDomainMesh.visible = true;
      rig.ultiDomainMesh.scale.setScalar(0.88 + (tier - 2) * 0.22);
    }
    if (tier === 4) {
      // Awakened Ulti: Hero levitates slightly & unleashes full domain ring
      rig.hips.position.y += 0.12;
      rig.ultiDomainMesh.scale.setScalar(1.22);
    }
  }
}
