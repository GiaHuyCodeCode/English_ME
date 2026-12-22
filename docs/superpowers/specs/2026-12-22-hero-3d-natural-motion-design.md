# Hero 3D: natural combat and jump motion

Approved by the user 2026-12-22 (approach B). Branch `feat/hero-3d-natural-motion`.

## Intent
Heroes look stiff in the battle arena when they rush in, punch, kick, slash, spin blades and jump.
Make that motion read as a body moving.

## Why it is stiff today
1. Arms and legs are one rigid segment (`lib/hero-3d/skeleton.ts`).
2. The swing barely shows: a static windup pose switches to `attack` when the arm curve is already ~80% done.
3. The rush in is one static `dash` pose sliding across the arena.
4. `heroFlip` is computed by the combat engine but the 3D renderer ignores it.
5. A multi-hit beat usually swings once.

## Approaches
- A: animation only. Lowest risk, limbs stay sticks.
- **B (chosen): A plus elbow and knee joints and a wrist on the weapon.** Costs an audit of gear on 100 heroes.
- C: skinned models. Rebuilds every hero; rejected.

## Design
- **Skeleton:** add elbow and knee groups. Gear attached below a joint moves to the child group automatically,
  with no per-hero edits. Zero bend must look like today, so idle and dances do not change.
- **Strike timing:** windup, swing (visible), contact on the real hit time, follow-through, recover.
  One swing per hit.
- **Move families:** slash (shoulder, elbow, wrist in sequence), kick (knee chambers then extends),
  punch (elbow loads then snaps), spin (torso leads, blade trails).
- **Travel:** push off, fly, brake on the rush in; knees tuck in the air, bend on landing; a real back flip on retreat.
- **Bosses** share the rig and get the joints too.

## Constraints
- Smoothness is mandatory: frames stay pre-baked; measure bake time and browser frame times before and after;
  the baked-frame cache (256) must not thrash during an ultimate.

## Non-goals
New moves, new effects, changes to combat timing or damage, dance choreography.

## Left to the builder
Exact angles, slot counts, joint heights.

## Attack motion pass (asked for on 2026-12-22)
Fixed once on the shared rig and the combat engine, so all 100 heroes get it.
- **Beams** (`kiBeam`, `hollowOrb`, and finishers marked `beam` by `buildComboScript`): a `backdash` pose facing the boss, both
  palms held out once through every blow, no run back in between two beams, no flip on the spot. The trip adds 260 ms to the
  exchange, in `heroExchangeTiming`, so the scene and the word timer agree.
- **Air:** `airborne()` bends the legs of any swing played off the floor; the shadow and sigil (`.heroGround`) stay on it.
- **Run home:** one arc, the turn over when the feet touch, then a `land` pose that turns into the standing hero. The rush in
  turns out of it the same way.
- **Readable swings:** blows closer than `MIN_SWING_MS` share a swing. Damage, sound and effects still land on every blow.
- **Seams:** a beat starts where the last one ended. Cost: up to 63 more baked frames per hero (about 12 MB).
