# Hero Schools & Identity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give all 100 chibi heroes an anime-sourced identity (school, original technique names, per-technique pixel effects, multi-phase ulti), slower school tempo, and Enter-to-skip the battle animation.

**Architecture:** One data source (`hero-identity/*.ts`, one file per school) drives `WARRIOR_KITS`, technique/finisher/ulti pixel cues and tempo. Effects are referenced by string id (`PixelFxId = keyof PFX`) so the worker receives names, never modules. The scene gets a `skipKey` prop that fast-forwards the running exchange to its end.

**Tech Stack:** Next.js 14 / React 18 / TypeScript, vendored pixelfx (MIT), node:test via `npm test`.

**Spec:** `docs/superpowers/specs/2026-12-04-hero-schools-identity-design.md`

All paths below are relative to `ENGLISHTRACKER_NEXTJS/src/`; VB = `components/exercises/vocabulary-blocks`.

## Global Constraints

- No change to scoring, answer checking, hearts, SRS, form milestones, bosses.
- Hit-stop durations (`HEAVY_HOLD`, `ULTI_FREEZE_MS`, `HEAVY_FREEZE_MS`) stay in ms as today; tempo only stretches the exchange.
- School tempo in [1.15, 1.45]; ulti exchange ≤ ~4.8 s.
- Never vendor an upstream effect that reads `o.actor`.
- 100 heroes, 100 distinct source characters; technique names unique roster-wide; move sets unique roster-wide.
- Hero display names unchanged; only weapons of saw_berserker→`cleaver`, hero_hunter→`fist`, dungeon_farmer→`dagger` change.

## Review Focus

1. Enter during a promotion (farewell ulti) — the warrior swap and next word still happen exactly once.
2. Enter twice quickly / Enter after the exchange already ended — no double advance.
3. Keyboard open/close mid-exchange (scene effect re-runs) after a skip — exchange stays finished.
4. Reduced motion — ulti phases show one still frame, nothing loops forever.
5. Unknown/legacy warrior id (previews) — falls back to old family effects, no crash.

---

### Task 1: Vendor upstream effects + string-id catalog

**Files:** Modify `lib/pixelfx/fx/**` (copy), `VB/pixel-fx-catalog.ts`; Test `tests/pixel-fx-layer.test.mjs`

**Produces:** `PFX` extended with camelCase ids of every vendored effect; `export type PixelFxId = keyof typeof PFX`.

- [ ] Copy needed non-actor effects (plus each category `_lib.js`) from upstream checkout; keep LICENSE/NOTICE.
- [ ] Test `every catalog effect is a real, body-free pixelfx module`: for each `PFX` entry `meta.duration > 0`, and module source has no `o.actor`.
- [ ] Commit.

### Task 2: Schools, identity data, kits from identity

**Files:** Create `VB/hero-schools.ts`, `VB/hero-identity/types.ts`, `VB/hero-identity/<school>.ts` ×16, `VB/hero-identity/index.ts`; Modify `VB/combat-engine.ts` (kits, `EXCLUSIVE_MOVES`→`SCHOOL_MOVES`), `lib/warrior-weapons.ts`; Test `tests/hero-identity.test.mjs`, update `tests/combat-engine.test.mjs`.

**Produces:**
- `type SchoolId`; `SCHOOLS: Record<SchoolId, { name: string; tempo: number; hitFx: PixelFxId; slash: PixelFxId | null; entryFx: PixelFxId | null }>`
- `interface FxCue { fx: PixelFxId; at?: 'boss'|'hero'|'floor'|'sky'; dx?: number; dy?: number; delay?: number; fit?: number; palette?: 'hero'|'spark'|'own'; flip?: boolean; opts?: Record<string, unknown> }`
- `interface UltiPhase extends FxCue { start: number; shake?: number }`
- `interface HeroIdentity { school: SchoolId; source: { work: string; character: string }; techniques: readonly { move: HeroMove; name: string; cues: readonly FxCue[] }[]; finisher: { name: string; cues: readonly FxCue[] }; ulti: { name: string; phases: readonly UltiPhase[] } }`
- `HERO_IDENTITY: Record<WarriorArchetypeId, HeroIdentity>`, `heroTempo(id?): number`, `schoolOf(id?)`.

- [ ] Tests: 100 ids = roster; 100 distinct `source.character`; each school non-empty and tempo in [1.15,1.45]; each ulti has 3–5 phases with strictly increasing `start` in (0,1); every cue fx exists in `PFX`; `WARRIOR_KITS[id].techniques` names/moves equal identity's. Update exclusive-owner test → every `SCHOOL_MOVES` move is used only by heroes of its school.
- [ ] Implement; existing kit-rule tests (launch, landing, uses every move, unique sets/names) must pass.
- [ ] Commit.

### Task 3: Pixel layer plays identity cues

**Files:** Modify `VB/pixel-fx-layer.ts`, `VB/pixel-fx-protocol.ts`, `VB/pixel-fx.worker.ts`, `VB/pixel-fx-client.ts`, `VB/hero-battle-fx.ts`; Test `tests/pixel-fx-layer.test.mjs`

**Produces:** `layer.technique(warriorId: WarriorArchetypeId | undefined, move: HeroMove, fallback: TechniqueFx | undefined, at, nowMs, finisher, span)`; `layer.ultimate(id, progress, at, nowMs, still)` plays `HERO_IDENTITY[id].ulti.phases` once each; `layer.hit(h)` uses `h.warriorId`'s school `hitFx`/`slash`. Protocol messages carry the same fields.
- [ ] Tests: technique for a known hero spawns its cues' modules (layer `count` grows by cue count); ultimate spawns each phase once across a 0→1 sweep and again after a reset to a new seed; still mode spawns a single held frame; unknown id falls back without throwing.
- [ ] Commit.

### Task 4: Canvas wiring + tempo + parameterized school-move colors

**Files:** Modify `VB/BattleVfxCanvas.tsx`, `VB/combat-engine.ts` (`meleeDurationMs`/`heroExchangeDurationMs`/`heroSequenceDurationMs` take `warriorId?`), `VB/VocabularyScene.tsx`, `VB/DictationBlock.tsx`, `VB/TestBlock.tsx`.
- [ ] Test: `heroExchangeDurationMs` for a ×1.25 hero = round(base × 1.25); unknown id = base.
- [ ] Canvas: technique call passes warriorId+move; finisher uses identity finisher cues; ultimates play for every ulti spec; school moves use palette colors instead of hard-coded hex.
- [ ] Commit.

### Task 5: Enter skips the exchange

**Files:** Modify `VB/VocabularyScene.tsx` (prop `skipKey?: number`), `VB/DictationBlock.tsx`, `VB/TestBlock.tsx`, keyboard hint text.
- [ ] Scene: when `skipKey` changes during a running exchange, set start so progress = 1 on the next tick (normal end path runs once).
- [ ] Dictation/Test: Enter while an exchange plays bumps `skipKey` and sets `exchangeEndsAt = now`; advance happens via `onHeroExchangeEnd` (single path, guarded).
- [ ] Commit.

### Task 6: Verify

- [ ] `npm test`, `npx tsc --noEmit`, `npm run lint`, `npm run build` pass.
- [ ] Render contact sheets of a few ulti payloads in hero palettes; run the app and watch one hero per school; Enter skip works.
