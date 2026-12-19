# Audition stage v2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Audition gets rank-based V formation, a rhythm bar with one fixed zone, a live rank list, a compact prompt box
with per-theme decoration, accent sounds; Racing gets the same answer-box styling.

**Architecture:** Judgment moves to the server (zone percentages in `AuditionEngine`, sent in `audition_start`);
the client only draws. Layout maths lives in pure functions (`formation.ts`, `rank-board.ts`) with node tests;
components stay thin.

**Tech Stack:** Spring Boot 3 / JUnit; Next.js 14, React 18, CSS modules, node:test with the ts loader.

**Spec:** docs/superpowers/specs/2026-12-19-audition-stage-v2-design.md

## Global Constraints
- Reply and UI copy in Vietnamese. No GOOD in Audition. Racing scoring unchanged.
- Zone: `ZONE_FROM_PERCENT = 60`, `ZONE_TO_PERCENT = 75` of the window.
- No gradient text, glow halos, emoji icons, uppercase eyebrow labels.
- Desktop stage is drawn at logical 640x340 and scaled (ScaledStage); phones keep the old layout.

## Review Focus
- 1 player and 6 players: formation symmetric, nothing overlaps the rank list or the input.
- Ties in score keep a stable order (no flicker between equal rows).
- Player leaves mid-song: formation closes up, rank list drops the row.
- Correct word typed before the zone and submitted early is MISS (no retry in that round).
- Reduced-motion users get no slide/pulse animations.

---

### Task 1: Server judges by zone
**Files:** Modify `ENGLISHTRACKER_BACKEND/src/main/java/com/englishtracker/pvp/AuditionEngine.java`, `AuditionRunner.java`;
Test `.../AuditionEngineTest.java`, `AuditionRunnerTest.java`.
**Interfaces:** Produces `AuditionEngine.ZONE_FROM_PERCENT`, `ZONE_TO_PERCENT` (int, package-visible), `audition_start.zone = {from, to}`.
- [ ] Update tests: correct answer at 70% of window is PERFECT; at 20% and at 90% is MISS with 0 points and combo reset and
  the player cannot answer again that round; wrong text is still WRONG with 1 s lock; `audition_start` carries `zone`.
- [ ] Run `mvn -q test -Dtest=AuditionEngineTest,AuditionRunnerTest`. Expected: FAIL.
- [ ] Implement: in `submit`, after the text matches, `inZone = elapsed*100 >= windowMs*FROM && elapsed*100 <= windowMs*TO`;
  in zone -> existing PERFECT path; outside -> `t.combo=0; t.misses++`, record MISS outcome in `judged`, return ACCEPTED with
  that outcome (points 0). Remove `GOOD_POINTS` use from Audition.
- [ ] Run full `mvn -q test`. Expected: exit 0. Commit.

### Task 2: Client protocol and reducer know the zone
**Files:** Modify `src/lib/pvp/protocol.ts`, `src/lib/pvp/reducer.ts`; Test `src/tests/audition-reducer.test.mjs`.
**Interfaces:** `AuditionView.zone: {from:number; to:number}` (percent), default `{from:60,to:75}`.
- [ ] Test: `audition_start` with zone stores it; missing zone falls back to 60/75. Run, expect FAIL. Implement. Run, PASS. Commit.

### Task 3: Pure layout helpers
**Files:** Create `src/lib/pvp/formation.ts`, `src/lib/pvp/rank-board.ts`; Test `src/tests/formation.test.mjs`, `src/tests/rank-board.test.mjs`.
**Interfaces:**
- `formationSlots(n: number): {rank:number; dx:number; depth:number}[]` — rank 1-based; dx in slot units
  (negative left); odd n: rank 1 dx 0; even n: rank 1 dx -0.5, rank 2 dx +0.5; odd ranks left arm, even ranks right arm;
  each further pair adds 1 to |dx| and 1 to depth; depth 0 is the apex. Symmetric: for even n the set of dx is symmetric.
- `rankBoard(players: {id:string;name:string}[], scores: Record<string,number>, selfId: string, limit=3): {id,name,score,rank,self}[]`
  — sorted by score desc, ties by earlier join order; top `limit` plus the viewer if outside; rank is 1-based position.
- [ ] Tests for n=1..6 symmetry and rank placement, ties, viewer outside the top. Run FAIL; implement; PASS. Commit.

### Task 4: Rhythm bar, sounds, rank board components
**Files:** Create `src/components/pvp/RhythmBar.tsx(+css)`, `src/components/pvp/RankBoard.tsx(+css)`, `src/lib/pvp/answer-sfx.ts`.
**Interfaces:** `<RhythmBar startedAt:number timeoutMs:number zone:{from,to} now:number />` (square marker at
`(now-startedAt)/timeoutMs`, one zone block); `<RankBoard rows={rankBoard(...)} />` keyed by id, animates reorder by
`transform` using measured offsets; `playPerfect(combo)`, `playMiss()`, `playEnter()` via Web Audio (no-op without AudioContext).
- [ ] `tsc --noEmit` clean, render check in Task 6. Commit.

### Task 5: Stage rework
**Files:** Modify `AuditionStage.tsx`, `AuditionStage.module.css`, `PvpAnswerPanel.tsx`; Create `StageDecor.tsx(+css)`.
- [ ] Heroes placed with `formationSlots`; same size; crown + pedestal on rank 1; compact prompt box with label inside;
  answer box under rank-1 slot (viewer's own box, compact, with RhythmBar above); decoration per theme (dojo lanterns,
  rooftop string lights and skyline, temple pillars and braziers) as flat shapes; PERFECT triggers `playPerfect`, accent
  burst on the viewer's hero; MISS triggers `playMiss`. Reduced motion respected.
- [ ] `tsc` + node tests green. Commit.

### Task 6: Racing input and verification
**Files:** Modify `RaceTrack.tsx`/css (compact answer box style shared with Audition).
- [ ] Run the real stack, screenshot 1-player and multi-seat Audition and Racing at 1760x860 and 390x844, check no overlap.
- [ ] Full suites: `mvn -q test`, `npx tsc --noEmit`, node tests. Report the known failing `speech-cancel.test.mjs`. Commit and push.
