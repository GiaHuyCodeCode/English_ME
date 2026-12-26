# Offline Dance and Race Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** With no network, a student can practise a vocabulary lesson as a dance (Audition) or a car race.

**Architecture:** A local referee in the browser emits the same `ServerMessage`s the PvP server sends; `pvpReducer` turns them into the view that `AuditionStage` and `RaceTrack` already draw. No backend change.

**Tech Stack:** Next.js 14, React 18, TypeScript, `node --test`.

**Spec:** `docs/superpowers/specs/2026-12-26-offline-dance-race-design.md`

## Global Constraints
- Offered only for vocabulary lessons and only while `navigator.onLine === false`.
- No `/api/*` call, no saved result, no coins, no new dependency, no change to online PvP.
- UI copy is Vietnamese. Buttons: `Nhảy`, `Đua xe`; replay: `Luyện lại {n} từ sai`.

## Review Focus
- A lesson with 1-4 words: the race repeats words to reach 5 corners; the dance runs one round per word.
- A card with no meaning, example or synonym: the hint is the pronunciation (audio via `tts:`), never an empty prompt.
- The word appears inside its own example: it is blanked before being shown.
- Leaving the game mid-run: every timer is cleared, nothing fires afterwards.
- No hero owned / no gacha data on the device: a default 3D hero is drawn, not an empty stage.

---

### Task 1: Local referee (pure)
**Files:** Create `ENGLISHTRACKER_NEXTJS/src/lib/pvp/solo.ts`, test `ENGLISHTRACKER_NEXTJS/src/tests/pvp-solo.test.mjs`

**Interfaces — Produces:**
- `type SoloMode = 'AUDITION' | 'RACING'`, `SOLO_ID = 'solo'`
- `answerMatches(input: string, word: string): boolean` (rules of `AnswerNormalizer.java`)
- `soloHint(card: VocabCard, questionId: string): PvpHint` (meaning, else blanked example, else synonyms, else `AUDIO` with `tts:<word>`)
- `createSoloGame(opts: { mode: SoloMode; cards: VocabCard[]; heroId: string; name: string; songId: string; bpm: number; durationSec: number; emit: (m: ServerMessage) => void; now: () => number; schedule: (fn: () => void, ms: number) => () => void; rng: () => number }): { start(): void; answer(text: string): void; stop(): void; missed(): VocabCard[] }`

Numbers (from `AuditionEngine`/`RacingEngine`/`RacingRunner`): countdown 3000; window 9000; PERFECT ≤ 40%; 100/60 points + 10 × min(combo-1, 5); wrong locks 1000 ms; cruise 4500, drift 2400, crash 900; track 1000; base gain 24, speed 2/s, combo step 4 cap 5, miss -20, floor -100, scaled by 8/corners; corners clamp 5..60. Three bots: each corner right with p = 0.75 / 0.65 / 0.55, answering at a random time in 25-90% of the window.

- [ ] **Step 1: Write failing tests** with a fake clock, feeding every emitted message into `pvpReducer`:
  - `answerMatches('  Apple. ', 'apple')` true; `''` and `'appl'` false.
  - `soloHint` blanks the word in the example; card with only a word yields `audioUrl === 'tts:apple'`.
  - dance, 2 cards, answered at 1 s: score 100 then 210, `phase === 'ended'`, `ranking[0].perfects === 2`, `missed()` empty.
  - dance, unanswered: `MISS`, score 0, `missed()` has the card.
  - race, 2 cards: `corners === 5`; ranking lists 4 players; a right word raises the player's position above checkpoint; all racers finish, `phase === 'ended'`.
  - wrong answer then immediate right answer is ignored (locked), accepted after 1000 ms.
  - after `stop()`, advancing the clock emits nothing.
- [ ] **Step 2: Run** `npm test -- --test-name-pattern solo`; expect FAIL (module missing).
- [ ] **Step 3: Implement `solo.ts`.** Message order per mode follows `AuditionRunner.java` / `RacingRunner.java`.
- [ ] **Step 4: Run**; expect PASS.
- [ ] **Step 5: Commit** `feat(offline): local referee for solo dance and race`.

### Task 2: Game screen, lesson entry, offline assets
**Files:** Create `ENGLISHTRACKER_NEXTJS/src/components/pvp/OfflineGame.tsx`, `ENGLISHTRACKER_NEXTJS/src/lib/pvp/solo-assets.ts`; modify `src/app/student/lessons/[id]/page.tsx` (study modes block), `src/components/map/QuestLobby.tsx` (warm effect ~L92).

**Interfaces — Consumes:** Task 1. **Produces:** `OfflineGame({ mode, cards, onExit })`; `SOLO_SONG: { id, bpm, durationSec }` (smallest track, `ateez-bad-color-coded-lyrics-han-rom-eng`, values from `public/music/manifest.json`); `warmSoloAssets(): void`.

- [ ] **Step 1: `OfflineGame`**: `useReducer(pvpReducer)`, one referee per run; renders `AuditionStage` or `RaceTrack`, `useAuditionMusic` + mute, exit button in `header`; hero = last PvP pick (`et-pvp-hero`), else play-style fixed hero, else first owned, else a default id passing `is3DHeroId`. On end: `AuditionResult` (race: `showScore={false}`) with missed words and `Luyện lại {n} từ sai`.
- [ ] **Step 2: Lesson page**: when `!online`, show `Nhảy` and `Đua xe` above the study modes; while a game is chosen render only `OfflineGame` (stays up if the network returns).
- [ ] **Step 3: Warm assets**: while online, `warmSoloAssets()` fetches the song once so the service worker stores it; call it next to `warmOfflinePractice`.
- [ ] **Step 4: Verify** `npx tsc --noEmit`, `npm test`, `npm run lint`, `npm run build` all pass.
- [ ] **Step 5: Browser check** with Playwright on the production build: seed a lesson, go offline, play both games to the result screen on desktop and phone sizes, screenshot.
- [ ] **Step 6: Commit** `feat(offline): practise vocabulary as dance or race`.
