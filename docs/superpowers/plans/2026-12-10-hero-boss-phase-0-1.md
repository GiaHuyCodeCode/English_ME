# Hero & Boss Upgrade, Phases 0–1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Measure the battle's frame cost so later phases can be gated on it, and give each of the 100 heroes its own effect palette.

**Architecture:** A pure frame-stats module plus a query-flagged overlay; a checked-in cost table with a budget test; one palette table read by the skill spec (battle colours) and the pixel ramp (dark tone).

**Tech Stack:** Next.js 14, TypeScript, `node --test` with `src/tests/ts-loader.mjs`, vendored `lib/pixelfx`.

**Spec:** `docs/superpowers/specs/2026-12-10-hero-boss-upgrade-design.md` (sections 5.1, 6, 8)

## Global Constraints

- No change to scoring, SRS, hearts, rage, input lock time.
- Colour change adds no per-frame work (palette is a lookup).
- `warrior.primaryColor` keeps driving lobby, leaderboard and chibi art; only battle effects use the new palette.
- Perf probe does nothing unless the URL has `?perf=1`.
- Ulti peak budget: 21 ms today (current max 20.8), tightened to 16 ms in phase 3.

## Review Focus

1. A warrior id with no palette (unknown/ghost) keeps the old colours.
2. A boss attack (wrong answer) never picks up the hero's dark tone.
3. Without `?perf=1` there is no extra rAF loop; where `longtask` is unsupported (iOS Safari) the probe still reports frames.
4. When the worker fails and effects run on the main thread, paint time is still reported.
5. Reduced motion's still ulti frame uses the hero's palette.

---

### Task 1: Hero palettes

**Files:**
- Create: `ENGLISHTRACKER_NEXTJS/src/components/exercises/vocabulary-blocks/hero-palettes.ts`
- Modify: `combat-engine.ts` (`buildHeroSkillSpec` colours), `pixel-fx-layer.ts` (`heroRamp`, `hit`), `BattleVfxCanvas.tsx` (ramp call sites), `VocabularyScene.tsx` (aura, transform, ulti title, ulti overlay tint)
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/hero-palettes.test.mjs`

**Interfaces:**
- Produces: `HERO_PALETTE: Readonly<Record<string, readonly [dark: string, main: string, hot: string]>>`; `heroRamp(colors: readonly [string, string, string], warriorId?: string): string[] | undefined`; `HeroSkillSpec.colors = [main, secondaryColor, hot]`.

- [ ] Test `every roster hero has its own palette`: keys equal roster ids; each tone is `#rrggbb`.
- [ ] Test `no two palettes look alike`: mean OKLab distance of the three tones ≥ 0.05 for every pair; inside a school, main ≥ 0.09 or mean ≥ 0.11.
- [ ] Test `ramps brighten and stay visible on the night arena`: L(dark) < L(main) ≤ L(hot); L(main) ≥ 0.38; L(hot) ≥ 0.6.
- [ ] Test `battle colours come from the palette`: `buildHeroSkillSpec({form:0, skillId:'slash', streak:1, warriorId:id}).colors` equals `[main, secondaryColor, hot]` for all ids; `heroRamp(colors, id)` is `[dark, mix, main, hot, '#ffffff']`; `heroRamp(colors)` without id is unchanged from today.
- [ ] Run `npm test`; expected: the new tests fail (module missing).
- [ ] Implement; run `npm test`; expected: all pass.
- [ ] Commit `feat(vfx): each hero fights in its own colours`.

### Task 2: Effect cost table and budget test

**Files:**
- Create: `.../vocabulary-blocks/pixel-fx-cost.ts`, `ENGLISHTRACKER_NEXTJS/scripts/measure-fx-cost.mjs`
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/fx-budget.test.mjs`

**Interfaces:**
- Produces: `PFX_COST_MS: Readonly<Record<keyof typeof PFX, number>>`; `ultiPeakMs(identity): number` exported from `pixel-fx-cost.ts` (phase active from `start × 3.55 s` for `min(fit ?? (start < 0.5 ? 1.4 : 1.2), duration)`).

- [ ] Test `every catalog effect has a measured cost`: key sets of `PFX_COST_MS` and `PFX` are equal.
- [ ] Test `no ultimate stacks more than the budget`: `ultiPeakMs(h) <= 21` for all 100.
- [ ] Run; expected FAIL. Generate the table with the script; run; expected PASS.
- [ ] Commit `test(vfx): budget the effect cost an ultimate can stack`.

### Task 3: Perf probe (`?perf=1`)

**Files:**
- Create: `.../vocabulary-blocks/perf-stats.ts`, `.../vocabulary-blocks/PerfProbe.tsx`
- Modify: `pixel-fx-protocol.ts`, `pixel-fx.worker.ts`, `pixel-fx-layer.ts` (`paintMs` getter), `pixel-fx-client.ts`, `VocabularyScene.tsx`
- Test: `ENGLISHTRACKER_NEXTJS/src/tests/perf-stats.test.mjs`

**Interfaces:**
- Produces: `createFrameStats(): { push(dtMs: number): void; longTask(): void; summary(): { frames: number; p50: number; p95: number; over33: number; longTasks: number } }`; `perfSignals: { paintMs: number }`.

- [ ] Test: no frames → all zeros; 95 frames of 16 ms and 5 of 50 ms → `p50 16`, `p95 16`, `over33 5`; keeps only the latest 3600 frames.
- [ ] Run; expected FAIL. Implement; run; expected PASS.
- [ ] Wire the overlay (during an exchange, whole screen, every effect paint; copy button). `FrameSummary` carries `max`, and `perfSignals.onPaint` replaces `paintMs`: a smoothed value read 0 after each fight.
- [ ] Commit `feat(perf): ?perf=1 shows battle frame times`.

### Task 4: Verify

- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build`; compare each with the same command on `origin/main`.
- [ ] Render a contact image of the 100 ramps on real effects and look at it.
- [ ] Push the branch.
