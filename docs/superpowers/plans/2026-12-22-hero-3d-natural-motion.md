# Hero 3D Natural Motion Implementation Plan

> Executed natively (superpowers:executing-plans) in the planning session.

**Goal:** Heroes bend and swing like bodies when they rush, strike, jump and flip in the battle arena.
**Spec:** `docs/superpowers/specs/2026-12-22-hero-3d-natural-motion-design.md`

## Global Constraints
- Frames stay pre-baked; a warrior's warm set fits in `MAX_BAKED_FRAMES` (256).
- Zero elbow/knee bend looks like today: idle, dances, racing do not change.
- Combat timing, damage and effects do not change.

## Review Focus
- Gear straddling a joint detaching when bent: check by eye on screenshots.
- Flip clipped by the 256x192 frame: screenshot mid-flip.
- Cached rig keeping bend or flip rotation from the previous draw: test.
- Warm set evicting itself for multi-flurry kits: test.
- Bosses (loop `moveT` 0..1) popping at the wrap: pose at t=0 equals t=1, test.

All paths are under `ENGLISHTRACKER_NEXTJS/src/`. Test command: `npm test` in `ENGLISHTRACKER_NEXTJS`.

### Task 1: Elbow and knee joints
**Files:** `lib/hero-3d/skeleton.ts`, `lib/hero-3d/registry.ts`, test `tests/hero-3d-motion.test.mjs`
**Produces:** `Hero3DSkeleton.elbowL/elbowR/kneeL/kneeR: THREE.Group`; `bindLimbGear(rig): void`
(moves every arm/leg child at or below the joint into the joint group, keeping world position).
- [ ] Test: gear at y -0.38 ends up under the elbow with unchanged world position; shoulder gear stays.
- [ ] Implement, call after `assembleHero3D` / boss signature. Test, commit.

### Task 2: Strike phase from the combat engine
**Files:** `components/exercises/vocabulary-blocks/combat-engine.ts`, same test
**Produces:** `strikePhase(vt: number, hits: readonly number[]): { t: number; hit: number }` with `t = 0.5`
exactly at each hit; snapshot fields `heroPoseT: number` (approach progress / strike phase / flip) and `heroAlt: boolean`.
- [ ] Test: contact at 0.5 for 1 and 3 hits, `t` in 0..1, `hit` indexes. Implement, test, commit.

### Task 3: Keyframed strikes, dash and flip
**Files:** `lib/hero-3d/moves-3d.ts`, same test
**Consumes:** joints from task 1. `Pose3DContext.alt?: boolean`; `ChibiCombatPose` gains `'flip'`.
Families: slash, rise, flat, thrust, punch, flurry, kick, spin, slam, cast, chain, seal.
Keys at t = 0 guard, 0.28 windup, 0.5 contact, 0.66 follow-through, 1 guard. `windup` with a move draws like `attack`.
- [ ] Test per `HeroMove`: t=0 equals t=1; windup differs from contact; idle after a flip has all
  elbow/knee/hips rotations zero. Implement, test, commit.

### Task 4: Baking and arena wiring
**Files:** `lib/hero-3d/prebake.ts`, `lib/hero-3d/registry.ts`, `lib/pixel-sprites.ts`,
`components/exercises/vocabulary-blocks/VocabularyScene.tsx`, same test
**Produces:** `PREBAKE_SLOTS = 13` (16 overflowed the 256-frame cache); `ultiWarmJobs(moves): {pose, move?, slot, glow, alt}[]`;
`bakeSlotFor(pose, t): number` (dash/flip use 8 levels).
- [ ] Test: every warrior kit's job count <= 256. Implement, wire `heroPoseT`/`heroAlt`, test, typecheck, commit.

### Task 5: Verify in a browser
- [ ] Contact-sheet screenshots of each family and of gear-heavy heroes; fix what looks broken.
- [ ] Measure per-frame bake time before (main) and after.
