import { applyFaceEmotion, resetFaceRig, type FaceEmotion } from './accessories/face';
import { LANDING_MOVES, LAUNCH_MOVES, type HeroMove } from '@/components/exercises/vocabulary-blocks/combat-engine';
import type { Boss3DId, ChibiCombatPose } from './registry';
import type { Hero3DSkeleton } from './skeleton';
import type { DanceJoints } from './dances-3d';
import type { LivingJoints } from '@/components/exercises/vocabulary-blocks/hero-living-rhythm';
import { FLOOR, applyBodyKey, legDepth, level, lowestPoint } from './body-motion-3d';
import { chinSink, faceViewer, headOverflow } from './framing-3d';
import { bossKey, bossSlotAt, type BossFrame } from './boss-poses-3d';
import { hurtKey, hurtSlotAt, type HurtFrame, type HurtStyle } from './hero-hurt-3d';
import { gatherKey, gatherSlotAt, type GatherFrame } from './hero-gather-3d';
import { cheerKey, cheerSlotAt, type CheerFace, type CheerFrame, type LaughKind } from './hero-cheer-3d';
import { bossDuelKey, duelOrbs, duelSlotAt, heroDuelKey, type BossDuelAct, type DuelAct, type DuelFrame, type HeroDuelAct } from './duel-3d';
import { BACKDASH_KEYS, DASH_KEYS, GUARD, LANDING, SOMERSAULT_KEYS, airborne, blendKeys, familyOf, strikeKey, type CombatKey } from './combat-keys-3d';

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
  /** Optional explicit emotion override for preview/gallery (otherwise driven automatically by combat act). */
  emotion?: FaceEmotion;
  /** A talking mouth, 0 shut to 1 open. */
  mouthOpen?: number;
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

function applyFace(rig: Hero3DSkeleton, { mouth, eyes, wide }: CheerFace, tier: 1 | 2 | 3 | 4 = 1): void {
  const open = mouth > 0.05;
  if (open || eyes === 'happy') {
    applyFaceEmotion(rig.head, rig.eyesGroup, 'joy', {
      tier,
      laughOpen: mouth,
      laughWide: wide,
      laughHappyEyes: eyes === 'happy',
    });
    return;
  }
  resetFaceRig(rig.head, rig.eyesGroup, tier);
  if (eyes === 'narrow') rig.eyesGroup.scale.y = 0.72;
}

/** Height of the body's middle above the hips: the somersault turns about it. */
const FLIP_PIVOT = 0.45;
/** Where that middle hangs while it turns. */
const FLIP_MIDDLE = 1.1;

/** Bends the longer leg so both feet stand, unless one of them is lifted on purpose (a kick, a stamp). */
function footed(k: CombatKey): CombatKey {
  const apart = Math.abs(legDepth(k.legL, k.kneeL) - legDepth(k.legR, k.kneeR));
  const both = 1 - Math.max(0, Math.min(1, (apart - 0.16) / 0.12));
  if (both === 0) return k;
  const stood = level(k);
  return { ...k, kneeL: k.kneeL + (stood.kneeL - k.kneeL) * both, kneeR: k.kneeR + (stood.kneeR - k.kneeR) * both };
}

/** `lifted`: 0 stands on the floor (the hips are as low as the legs are bent), 1 hangs in the air. */
function applyKey(rig: Hero3DSkeleton, key: CombatKey, lifted = 0): void {
  const k = lifted < 1 ? footed(key) : key;
  rig.hips.position.set(0, 0.65 + k.y, 0);
  rig.hips.rotation.set(0, k.twist, 0);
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
  if (lifted < 1) rig.hips.position.y += (FLOOR + Math.max(0, k.y) - lowestPoint(rig)) * (1 - lifted);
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
  for (const o of [rig.root, rig.hips, rig.spine, rig.head, rig.legL, rig.legR, rig.elbowL, rig.elbowR, rig.kneeL, rig.kneeR]) to(o, 0, 0, 0);
  to(rig.armL, 0.1, 0, -0.18);
  to(rig.armR, 0.1, 0, 0.18);
  to(rig.capeSocket, 0.08, 0, 0);
  rig.hips.position.y += (0.68 - rig.hips.position.y) * w;
  for (const socket of [rig.weaponSocketR, rig.weaponSocketL]) socket.userData.grip = 1 - w;
}

/** The drawn body of a duel act, before its weapon is brought to where it has to be. */
export const applyDuelBody = (rig: Hero3DSkeleton, style: HurtStyle, bossId: Boss3DId | undefined, act: DuelAct, u: number): void => {
  applyBodyKey(rig, bossId ? bossDuelKey(bossId, style, act as BossDuelAct, u) : heroDuelKey(style, act as HeroDuelAct, u));
  // Twin blades on this one: the off hand is carried wider, or its blade crosses the face at three quarters on.
  if (bossId === 'crimson_juggernaut') rig.armL.rotation.z -= 0.55;
  // And this one's long blade is held out to its side for the same reason.
  if (bossId === 'six_eyed_swordsman') rig.armR.rotation.z += 0.6;
  if (bossId) lookAtViewer(rig);
  else frameHero(rig);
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

/** A head turned far over a bent trunk is lifted this much at most to keep its jaw out of the chest. */
const CHIN_LIFT = 0.14;

/** How much of the trunk's sideways lean the head makes up for. */
const EYES_LEVEL = 0.5;

/** Struck, or a boss with its own bearing: the head mostly goes where the body sends it, and leans towards the viewer. */
const STRUCK = 0.7;

/** Turns a fighter's head to the viewer and sets it on the neck, clear of the chest. */
export function lookAtViewer(rig: Hero3DSkeleton, share = 1, level = EYES_LEVEL): void {
  faceViewer(rig, share, level);
  seatHeadOnNeck(rig);
  rig.head.position.y += Math.min(CHIN_LIFT, Math.max(0, chinSink(rig) - 0.02));
}

/** The head to the viewer, and all of it on the picture: a leap is drawn no higher than the picture is, the arena lifts the sprite. */
function frameHero(rig: Hero3DSkeleton, share = 1, level = EYES_LEVEL): void {
  lookAtViewer(rig, share, level);
  const over = headOverflow(rig);
  if (over > 0) rig.hips.position.y -= Math.min(over, Math.max(0, lowestPoint(rig) - FLOOR));
  else rig.hips.position.y -= over;
}

export function applyHero3DMoveAndPose(rig: Hero3DSkeleton, ctx: Pose3DContext): void {
  if (ctx.duel && !ctx.boss && !ctx.hurt && !ctx.cheer && !ctx.gather) return poseHero3D(rig, ctx);
  poseHero3D(rig, ctx);
  const standing = ctx.pose === 'idle' && !ctx.move && !ctx.hurt && !ctx.gather;
  if (ctx.boss) lookAtViewer(rig, STRUCK, 0);
  else if (standing || ctx.cheer) seatHeadOnNeck(rig);
  else frameHero(rig, ctx.hurt ? STRUCK : 1, ctx.hurt || ctx.pose === 'flip' ? 0 : EYES_LEVEL);
}

const smooth = (k: number) => k * k * (3 - 2 * k);

/**
 * Share of a spinning blow's turn: wound up the other way, whipped round so that the blade comes back to the front exactly
 * on the contact, carried a little past, and settled.
 */
function whirl(t: number): number {
  if (t < 0.12) return -0.07 * smooth(t / 0.12);
  if (t < 0.5) return -0.07 + 0.95 * ((t - 0.12) / 0.38) ** 1.25;
  if (t < 0.72) return 0.88 + 0.17 * Math.sin(((t - 0.5) / 0.22) * Math.PI * 0.5);
  return 1.05 - 0.05 * smooth((t - 0.72) / 0.28);
}

/**
 * Applies rich 3D skeletal animations for all 38 HeroMoves and 4-tier Ultimate styles.
 * Idle (no move) remains FRONT-FACING; combat moves switch to dynamic 3/4 side angle.
 */
function poseHero3D(rig: Hero3DSkeleton, ctx: Pose3DContext): void {
  const { pose, frame = 0, move = null, moveT = 0, time = 0, tier = 1, isUlti = false, alt = false } = ctx;
  const isIdleFront = pose === 'idle' && !move;

  // Reset face & combat VFX visibility cleanly on every reused rig (Mouthless Idle by default)
  resetFaceRig(rig.head, rig.eyesGroup, tier);
  if (ctx.mouthOpen !== undefined) {
    applyFaceEmotion(rig.head, rig.eyesGroup, 'joy', { laughOpen: ctx.mouthOpen, laughWide: 0.8, laughHappyEyes: false, tier });
  } else if (ctx.emotion) {
    applyFaceEmotion(rig.head, rig.eyesGroup, ctx.emotion, { blink: ctx.blink, tier });
  } else if (ctx.blink && isIdleFront && !ctx.boss && !ctx.hurt && !ctx.cheer && !ctx.gather && !ctx.duel) {
    rig.eyesGroup.scale.y = 0.08;
  }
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
  rig.weaponSocketR.userData.levelled = false;
  rig.weaponSocketL.userData.levelled = false;

  if (ctx.boss) {
    const { id, frame: f } = ctx.boss;
    applyBodyKey(rig, bossKey(id, f.act, bossSlotAt(f.act, f.slot), f.kind));
    return;
  }

  if (ctx.hurt) {
    const { style, frame: f } = ctx.hurt;
    applyBodyKey(rig, hurtKey(style, f.act, hurtSlotAt(f), f.kind));
    if (!ctx.emotion) {
      const hurtEmotion: FaceEmotion = f.act === 'down' || f.act === 'kneel' ? 'dazed' : 'pain';
      applyFaceEmotion(rig.head, rig.eyesGroup, hurtEmotion, { tier });
    }
    return;
  }

  if (ctx.cheer) {
    const { style, laugh, shaft, frame: f } = ctx.cheer;
    const k = cheerKey(style, laugh, f.act, cheerSlotAt(f), shaft);
    applyBodyKey(rig, k.body);
    if (!ctx.emotion) {
      if (k.face.mouth > 0.05 || k.face.eyes === 'happy') {
        applyFace(rig, k.face, tier);
      } else if (f.act === 'flourish') {
        applyFaceEmotion(rig.head, rig.eyesGroup, 'hype', { tier });
      } else if (k.face.eyes === 'narrow') {
        rig.eyesGroup.scale.y = 0.72;
      }
    }
    rig.weaponSocketR.userData.twirl = k.right;
    rig.weaponSocketL.userData.twirl = k.left;
    rig.handOrbL.visible = k.orbs > 0;
    if (k.orbs > 0) rig.handOrbL.scale.setScalar(k.orbs);
    return;
  }

  if (ctx.gather) {
    const k = gatherKey(ctx.gather.style, ctx.gather.frame.act, gatherSlotAt(ctx.gather.frame));
    applyBodyKey(rig, k.body);
    if (!ctx.emotion) {
      applyFaceEmotion(rig.head, rig.eyesGroup, 'focus', { tier });
    }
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
    if (!ctx.emotion) {
      applyFaceEmotion(rig.head, rig.eyesGroup, 'focus', { tier });
    }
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
  // A shaft runs on from the arm the way a blade does, as it does in the duel, instead of hanging across it.
  rig.weaponSocketR.userData.levelled = true;
  rig.weaponSocketL.userData.levelled = true;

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
    const [open, tuck, reach] = SOMERSAULT_KEYS;
    const k = t < 0.2 ? blendKeys(GUARD, open, smooth(t / 0.2)) : t < 0.45 ? blendKeys(open, tuck, smooth((t - 0.2) / 0.25))
      : t < 0.62 ? tuck : t < 0.84 ? blendKeys(tuck, reach, smooth((t - 0.62) / 0.22)) : blendKeys(reach, GUARD, smooth((t - 0.84) / 0.16));
    // Off the floor for all but the ends.
    const up = Math.min(1, Math.min(t, 1 - t) / 0.17);
    applyKey(rig, k, up);
    // Front on to the viewer, it turns over its shoulder towards home, in the plane of the picture: the face never leaves it.
    rig.root.rotation.y = 0.85 * (1 - smooth(up));
    const turn = (0.35 * t + 0.65 * smooth(t)) * Math.PI * 2;
    rig.hips.rotation.z = turn;
    // The head stays level a little longer than the body, and gets there first.
    rig.head.rotation.z += -0.45 * Math.sin(turn);
    rig.hips.position.x = FLIP_PIVOT * Math.sin(turn) * up;
    rig.hips.position.y += (FLIP_MIDDLE - FLIP_PIVOT * Math.cos(turn) - rig.hips.position.y) * up;
    return;
  }

  // ---- ATTACK: one swing per hit, keyed by move family (a windup is the first part of the same swing) ----
  if (!ctx.emotion) {
    applyFaceEmotion(rig.head, rig.eyesGroup, 'battle', { tier });
  }
  const family = familyOf(move ?? 'slashDown');
  const swingT = !move && pose === 'windup' ? 0.28 : t;
  let k = strikeKey(family === 'flurry' && alt ? 'flurryLeft' : family, swingT);
  if (move === 'aerialRave') k = { ...k, y: k.y + 0.3 };
  // A blow that throws the boss up takes the hero with it; one that comes down starts from the air.
  const lifted = ctx.air || move === 'aerialRave' ? 1
    : move && LAUNCH_MOVES.has(move) ? Math.max(0, (swingT - 0.5) / 0.5)
      : move && LANDING_MOVES.has(move) ? Math.max(0, 1 - swingT / 0.42) : 0;
  if (lifted > 0) k = airborne(k, family === 'kick' || family === 'axe' ? lifted * 0.3 : lifted);
  if (move === 'glacierWall') k = { ...k, y: Math.min(k.y, 0.22) };
  applyKey(rig, k, lifted);
  // A full turn per hit: 0 and 1 are the same angle, so consecutive spins join without a jump.
  if (family === 'spin') rig.root.rotation.y = 0.85 + whirl(swingT) * Math.PI * 2;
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
