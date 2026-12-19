# Racing chase-cam Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Racing gets one long chase-cam 3D map, slow-motion corners where the Enter moment decides the gap, and music that never restarts.

**Architecture:** The server stays the clock and the source of truth (positions, gaps). Backend changes only the gain formula and adds `elapsedMs` to `race_judgment`. The client draws: pure functions (map generation, motion, camera, drift colours) hold all the maths and have node tests; one React Three Fiber scene draws them; the old side/top corner views stay as the no-WebGL fallback.

**Tech Stack:** Spring Boot 3 / JUnit (`./mvnw` is absent: use `mvn`), Next.js 14, React 18, three 0.187 + @react-three/fiber 8, node:test through `src/tests/ts-loader.mjs`.

**Spec:** docs/superpowers/specs/2026-12-19-racing-chase-cam-design.md (mockups in `docs/superpowers/specs/assets/`)

## Global Constraints
- UI copy in Vietnamese. No gradient text, glow halos, emoji icons (stage-ux spec).
- Window 9 s, cruise 4 s, corners 5..30, track 1000 m: unchanged (`RacingRunner.WINDOW_MS/CRUISE_MS`, `RacingEngine`).
- Gain per correct word: `scaled(BASE_GAIN=24 + SPEED_RATE=2 × secondsLeftInWindow + 4×min(combo−1,5))`; MISS −20 and `MAX_BEHIND=100` unchanged; items, mystery boxes, shield unchanged.
- Slow-motion floor 0.3× (`SLOW_FLOOR`).
- Server time is truth; the client never decides a judgment.
- Stage is drawn at logical 640×320 inside `ScaledStage`; phones keep working.

## Review Focus
- 5 and 30 corners: map builds, headings stay within ±π total (no looping self-overlap), no NaN.
- A client that joins or reconnects mid-window (no `answeredAt`, elapsed already large): racers land at the right place, nothing throws.
- Everyone answers early (server closes the window before 9 s): cornering plays out, the next cruise starts cleanly.
- Two players answer in the same millisecond: equal gain; an answer at exactly `windowMs` gets the base gain only (never negative).
- One player alone (solo race) and no WebGL: no divide-by-zero in the queue offset; the old corner view renders.

---

### Task 1: Server gain by Enter moment

**Files:**
- Modify: `ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/pvp/RacingEngine.java`, `.../RacingRunner.java`
- Test: `ENGLISHTRACKER_BACKEND/src/test/java/com/englishtracker/pvp/RacingEngineTest.java`, `RacingRunnerTest.java`

**Interfaces:**
- Produces: `race_judgment` data gains `"elapsedMs": long` (ms since the window opened, server clock). `RacingEngine.BASE_GAIN = 24`, `RacingEngine.SPEED_RATE = 2` (package-visible constants).

- [ ] **Step 1: Write failing tests in `RacingEngineTest`:** `gainGrowsWithTheSecondsLeft` (a at 0 ms → delta 42, at 4_500 → 33, at 9_000 → 24, W = 9_000, 8 corners); `sameMomentSameGain` (a and b both at 3_000 → equal delta); `comboBonusStillStacks` (second consecutive correct corner adds +4 on top of the speed gain); `lateAnswerIsNeverNegative` (answer at exactly `W` → 24). Update every existing assertion that hard-codes 40/24 (`perfectGoodAndMissMoveYouForwardMoreOrBack`, combo, boost tests) to the new formula.
- [ ] **Step 2:** Run `cd ENGLISHTRACKER_BACKEND && mvn -q test -Dtest=RacingEngineTest`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement.** In `RacingEngine`: add the two constants, fields `long windowMs`, `long windowStart`, `Map<UUID,Long> answeredAt`; `startCorner` stores/clears them; `submit` records `nowMs - windowStart` when the result is ACCEPTED and not MISS; `closeCorner` computes `scaled(BASE_GAIN + Math.round(SPEED_RATE * (windowMs - elapsed) / 1000f) + COMBO_STEP * min(combo−1, COMBO_CAP))` for non-miss outcomes. Keep the PERFECT/GOOD label from the judge (still used for badges).
- [ ] **Step 4:** In `RacingRunner.onAnswer` ACCEPTED branch add `d.put("elapsedMs", nowMs.getAsLong() - r.windowStartedAt)`. In `RacingRunnerTest` assert `elapsedMs` is present and ≥ 0 on the `race_judgment` message (line ~100).
- [ ] **Step 5:** Run `mvn -q test -Dtest='Racing*Test,RoomServiceTest'`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(racing): gain follows the Enter moment`.

### Task 2: Client state — music start and window timing

**Files:**
- Modify: `ENGLISHTRACKER_NEXTJS/src/lib/pvp/protocol.ts` (`race_judgment` data adds `elapsedMs: number`), `src/lib/pvp/reducer.ts`, `src/app/student/pvp/[code]/page.tsx`
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/race-reducer.test.mjs`

**Interfaces:**
- Produces on `RaceView`: `startedAt: number` (set once at `race_start`, never changed), `windowOpenedAt: number | null` (set at `question_start` while a race is on, null after `race_corner`), and `badges[id]` gains `elapsedMs: number`.

- [ ] **Step 1: Failing tests:** `race music clock is set once and survives cruises` (after `race_start` at now 5000 and two `race_cruise`, `race.startedAt === 5000`); `window opening is remembered and cleared when the corner closes`; `a judgment keeps how long the player took` (`badges.a.elapsedMs === 2300`).
- [ ] **Step 2:** Run `cd ENGLISHTRACKER_NEXTJS && npm test -- --test-name-pattern="race"`. Expected: FAIL.
- [ ] **Step 3:** Implement in the reducer cases `race_start`, `question_start`, `race_judgment`, `race_corner`.
- [ ] **Step 4:** In `page.tsx` line ~43 pass `state.race?.startedAt` (not `cruiseStartedAt`) to `useAuditionMusic` for racing.
- [ ] **Step 5:** Run `npm test`. Expected: PASS. **Step 6: Commit** `fix(racing): music keeps one clock for the whole race`.

### Task 3: Long map generator

**Files:**
- Create: `src/lib/pvp/race-map.ts`, `src/lib/pvp/seed.ts`; Modify: `src/components/pvp/AuditionStage.tsx` (import `seedFor` from `seed.ts`, delete the local copy)
- Test: `src/tests/race-map.test.mjs`

**Interfaces (Produces):**
```ts
export type CornerKind = 'right-angle' | 's-bend' | 'hairpin';
export interface MapSample { s: number; x: number; z: number; heading: number }
export interface MapCorner { index: number; kind: CornerKind; dir: 1 | -1; entryS: number; apexS: number; exitS: number }
export interface RaceMap { length: number; corners: MapCorner[]; samples: MapSample[] } // samples every 2 units
export function seedFor(code: string): number            // seed.ts, moved unchanged
export function buildRaceMap(seed: number, corners: number): RaceMap
export function sampleAt(map: RaceMap, s: number): MapSample   // clamped to [0, length], interpolated
export function terrainAtS(map: RaceMap, s: number): 0 | 1 | 2 // terrain of the next corner via terrainForCorner
```
- [ ] **Step 1: Tests:** same seed ⇒ deep-equal maps, different seeds differ; `corners.length === n` for n = 5, 8, 30; `entryS < apexS < exitS` and next `entryS ≥` previous `exitS`; net heading change over a corner ≈ ±π/2 (right-angle), ≈ ±π (hairpin), ≈ 0 (s-bend), tolerance 0.15 rad; cumulative heading never exceeds π+0.01 (flip `dir` when it would); `sampleAt` is continuous (adjacent 1-unit steps ≤ 1.5 apart) and clamps; `terrainAtS` is non-decreasing and reaches 2 when n ≥ 3.
- [ ] **Step 2:** `npm test -- --test-name-pattern="race-map"` ⇒ FAIL. **Step 3:** Implement with a seeded PRNG (mulberry32), straight length 50, corner arc length by kind (right-angle 30, s-bend 50, hairpin 40). **Step 4:** `npm test` ⇒ PASS. **Step 5: Commit** `feat(racing): seeded long map`.

### Task 4: Motion, camera and drift colours

**Files:**
- Create: `src/lib/pvp/race-motion.ts`, `src/lib/pvp/race-drift.ts`
- Test: `src/tests/race-motion.test.mjs`

**Interfaces:**
- Consumes: `RaceMap`, `MapCorner` (Task 3).
- Produces:
```ts
export const SLOW_FLOOR = 0.3; export const APPROACH = 40; export const DRIFT_MS = 1600; export const CRASH_BACK = 12;
export function approachFraction(elapsedMs: number, windowMs: number): number // 0..1, speed 1→0.3: (t − 0.35t²)/0.65, t = clamp(elapsed/window)
export function timeScaleAt(elapsedMs: number, windowMs: number): number     // 1 − 0.7·t, floor 0.3
export interface RacerInput { corner: MapCorner; behindUnits: number; elapsedMs: number; windowMs: number; answeredAtMs: number | null; crashed: boolean }
export function racerS(i: RacerInput): number // distance along the map during a corner window
export function chaseCamera(p: {x:number;z:number;heading:number}, back?: number, height?: number): { position: [number,number,number]; lookAt: [number,number,number] } // defaults back 14, height 14 (45°)
export function driftColors(heroId: string): [string,string,string,string] // race-drift.ts: heroPaletteFor ramp, fallback ['#1e1b4b','#38bdf8','#ffffff','#ffffff']
```
`racerS`: unanswered ⇒ `apexS − APPROACH·(1−approachFraction) − behindUnits`; answered at `t_a` ⇒ continues from that point to `exitS` over `DRIFT_MS` with ease-out; crashed ⇒ reaches `apexS − behindUnits` then goes back `CRASH_BACK` over 650 ms.
- [ ] **Step 1: Tests:** `approachFraction(0)=0`, `(window)=1`, monotonic over 20 steps, last-step speed ≈ 0.3× the first; `timeScaleAt` from 1 to 0.3 and never below 0.3 for elapsed > window; `racerS` unanswered at window end equals `apexS − behindUnits`; answered early passes `apexS` and ends at `exitS`; two racers with `behindUnits` 0 and 10 keep a 10-unit gap in approach; elapsed far beyond window (reconnect) returns a finite number; `chaseCamera` sits behind the heading, height == back (45°), lookAt is the point; `driftColors('unknown-id')` returns the 4-colour fallback and a real hero id returns 4 `#hex` strings.
- [ ] **Step 2** run ⇒ FAIL. **Step 3** implement. **Step 4** `npm test` ⇒ PASS. **Step 5: Commit** `feat(racing): slow-motion and chase-camera maths`.

### Task 5: 3D scene and wiring

**Files:**
- Create: `src/components/pvp/RaceScene3D.tsx`, `src/lib/pvp/webgl.ts` (`export function hasWebGL(): boolean`)
- Modify: `src/components/pvp/RaceTrack.tsx`

**Interfaces:**
- Consumes: Tasks 2–4. Produces `RaceScene3D({ map, players, selfId, race, now, crash, onReady })` where `race` is `RaceView`, `crash` is the existing per-player crash record.

- [ ] **Step 1: Build `RaceScene3D`** (react-three-fiber `<Canvas>`): road ribbon geometry from `map.samples` (width 7), ground/water/sky tint by `terrainAtS` thirds (nhựa, sông, trời), gates at terrain boundaries; low-poly kart/boat/plane per racer by terrain (`vehicleFor`), the seated hero drawn on a `CanvasTexture` sprite using the existing `SeatedHero` canvas logic from `RaceVehicles.tsx` (export it); camera follows the viewer through `chaseCamera`; each frame set every racer's `s` with `racerS` (`behindUnits = (leaderPos − pos)·map.length/trackLength·0.5`, 0 when alone) and the scene time scale with `timeScaleAt` while a window is open. Drift: spawn particles coloured by `driftColors(heroId)` and play the drift at slow speed; crash: red flash + shake (skip the shake when `prefers-reduced-motion`).
- [ ] **Step 2: Wire `RaceTrack`:** build the map once with `useMemo(() => buildRaceMap(seedFor(room.code), corners))`; render `RaceScene3D` when `hasWebGL()`; otherwise keep the current side/top view unchanged. Remove the "từ trên / nghiêng" toggle only in the WebGL branch; keep HUD chip, rank/terrain label, mute button and `PvpAnswerPanel`. Pass `answeredAtMs = race.windowOpenedAt != null ? badges[id].elapsedMs : null` for each player.
- [ ] **Step 3: Verify build:** `cd ENGLISHTRACKER_NEXTJS && npx tsc --noEmit && npm test && npm run build`. Expected: all pass.
- [ ] **Step 4: Visual check:** with a temporary harness page (not committed) that feeds a fake `RaceView` of 3 players across all three terrains, take Playwright screenshots (deviceScaleFactor 1) of: approach, drift after Enter, crash, and a phone viewport (390×800); confirm the camera is ~45° behind the hero, the corner is visible ahead, and the HUD/answer box do not overlap. Delete the harness.
- [ ] **Step 5: Commit** `feat(racing): chase-cam 3D track with slow-motion corners`.

### Task 6: Docs

- [ ] Update `docs/superpowers/specs/2026-12-19-racing-mode-design.md` "Hybrid track" and "Out of scope" sections to point at the chase-cam design (angle toggle replaced; music now supported); commit `docs(racing): point the mode spec at the chase-cam design`.
