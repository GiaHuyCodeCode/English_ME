# Racing stages, driving hero, obstacles Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Racing gets a hero who really drives (wheel, oars, canopy, leaning), three selectable stages with real scenery, corner obstacles to dodge, and a set of delight effects.

**Architecture:** All new behaviour is client-side and derived from the room seed and existing server data. Pure functions (steer, stage data, scenery placement, obstacle choice, overtake detection, budgets) carry the logic and have node tests; React Three Fiber components only draw them with instancing. Backend changes only the valid `themeId` list for Racing rooms.

**Tech Stack:** Spring Boot 3 / JUnit (`mvn`), Next.js 14, three 0.187 + @react-three/fiber 8, node:test via `src/tests/ts-loader.mjs` (run `node --loader ./src/tests/ts-loader.mjs --test src/tests/<file>`; `npm test` as a whole errors, run the glob `src/tests/*.test.mjs`).

**Spec:** docs/superpowers/specs/2026-12-19-racing-stages-design.md (builds on docs/superpowers/specs/2026-12-19-racing-chase-cam-design.md; existing code in `src/components/pvp/RaceScene3D.tsx`, `src/lib/pvp/race-map.ts`, `race-motion.ts`)

## Global Constraints
- Stage ids: `coast`, `forest`, `snow` (`RACING_IDS`); Racing rooms accept and random only inside them; other modes keep `dojo|rooftop|temple`.
- No server messages added; scenery and obstacles derive from `seedFor(room.code)`.
- GPU budget: no shadows; DPR ≤ 1.5 (1 on weak devices); props instanced, only built within ±120 map units of the viewer; counts shrink via `tuneForDevice` / a budget function; dispose on unmount.
- `prefers-reduced-motion`: no shake, no flicker. Flat (no WebGL) view stays working.
- UI copy short Vietnamese; no emoji icons, no glow/gradient text, buttons ≥ 44 px; stage thumbnails are real captures of the 3D scene (WebP in `public/race/`).
- Scoring, schedule, windows (9 s / 4 s) unchanged. "Sát nút" = correct answer with `elapsedMs ≤ 25%` of `windowMs`, no score change.
- Dev harness pages and AuthGuard edits used for screenshots are temporary and never committed.

## Review Focus
- Racing room with a legacy `themeId` (`dojo`) or null: the client still picks a stage deterministically; the server never rejects an old room.
- Scenery never lands on the road lane, stays under the per-stage cap, and is identical for every player of a room.
- Solo racer and 4 racers: overtake banner fires once per real pass, never on ties or at the start.
- Obstacle at every corner for 5 and 30 corners, in all three terrains and stages.
- Weak device (budget tier low): fewer props, no weather, still renders; reduced motion: no shake.

---

## Phase 1 — Hero drives

### Task 1: Steering signal
**Files:** Create `src/lib/pvp/race-steer.ts`; Modify `src/lib/hero-3d/seated.ts`; Test `src/tests/race-steer.test.mjs`, `src/tests/seated.test.mjs`
**Interfaces:** Produces `steerAt(map: RaceMap, s: number): number` (−1..1, + = right turn, 0 on straights, magnitude 1 on a hairpin, ~0.55 on a right angle, S-bend swings ±0.5); `smoothSteer(prev: number, target: number, dtMs: number): number` (first-order, τ = 180 ms); `seatedJoints(kind, t, crashed, view, steer = 0)` adds the optional fifth arg.
- [ ] Write failing tests: sign follows `corner.dir` at corner apex; 0 on a straight; |value| ≤ 1; `smoothSteer` converges and never overshoots; `seatedJoints('kart',0,false,'rear',1)` leans `spine[2]` positive and turns arms opposite from `steer = −1`; boat arm pulls differ by side with steer (right turn ⇒ left arm pull amplitude larger).
- [ ] Run (expect FAIL), implement `steerAt` from the heading derivative of `map.samples` over ±6 units, normalized by the hairpin rate; extend `seatedJoints`; run (expect PASS); commit `feat(racing): steering signal`.

### Task 2: Wheel, oars, canopy and leaning in the 3D scene
**Files:** Create `src/components/pvp/RaceRig3D.tsx` (moves `VehicleBody` and `HeroSprite` out of `RaceScene3D.tsx` and adds accessories); Modify `src/components/pvp/RaceScene3D.tsx`
**Interfaces:** Consumes `steerAt`, `smoothSteer`. Produces `RaceRig3D({ vehicle, color, heroId, steerRef, crashed }: …)` where `steerRef: React.MutableRefObject<number>` is updated each frame by the scene.
- [ ] Implement: kart gets a wheel (torus) rotated `steer * 1.1` rad; boat gets two oars pivoting at the gunwales, swing `sin(t·2π·0.7 ± π)` with amplitude `0.5 + 0.5·|steer|` on the pulling side; plane gets a translucent canopy (opacity .25, `depthWrite false`) around the hero, wings bank `steer * 0.45` rad; body roll `steer * 0.18` (kart/boat); hero sprite passes `steer` to `paintSeatedHero`.
- [ ] `RaceScene3D` computes `steer = smoothSteer(prev, steerAt(map, s), dt)` per racer and writes `steerRef`.
- [ ] Verify: `npx tsc --noEmit` clean; temporary harness screenshot of kart, boat, plane mid-corner (steer visibly non-zero); commit `feat(racing): hero drives with wheel, oars and canopy`.

## Phase 2 — Three stages

### Task 3: Backend racing themes
**Files:** Modify `ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/pvp/PvpThemes.java`, `RoomService.java`; Test `RoomServiceTest.java`
**Interfaces:** Produces `PvpThemes.RACING_IDS = List.of("coast","forest","snow")`; `RoomService.create(..., RoomMode.RACING, song)` validates/randoms `themeId` against `RACING_IDS`.
- [ ] Tests: RACING with `coast` accepted; RACING with `dojo` throws the same error type as an unknown theme; RACING with null gets a value in `RACING_IDS`; DUEL with `coast` rejected; DUEL null still in `IDS`. Run `mvn -q test -Dtest=RoomServiceTest` (FAIL), implement, run (PASS), run `-Dtest='Racing*Test,RoomServiceTest,MatchRunnerTest,PvpControllerTest'`; commit `feat(racing): stage ids for racing rooms`.

### Task 4: Stage data
**Files:** Create `src/lib/pvp/race-stage.ts`; Test `src/tests/race-stage.test.mjs`
**Interfaces:** Produces `type StageId = 'coast'|'forest'|'snow'`; `STAGES: Record<StageId, StageDef>` with `{ id, label, blurb, sky: [top, bottom], fog: string, light: { ambient: number; sun: string }, road: [string,string,string], ground: [string,string,string], props: Record<0|1|2, PropRule[]>, night: boolean }`; `PropRule = { kind: PropKind; density: number /* per 100 units, both sides */; side?: 'both'|'inner'|'far'; sink?: boolean }`; `PropKind` string union (palm, shop, lamp, pine, snowPine, rock, reed, lotus, buoy, sailboat, iceberg, cloud, balloon, island, ring, birdFlock, arch, tent, tree…); `stageFor(themeId: string | null | undefined, seed: number): StageDef` (legacy/null ⇒ `['coast','forest','snow'][|seed| % 3]`).
- [ ] Tests: three stages exist with labels "Phố biển hoàng hôn", "Rừng sương sớm", "Núi tuyết đêm"; every stage defines props for all three terrains; `stageFor('forest', 1).id === 'forest'`; `stageFor('dojo', 7)` equals `stageFor(null, 7)` and is stable; colours are `#rrggbb`. Run FAIL → implement (palettes from the mockup `assets/racing-stages.png`) → PASS → commit.

### Task 5: Scenery placement
**Files:** Create `src/lib/pvp/race-scenery.ts`; Test `src/tests/race-scenery.test.mjs`
**Interfaces:** Consumes `RaceMap`, `StageDef`. Produces `interface Placement { kind: PropKind; x: number; z: number; rot: number; scale: number; s: number; side: -1|1 }`; `buildScenery(map: RaceMap, stage: StageDef, seed: number, maxPerKind?: number): Placement[]` (sorted by `s`); `visibleRange(placements, s, radius = 120): [number, number]` (index slice bounds by binary search).
- [ ] Tests: deterministic for a seed, different seeds differ; every placement lies outside the road lane (distance from the road centre line > 6 for props, water/sky props allowed ≥ 4) — check with `sampleAt`; no kind exceeds `maxPerKind` (default 400); counts > 0 for every kind listed in the stage; sky/water rules only appear in segments where `terrainAtS` matches; `visibleRange` returns a slice containing exactly placements with |s − s0| ≤ radius.
- [ ] Implement with mulberry32 (reuse the one in `race-map.ts` by exporting it as `rng`), walk the map every 4 units per terrain rule; commit.

### Task 6: Scenery, sky and light in the 3D scene
**Files:** Create `src/components/pvp/RaceProps3D.tsx` (prop geometry catalog + instancing), `src/lib/pvp/race-budget.ts`; Modify `RaceScene3D.tsx`; Test `src/tests/race-budget.test.mjs`
**Interfaces:** Produces `sceneBudget(tier: 'high'|'low'): { dpr: number; propScale: number; weather: boolean; maxPerKind: number }` (`high` 1.5/1/true/400, `low` 1/0.4/false/160); `RaceProps3D({ placements, viewerS, kinds? })` builds one `InstancedMesh` per `PropKind` (merged-primitive geometry, `vertexColors`), rewrites matrices only when `viewerS` moved ≥ 10 units; `RaceScene3D` takes `stage: StageDef`, colours sky, fog, light, road and ground from it and passes the budget to `<Canvas dpr>`.
- [ ] Test the budget (low < high everywhere); implement catalog with simple primitives for every `PropKind` used by the three stages; wire tier through `tuneForDevice` / `isTouchFirstDevice` (low on touch-first devices).
- [ ] Verify with harness screenshots: nine views (3 stages × 3 terrains); fix anything unreadable; commit.

### Task 7: Choosing and showing the stage
**Files:** Modify `src/components/pvp/CreateRoomSheet.tsx`, `src/components/pvp/AuditionLobby.tsx` (subtitle for racing), `src/components/pvp/RaceTrack.tsx`, `src/lib/pvp/themes.ts`, `src/app/student/pvp/[code]/page.tsx`; Create `public/race/{coast,forest,snow}.webp`; Test `src/tests/race-stage.test.mjs` (add `RACING_THEMES` shape test)
**Interfaces:** Produces `RACING_THEMES: { id: StageId; label: string; blurb: string; thumb: string }[]` in `themes.ts`; the sheet shows these (real thumbnails, label and one-line blurb, `aria-pressed`, ≥ 44 px) when mode is RACING and resets `themeId` when the mode changes; `RaceTrack` passes `stageFor(room.themeId, seedFor(room.code))` to the scene and the lobby shows "Ải: <label>".
- [ ] Capture the three thumbnails from the real scene (harness, 320×180, WebP), implement, screenshot the sheet at 1280 and 390 px for review, run the whole suite, commit.

## Phase 3 — Obstacles and delight

### Task 8: Obstacles and dodge motion
**Files:** Create `src/lib/pvp/race-obstacles.ts`; Modify `src/lib/pvp/race-motion.ts`; Test `src/tests/race-obstacles.test.mjs`, `src/tests/race-motion.test.mjs`
**Interfaces:** Produces `type ObstacleKind = 'truck'|'barrier'|'bike'|'fallenTree'|'boulder'|'deer'|'avalanche'|'sled'|'snowman'|'shark'|'wreck'|'netBuoys'|'crocodile'|'log'|'whirlpool'|'floe'|'seal'|'crackedIce'|'balloons'|'birds'|'islet'|'rockBelt'|'meteor'|'stormCloud'|'auroraWall'`; `interface Obstacle { kind: ObstacleKind; hit: 'spin'|'bump'|'bite'|'zap'|'scatter'|'sink' }`; `obstacleFor(stageId: StageId, terrain: 0|1|2, corner: number, seed: number): Obstacle` (kinds from the spec lists, stable per args); `lateralAt(i: RacerInput & { dir: 1|-1 }): number` in `race-motion.ts` (units across the road, + = toward the inner side of the bend): dodging answered racers ease to `+2.2` and back to 0 over `DRIFT_MS`; unanswered racers drift to `−2.2` (outer) until the window ends; crashed return to 0 after `CRASH_BACK`.
- [ ] Tests: every (stage, terrain, corner 0..29) pair returns a kind valid for that stage and terrain; deterministic; at least 2 different kinds appear across 12 corners; `lateralAt` sign and bounds; `racerS` unchanged.
- [ ] Implement, commit.

### Task 9: Obstacle rendering and reactions
**Files:** Create `src/components/pvp/RaceObstacle3D.tsx`; Modify `RaceScene3D.tsx`
- [ ] Draw the current corner's obstacle at the apex, offset toward the outer half of the road (from `corner.dir`), replacing the striped wall in the 3D view; apply `lateralAt` to racer positions; on a miss play the reaction by `hit` (spin = yaw spin, bump = hop, bite = obstacle snaps + hull rocks, zap = bolt flash + drop and recover, scatter = feathers, sink = dip); reduced motion ⇒ colour flash only. Each obstacle is built from ≤ 6 primitives and disposed on corner change.
- [ ] Verify: harness screenshots for one obstacle per terrain per stage and one miss frame; commit.

### Task 10: Effect logic and HUD
**Files:** Create `src/lib/pvp/race-fx.ts`, `src/components/pvp/RaceBanner.tsx`; Modify `RaceTrack.tsx`; Test `src/tests/race-fx.test.mjs`
**Interfaces:** Produces `isNearMiss(elapsedMs: number, windowMs: number): boolean` (≤ 25%); `detectOvertakes(prev: Record<string,number>, next: Record<string,number>, selfId: string): { passed: string[]; passedBy: string[] }` (strict order change only, ignores ids missing from either map and ties); `gapToNearest(positions: Record<string,number>, selfId: string): { id: string; meters: number } | null` (nearest other racer by absolute distance, rounded; null when alone); `RaceBanner` shows "Sát nút!" and "Vượt <tên>!" (and "<tên> vượt bạn") for 1.4 s, `role="status"`.
- [ ] Tests for the three functions (ties, solo, missing ids, boundary 25 %), implement, wire into `RaceTrack` (banners and a small "Cách <tên> 12 m" line), commit.

### Task 11: 3D effects
**Files:** Create `src/components/pvp/RaceFx3D.tsx`; Modify `RaceScene3D.tsx`
- [ ] In priority order, each gated by `sceneBudget(...)` and reduced motion: speed lines + FOV kick on near miss; real mystery box meshes at corners in `race.mystery` (spin, burst on pass); rings (sky) and buoys (water) at corner exits that flash on pass; tyre marks and wake trails behind racers; weather particles (coast: sun dust, forest: mist drift, snow: snowfall) off on low tier; finish confetti and podium (top three heroes) when `race.ranking` is set. Ambient decoration (birds crossing, jumping fish, deer) is placed by `buildScenery` as animated instances (≤ 8, no penalty).
- [ ] Verify: screenshots of each effect state; commit.

### Task 12: Quality pass and docs
- [ ] Capture the final harness screens at 1280×720 and 390×800 for create-room sheet, lobby and race in each stage; fix overlaps; `npx tsc --noEmit`, the whole node suite, `mvn -q test -Dtest='Racing*Test,RoomServiceTest,MatchRunnerTest'`, `npx next build`; update `2026-12-19-racing-mode-design.md` with a pointer to the stages design; commit and push.
