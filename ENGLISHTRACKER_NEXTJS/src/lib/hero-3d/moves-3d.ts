import type { HeroMove } from '@/components/exercises/vocabulary-blocks/combat-engine';
import type { ChibiCombatPose } from '../hero-chibi';
import type { Hero3DSkeleton } from './skeleton';
import type { DanceJoints } from './dances-3d';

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
}

/**
 * Applies rich 3D skeletal animations for every HeroMove and 4-tier Ultimate styles.
 * Idle (no move) remains FRONT-FACING; combat moves switch to dynamic 3/4 side angle.
 */
export function applyHero3DMoveAndPose(rig: Hero3DSkeleton, ctx: Pose3DContext): void {
  const { pose, frame = 0, move = null, moveT = 0, time = 0, tier = 1, isUlti = false } = ctx;
  const isIdleFront = pose === 'idle' && !move;

  // Reset combat VFX visibility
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
    }
    return;
  }

  // Base 3/4 combat orientation
  const t = Math.max(0, Math.min(1, moveT || 0.6));
  const swing = Math.sin(t * Math.PI);
  rig.root.rotation.set(0, 0.85, 0);
  rig.hips.position.set(0, 0.65, 0);
  rig.spine.rotation.set(0.18, 0.12, 0);
  rig.head.rotation.set(-0.14, 0.08, 0);
  rig.legL.rotation.set(0.45, 0, 0);
  rig.legR.rotation.set(-0.45, 0, 0);
  rig.capeSocket.rotation.set(0.55, 0, 0);

  if (pose === 'dash') {
    rig.hips.position.y = 0.63;
    rig.spine.rotation.set(0.28, 0, 0);
    rig.armL.rotation.set(0.65, 0, -0.2);
    rig.armR.rotation.set(0.75, 0, 0.2);
    rig.legL.rotation.set(0.6, 0, 0);
    rig.legR.rotation.set(-0.6, 0, 0);
    rig.capeSocket.rotation.set(0.78, 0, 0);
    if (tier >= 2) {
      rig.groundRingMesh.visible = true;
      rig.groundRingMesh.scale.setScalar(0.8 + tier * 0.15);
    }
    return;
  }

  if (pose === 'windup') {
    rig.spine.rotation.set(-0.2, -0.25, 0);
    rig.head.rotation.set(0.1, 0.2, 0);
    rig.armR.rotation.set(-2.45, 0, 0.25);
    rig.armL.rotation.set(-1.15, 0, -0.2);
    if (isUlti || tier >= 3) {
      rig.groundRingMesh.visible = true;
      rig.groundRingMesh.scale.setScalar(0.9 + tier * 0.2);
      rig.handOrbR.visible = true;
    }
    return;
  }

  if (pose === 'hit' || pose === 'stunned' || pose === 'defeated') {
    rig.hips.position.y = pose === 'defeated' ? 0.45 : 0.62;
    rig.spine.rotation.set(pose === 'defeated' ? -0.7 : -0.3, 0, 0);
    rig.armL.rotation.set(0.5, 0, -0.4);
    rig.armR.rotation.set(0.5, 0, 0.4);
    return;
  }

  // ---- ATTACK / MOVE-SPECIFIC 3D CHOREOGRAPHY ----
  switch (move) {
    case 'slashUp':
    case 'launcher':
    case 'uppercut': {
      // Rising strike + airborne lift
      rig.hips.position.y = 0.72 + swing * 0.32;
      rig.spine.rotation.set(-0.15, 0.25, 0);
      rig.armR.rotation.set(-2.35 + (1 - t) * 1.4, 0.1, 0.2);
      rig.armL.rotation.set(-0.6, 0, -0.35);
      rig.slashArcMesh.visible = true;
      rig.slashArcMesh.rotation.set(0, Math.PI / 2, -0.4);
      break;
    }

    case 'spinSlash':
    case 'drillSpin':
    case 'tripleTornado':
    case 'grappleSpin': {
      // 360-degree tornado spin!
      rig.root.rotation.set(0, 0.85 + t * Math.PI * 4, 0);
      rig.hips.position.y = 0.74 + swing * 0.22;
      rig.armR.rotation.set(-1.45, 0, 0.65);
      rig.armL.rotation.set(-1.45, 0, -0.65);
      rig.slashArcMesh.visible = true;
      rig.slashArcMesh.scale.setScalar(1.15);
      rig.groundRingMesh.visible = true;
      rig.groundRingMesh.scale.setScalar(1.1 + tier * 0.15);
      break;
    }

    case 'diveSlam':
    case 'quakeStomp':
    case 'heelDrop':
    case 'earthSpikes': {
      // High leap then heavy downward slam
      rig.hips.position.y = 0.6 + Math.max(0, 1 - t * 1.4) * 0.55;
      rig.spine.rotation.set(0.38, 0, 0);
      rig.armR.rotation.set(-0.85, 0, 0.15);
      rig.armL.rotation.set(-0.85, 0, -0.15);
      rig.groundRingMesh.visible = true;
      rig.groundRingMesh.scale.setScalar(1.15 + tier * 0.2);
      rig.slashArcMesh.visible = true;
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
      rig.armR.rotation.set(-1.55 + alt * 0.55, 0.1, 0.12);
      rig.armL.rotation.set(-1.55 - alt * 0.55, -0.1, -0.12);
      rig.handOrbR.visible = tier >= 2;
      rig.handOrbL.visible = tier >= 2;
      rig.slashArcMesh.visible = true;
      break;
    }

    case 'kiBeam':
    case 'spiralOrb':
    case 'hollowOrb':
    case 'tiaraDisc': {
      // Two-hand energy projection (Kamehameha / Rasengan / Hollow Purple)
      rig.spine.rotation.set(0.15, 0, 0);
      rig.armR.rotation.set(-1.55, -0.22, -0.15);
      rig.armL.rotation.set(-1.55, 0.22, 0.15);
      rig.handOrbR.visible = true;
      rig.handOrbL.visible = true;
      rig.handOrbR.scale.setScalar(0.9 + tier * 0.25);
      rig.groundRingMesh.visible = true;
      rig.groundRingMesh.scale.setScalar(1.0 + tier * 0.2);
      break;
    }

    case 'phantomDash':
    case 'godspeedBlink':
    case 'chronoSlash':
    case 'flowingDance': {
      // Low crouched Iaido / lightning dash slice
      rig.hips.position.y = 0.58;
      rig.spine.rotation.set(0.36, 0.3, 0);
      rig.armR.rotation.set(-1.6, 0.45, 0.25);
      rig.armL.rotation.set(0.5, 0, -0.35);
      rig.slashArcMesh.visible = true;
      rig.slashArcMesh.scale.setScalar(1.1 + tier * 0.12);
      break;
    }

    case 'seriousPunch':
    case 'giantPalm':
    case 'chidoriLance':
    case 'finisher': {
      // Level-differentiated Ultimate Finisher pose!
      rig.spine.rotation.set(0.28, 0.28, 0);
      rig.armR.rotation.set(-1.58, 0.15, 0.08);
      rig.armL.rotation.set(tier >= 3 ? -1.45 : -0.7, -0.15, -0.3);
      rig.handOrbR.visible = tier >= 2;
      rig.handOrbR.scale.setScalar(0.85 + tier * 0.3);
      rig.slashArcMesh.visible = true;
      rig.slashArcMesh.scale.setScalar(1.0 + tier * 0.18);
      break;
    }

    default: {
      // Standard slashDown / slashFlat / thrust
      rig.spine.rotation.set(0.22, 0.2, 0);
      rig.armR.rotation.set(-1.58 + swing * 0.15, 0.15, 0.12);
      rig.armL.rotation.set(-0.95, -0.15, -0.35);
      rig.slashArcMesh.visible = true;
      break;
    }
  }

  // ---- 4-LEVEL ULTIMATE ESCALATION (when isUlti / glowEyes is active) ----
  if (isUlti) {
    rig.groundRingMesh.visible = true;
    rig.groundRingMesh.scale.setScalar(0.9 + tier * 0.22);
    rig.slashArcMesh.scale.setScalar(1.05 + tier * 0.18);

    if (tier >= 2) {
      rig.handOrbR.visible = true;
    }
    if (tier >= 3) {
      rig.handOrbL.visible = true;
      rig.ultiDomainMesh.visible = true;
      rig.ultiDomainMesh.scale.setScalar(0.85 + (tier - 2) * 0.25);
    }
    if (tier === 4) {
      // Awakened Ulti: Hero levitates slightly & unleashes full domain ring
      rig.hips.position.y += 0.12;
      rig.ultiDomainMesh.scale.setScalar(1.22);
    }
  }
}
