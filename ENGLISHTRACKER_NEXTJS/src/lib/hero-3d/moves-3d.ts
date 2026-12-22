import type { HeroMove } from '@/components/exercises/vocabulary-blocks/combat-engine';
import type { ChibiCombatPose } from './registry';
import type { Hero3DSkeleton } from './skeleton';
import type { DanceJoints } from './dances-3d';
import type { LivingJoints } from '@/components/exercises/vocabulary-blocks/hero-living-rhythm';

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
}

/**
 * 4-phase anime action curve:
 * - 0.00..0.20: Anticipation (negative pull-back -1..0)
 * - 0.20..0.42: Snap (fast ease-out 0..1)
 * - 0.42..0.72: Impact Hold (stays at 1 so the strike reads crisply)
 * - 0.72..1.00: Recovery (eases back 1..0.25)
 */
function actionCurve(t: number): { pull: number; snap: number } {
  const u = Math.max(0, Math.min(1, t));
  if (u < 0.2) {
    const k = u / 0.2;
    return { pull: Math.sin(k * Math.PI * 0.5), snap: 0 };
  }
  if (u < 0.42) {
    const k = (u - 0.2) / 0.22;
    return { pull: 1 - k, snap: 1 - (1 - k) * (1 - k) };
  }
  if (u < 0.72) {
    return { pull: 0, snap: 1 };
  }
  const k = (u - 0.72) / 0.28;
  return { pull: 0, snap: 1 - k * 0.75 };
}

/**
 * Applies rich 3D skeletal animations for all 38 HeroMoves and 4-tier Ultimate styles.
 * Idle (no move) remains FRONT-FACING; combat moves switch to dynamic 3/4 side angle.
 */
export function applyHero3DMoveAndPose(rig: Hero3DSkeleton, ctx: Pose3DContext): void {
  const { pose, frame = 0, move = null, moveT = 0, time = 0, tier = 1, isUlti = false } = ctx;
  const isIdleFront = pose === 'idle' && !move;

  // Reset combat VFX visibility (keep 3D primitives minimal so PixelFX stays crisp)
  rig.eyesGroup.scale.y = ctx.blink ? 0.08 : 1;
  rig.slashArcMesh.visible = false;
  rig.groundRingMesh.visible = false;
  rig.ultiDomainMesh.visible = false;
  rig.handOrbL.visible = false;
  rig.handOrbR.visible = false;
  rig.slashArcMesh.rotation.set(Math.PI / 2 - 0.28, 0.12, -0.35);
  rig.slashArcMesh.scale.setScalar(1);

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
      rig.hips.position.set(0, d.hipsY, 0);
      rig.spine.rotation.set(...d.spine);
      rig.head.rotation.set(...d.head);
      rig.armL.rotation.set(...d.armL);
      rig.armR.rotation.set(...d.armR);
      rig.legL.rotation.set(...d.legL);
      rig.legR.rotation.set(...d.legR);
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

  // Base 3/4 combat orientation
  const t = Math.max(0, Math.min(1, moveT || 0.55));
  const { pull, snap } = actionCurve(t);
  rig.root.rotation.set(0, 0.85, 0);
  rig.hips.position.set(0, 0.65, 0);
  rig.spine.rotation.set(0.18, 0.12, 0);
  rig.head.rotation.set(-0.14, 0.08, 0);
  rig.legL.rotation.set(0.45, 0, 0);
  rig.legR.rotation.set(-0.45, 0, 0);
  rig.capeSocket.rotation.set(0.55, 0, 0);

  if (pose === 'dash') {
    rig.hips.position.y = 0.63;
    rig.spine.rotation.set(0.3, 0, 0);
    rig.armL.rotation.set(0.65, 0, -0.2);
    rig.armR.rotation.set(0.75, 0, 0.2);
    rig.legL.rotation.set(0.62, 0, 0);
    rig.legR.rotation.set(-0.62, 0, 0);
    rig.capeSocket.rotation.set(0.78, 0, 0);
    return;
  }

  if (pose === 'windup') {
    rig.spine.rotation.set(-0.22, -0.28, 0);
    rig.head.rotation.set(0.1, 0.22, 0);
    rig.armR.rotation.set(-2.45, 0, 0.25);
    rig.armL.rotation.set(-1.15, 0, -0.2);
    if (isUlti && tier >= 3) {
      rig.groundRingMesh.visible = true;
      rig.groundRingMesh.scale.setScalar(0.9 + tier * 0.18);
    }
    return;
  }

  if (pose === 'hit' || pose === 'stunned' || pose === 'defeated') {
    rig.hips.position.y = pose === 'defeated' ? 0.45 : 0.62;
    rig.spine.rotation.set(pose === 'defeated' ? -0.7 : -0.32, 0, 0);
    rig.armL.rotation.set(0.5, 0, -0.4);
    rig.armR.rotation.set(0.5, 0, 0.4);
    return;
  }

  // ---- ATTACK / MOVE-SPECIFIC 3D CHOREOGRAPHY (All 38 HeroMoves) ----
  switch (move) {
    case 'slashUp':
    case 'launcher':
    case 'uppercut': {
      // Rising strike + airborne lift
      rig.hips.position.y = 0.68 + snap * 0.34 - pull * 0.06;
      rig.spine.rotation.set(-0.18 * snap + 0.15 * pull, 0.26, 0);
      rig.armR.rotation.set(-2.4 * snap - 0.5 * pull, 0.12, 0.22);
      rig.armL.rotation.set(-0.65, 0, -0.35);
      break;
    }

    case 'flameTiger':
    case 'dragonCoil': {
      // Spiraling rising slash that unleashes a beast/dragon
      rig.hips.position.y = 0.7 + snap * 0.28;
      rig.spine.rotation.set(-0.12, 0.38 * snap - 0.25 * pull, 0.12);
      rig.armR.rotation.set(-2.1 * snap - 0.4 * pull, 0.35, 0.35);
      rig.armL.rotation.set(-1.1, -0.2, -0.3);
      break;
    }

    case 'spinSlash':
    case 'drillSpin':
    case 'tripleTornado':
    case 'grappleSpin': {
      // 360-degree tornado spin
      rig.root.rotation.set(0, 0.85 + t * Math.PI * 4, 0);
      rig.hips.position.y = 0.74 + snap * 0.22;
      rig.armR.rotation.set(-1.45, 0, 0.65);
      rig.armL.rotation.set(-1.45, 0, -0.65);
      break;
    }

    case 'roundKick': {
      // High sweeping roundhouse kick (Sanji / martial artists)
      rig.hips.position.y = 0.72 + snap * 0.14;
      rig.spine.rotation.set(0.14, -0.52 * snap + 0.2 * pull, -0.24 * snap);
      rig.legR.rotation.set(-1.62 * snap + 0.3 * pull, 0.28, 0.42 * snap);
      rig.legL.rotation.set(0.25, 0, 0);
      rig.armR.rotation.set(-0.4, 0, 0.45);
      rig.armL.rotation.set(-0.85, 0, -0.4);
      break;
    }

    case 'diveSlam':
    case 'quakeStomp':
    case 'heelDrop':
    case 'earthSpikes':
    case 'glacierWall': {
      // High leap / stomp then heavy downward impact
      const airLift = move === 'glacierWall' ? 0.22 : 0.54;
      rig.hips.position.y = 0.6 + Math.max(0, 1 - t * 1.45) * airLift;
      rig.spine.rotation.set(0.4 * snap - 0.18 * pull, 0.12, 0);
      rig.legR.rotation.set(-0.85 * pull + 0.35 * snap, 0, 0);
      rig.armR.rotation.set(move === 'glacierWall' ? -2.0 * snap : -0.85 * snap, 0, 0.22);
      rig.armL.rotation.set(-0.85, 0, -0.22);
      break;
    }

    case 'rushJab':
    case 'meteorFist':
    case 'aerialRave':
    case 'plumBlossom':
    case 'cardStorm': {
      // Rapid alternating left-right flurry
      const alt = Math.sin(t * Math.PI * 6);
      rig.hips.position.y = move === 'aerialRave' ? 0.95 : 0.66;
      rig.armR.rotation.set(-1.55 + alt * 0.58, 0.12, 0.12);
      rig.armL.rotation.set(-1.55 - alt * 0.58, -0.12, -0.12);
      break;
    }

    case 'cloneRush':
    case 'shadowRise': {
      // Hand-seal / summoning stance before clones or shadows erupt
      rig.hips.position.y = 0.61;
      rig.spine.rotation.set(0.24, 0, 0);
      rig.armR.rotation.set(-1.15, -0.45, -0.25);
      rig.armL.rotation.set(-1.15, 0.45, 0.25);
      rig.legL.rotation.set(0.55, 0, 0);
      rig.legR.rotation.set(-0.55, 0, 0);
      break;
    }

    case 'kiBeam':
    case 'spiralOrb':
    case 'hollowOrb':
    case 'tiaraDisc': {
      // Two-hand energy projection (Kamehameha / Rasengan / Hollow Purple)
      rig.spine.rotation.set(0.18 * snap - 0.15 * pull, 0, 0);
      rig.armR.rotation.set(-1.55 * snap - 0.4 * pull, -0.22, -0.15);
      rig.armL.rotation.set(-1.55 * snap - 0.4 * pull, 0.22, 0.15);
      rig.handOrbR.visible = true;
      rig.handOrbR.scale.setScalar(0.8 + tier * 0.2);
      break;
    }

    case 'rocketPunch': {
      // Straight-arm rocket punch extension with braced off-hand
      rig.spine.rotation.set(-0.12 * snap + 0.15 * pull, 0.35 * snap, 0);
      rig.armR.rotation.set(-1.58 * snap - 0.5 * pull, 0, 0);
      rig.armL.rotation.set(0.45, 0, -0.35);
      break;
    }

    case 'chainLash': {
      // Wide whip/chain yank back
      rig.spine.rotation.set(-0.24 * snap + 0.2 * pull, -0.25 * snap, 0);
      rig.armR.rotation.set(-1.2 * pull + 0.4 * snap, 0.35, 0.48);
      rig.armL.rotation.set(-0.8, 0, -0.3);
      break;
    }

    case 'thrust': {
      // Deep forward lunge pierce
      rig.hips.position.y = 0.6;
      rig.spine.rotation.set(0.36 * snap, 0.25, 0);
      rig.armR.rotation.set(-1.58 * snap - 0.45 * pull, 0.05, 0.05);
      rig.armL.rotation.set(0.55, 0, -0.35);
      rig.legL.rotation.set(0.7, 0, 0);
      rig.legR.rotation.set(-0.7, 0, 0);
      break;
    }

    case 'slashFlat': {
      // Wide horizontal cleave
      rig.spine.rotation.set(0.18, 0.48 * snap - 0.42 * pull, 0);
      rig.armR.rotation.set(-1.45, 0.55 * snap - 0.6 * pull, 0.45);
      rig.armL.rotation.set(-0.75, -0.2, -0.35);
      break;
    }

    case 'phantomDash':
    case 'godspeedBlink':
    case 'chronoSlash':
    case 'flowingDance': {
      // Low crouched Iaido / lightning dash slice
      rig.hips.position.y = 0.58;
      rig.spine.rotation.set(0.38 * snap, 0.35 * snap - 0.25 * pull, 0);
      rig.armR.rotation.set(-1.62 * snap, 0.45, 0.25);
      rig.armL.rotation.set(0.5, 0, -0.35);
      break;
    }

    case 'seriousPunch':
    case 'giantPalm':
    case 'chidoriLance':
    case 'finisher': {
      // Level-differentiated Ultimate Finisher pose
      rig.spine.rotation.set(0.3 * snap - 0.22 * pull, 0.32 * snap, 0);
      rig.armR.rotation.set(-1.58 * snap - 0.75 * pull, 0.15, 0.08);
      rig.armL.rotation.set(tier >= 3 ? -1.45 : -0.7, -0.15, -0.3);
      break;
    }

    default: {
      // Standard overhead slashDown
      rig.spine.rotation.set(0.24 * snap - 0.2 * pull, 0.2, 0);
      rig.armR.rotation.set(-1.58 * snap - 0.85 * pull, 0.15, 0.12);
      rig.armL.rotation.set(-0.95, -0.15, -0.35);
      break;
    }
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
