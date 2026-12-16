# Hero evolution forms (pilot) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans (native, inline).

**Goal:** Luffy, Sung Jinwoo and Naruto each look and fight differently at ★2/★3/★4 (hair, outfit, weapon, aura, parts, skill colours).
**Architecture:** A data table `FORM_LOOKS` of partial look overrides per hero per star, merged into the procedural sprite's `WarriorLook` in `hero-chibi.ts`; a small set of new drawn parts; a per-star skill palette consumed where skill colours are built.
**Tech Stack:** TypeScript, Canvas 2D (64x48 sprite), node:test via `src/tests/ts-loader.mjs`.
**Spec:** docs/superpowers/specs/2026-12-15-hero-evolution-forms-design.md

## Global Constraints
- No canvas filters/blur on the hero sprite (Safari cost); parts are drawn with `px/box/line` only.
- Heroes without an entry render exactly as before (form 1 always equals the base look).
- Star n is form n; ★2/★3/★4 only.

## Review Focus
- Form 0/1 or a hero with no entry: sprite unchanged.
- Random mode shows heroes at their permanent star: overrides apply there too.
- Cache key `heroId:form` in `HeroSprite` already separates forms.

### Task 1: Form look data and merge
**Files:** Create `src/lib/form-looks.ts`, `src/tests/form-looks.test.mjs`; Modify `src/lib/hero-chibi.ts`.
**Interfaces:** Produces `FormLook = Partial<WarriorLook> & { weapon?: WeaponKind; parts?: FormPart[]; scale?: number; noCrown?: boolean }`, `FORM_LOOKS: Record<string, Partial<Record<2|3|4, FormLook>>>`, `formLookFor(id, form): FormLook | undefined`. `WarriorLook` becomes exported.
- [ ] Test: for each pilot hero, `formLookFor(id,1)` is undefined; stars 2-4 each exist and the hair, coat or aura differs between consecutive stars.
- [ ] Implement table per spec; merge in `drawWarriorChibi`/`getHeroRigPoints` (look and weapon).
- [ ] Commit.

### Task 2: New parts
**Files:** Modify `src/lib/hero-chibi.ts`.
**Interfaces:** `FormPart = 'hairFlame' | 'steam' | 'orbs' | 'shadowArmy' | 'halo'`; scale applied about the feet when drawing the composite.
- [ ] Implement `drawFormParts(c, parts, L, rx, ry, frame)` (back parts before the body, front parts after) and `scale`; `noCrown` suppresses the generic ★4 crown.
- [ ] Test: drawing each pilot hero at each star with a stub canvas does not throw; screenshots verify the look.
- [ ] Commit.

### Task 3: Skill palette per star
**Files:** Modify `src/components/exercises/vocabulary-blocks/hero-palettes.ts`, `combat-engine.ts`, `VocabularyScene.tsx`; Test `src/tests/form-looks.test.mjs`.
**Interfaces:** `heroPaletteFor(id, form): HeroPalette`.
- [ ] Test: ★1 equals `HERO_PALETTE[id]`; ★4 differs for each pilot hero.
- [ ] Use it in `buildHeroSkillSpec` colours and the scene's title/aura colours.
- [ ] Commit.

### Task 4: Verify and capture
- [ ] `tsc --noEmit`, the node tests, screenshots of ★1-★4 sprites and a ★4 ulti per hero into `shots/evolution/`.
