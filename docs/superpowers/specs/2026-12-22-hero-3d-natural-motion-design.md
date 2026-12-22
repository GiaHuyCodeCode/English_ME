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
