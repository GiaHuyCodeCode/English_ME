# Hero & Boss Upgrade, Phases 2–6 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. The user asked for every phase without approval stops ("hoàn thành hết tất cả phase, anh verify sau", 10-12).

**Goal:** 24 schools, 12 ultimate stagings, 8 HD bosses with five moves and two ultimates each, and a visual/audio pressure layer, without costing frame rate.

**Spec:** `docs/superpowers/specs/2026-12-10-hero-boss-upgrade-design.md` (sections 5–9)

**Tech Stack:** Next.js 14, TypeScript, canvas 2D, vendored pixelfx in a Web Worker, `node --test`.

## Global Constraints

- Visuals and sound only: no change to scoring, SRS, hearts, rage, input lock time, exchange durations.
- All pixel effects run in the worker (`pixel-fx-client`); no new per-frame `filter`, `box-shadow` or DOM animation beyond `opacity`/`transform`.
- Ultimate peak effect cost ≤ 16 ms, boss move ≤ 10 ms (cost table); `nuke`, `portal`, `bigExplosion` never with another effect above 3 ms.
- `?classic=1` brings back the previous boss art and boss attacks.
- Our own drawings: no sprites, logos or frames from the source works.
- One stacked branch per phase: `worktree-hero-boss-phase-2` … `-6`.

## Review Focus

1. A boss attack during a reduced-motion session still shows one readable contact frame.
2. Keyboard open on a phone: boss stays 96×72 and does not cover the input or HUD.
3. A device without `OffscreenCanvas`: boss moves and ultimates still render on the main thread.
4. Ghost race (no boss): none of the boss art, moves or pressure layer applies.
5. A fallen boss (stage clear) still falls, shatters and holds the same total time.

## Tasks

### 2. Twenty-four schools
- `hero-schools.ts`: 24 `SchoolId`s with `name`, `tempo` 1.15–1.45, `hitFx`, `slash`, `entry`.
- Reassign every identity's `school` from the spec table; `SCHOOL_MOVES: Record<move, readonly SchoolId[]>`.
- Test: 24 schools, each with heroes; every exclusive move used only by its listed schools.

### 3. Twelve stagings
- `hero-identity/stagings.ts`: `stage(k: StagingId, name, cast: { gather, main, after? , extra? }): HeroUlti` — phases, `impactFrame` only for K3, K4, K7, K9 and the last blow of K6.
- `hero-identity/ultimates.ts`: one line per hero (`[K, gather, main, after]`) from the spec's staging descriptions.
- `ulti.stage` overlays (dim, hush, veil, push, floor shadow, cracks, cut line) drawn by `BattleVfxCanvas`.
- Finisher cues play within 0.8 s; no technique effect used by more than 12 techniques.
- Vendor only the effects the data uses; re-measure `pixel-fx-cost.ts`; budget 16 ms; worker warms only the current hero's and boss's effects.
- Tests: counts per staging, `impactFrame` rule, same school + same staging differ in main effect, reuse ≤ 12, budget.

### 4. HD bosses
- `boss-hd/painter.ts` (part rasteriser: 4-tone shading, outline), `boss-hd/<boss>.ts` (8 files), `boss-hd/index.ts` (`drawHdBoss(canvas, bossId, pose, frame, opts)`, frame cache).
- Poses idle (8 frames), windup, attack, dash, hit, stunned, laugh, flex, fall, defeated; damage 0–2; phase 2 form.
- CSS sizes 144×108 / 288×216 / keyboard 96×72; contact gap from the boss's width.
- Test: every boss × pose × phase paints inside 96×72, differs from idle, phase 2 differs, silhouette rules (width ≥ 56, ≥ 4 tones).
- Contact sheet looked at for every boss.

### 5. Boss moves
- `boss-identity/index.ts`: per boss five moves and two ultimates as timed `BossCue`s on the existing hit rhythm; two new `BossSkillId`s per boss.
- `BattleVfxCanvas`: cues go to the worker; main thread keeps telegraph, darkening, floor and screen marks only.
- Tests: 5 moves per boss, every fx exists, cost ≤ 10 ms, hits match `bossAttackHits`.

### 6. Pressure
- Rage posture and darker arena per rage step, ultimate name warning at full rage, charge sound, shattering heart, lasting arena crack, heartbeat at one heart (quiet, silent while a word is read), phase-two roar and music.
- All off in reduced motion except sound and text.

### Verify every phase
`npm test` · `npx tsc --noEmit` · `npm run lint` · `npm run build` · look at it in headless Edge · commit · push.
