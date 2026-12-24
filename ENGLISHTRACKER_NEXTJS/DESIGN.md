---
name: "Mê English"
description: "Theme 'Vũ trụ nhà Mê' in a Pink Guava palette (green-black space, blush pink accents), mascot Chú heo Chibi. Two portals: student pages and a dark teacher workbench. The battle/exercise frame keeps its own palette."
colors:
  # Pink Guava brand palette (outer UI only)
  guava-charleston: "#1E3309"
  guava-citron: "#849A28"
  guava-cerise: "#E23260"
  guava-deep-blush: "#F2678E"
  guava-light-pink: "#FCA9AA"
  space-night: "#0B1406"
  # Student portal — battle/exercise frame keeps the Learning Tower palette (src/app/tower-learning.css)
  tower-night: "#101424"
  tower-panel: "#171c30"
  tower-line: "#333951"
  tower-text: "#f6efe4"
  tower-muted: "#b9bdd2"
  tower-gold: "#f1c583"
  tower-cream: "#f8f1e5"
  tower-ink: "#30283a"
  tower-cobalt: "#1b4fa7"
  tower-emerald: "#1d6843"
  tower-amber: "#89490b"
  tower-crimson: "#a02237"
  # Teacher portal — Studio Ink (src/app/globals.css)
  primary: "#F2678E"
  primary-ink: "#1E3309"
  canvas: "#0B1405"
  rail: "#0E1707"
  surface: "#15220B"
  surface-elevated: "#1C2D10"
  surface-muted: "#18240F"
  popover: "#17260D"
  ink-primary: "#F8F2F4"
  ink-secondary: "#B6C2AD"
  ink-muted: "#97A38F"
  border-hairline: "#283D1A"
  border-strong: "#415D2D"
  success: "#34D399"
  warning: "#FBBF24"
  danger: "#F55E47"
typography:
  display:
    fontFamily: "'IBM Plex Sans', system-ui, -apple-system, sans-serif"
    fontSize: "clamp(1.375rem, 3vw, 2.25rem)"
    fontWeight: 700
    lineHeight: 1.14
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'IBM Plex Sans', system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "'IBM Plex Sans', system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'IBM Plex Sans', system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.35
  kicker:
    fontFamily: "'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.75rem"
    fontWeight: 600
    letterSpacing: "0.08em"
  mono:
    fontFamily: "'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  teacher-sm: "6px"
  teacher-md: "8px"
  teacher-lg: "12px"
  student-sm: "7px"
  student-md: "9px"
  student-lg: "13px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  tower-paper:
    backgroundColor: "{colors.tower-cream}"
    textColor: "{colors.tower-ink}"
    rounded: "{rounded.student-lg}"
    padding: "clamp(0.875rem, 2.25vw, 1.5rem)"
  tower-cta:
    backgroundColor: "{colors.guava-deep-blush}"
    textColor: "{colors.guava-charleston}"
    height: "44px"
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.teacher-md}"
    padding: "0 16px"
    height: "36px"
  card-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.teacher-lg}"
    padding: "16px"
  input-field:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.ink-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.teacher-md}"
    padding: "0 14px"
    height: "40px"
---

# Design System: Mê English

Describes the UI as implemented. Where code and this file disagree, check the code, then update this file.

## Overview

**Theme: "Vũ trụ nhà Mê"**, mascot **Chú heo Chibi** (`public/brand/me-pig-c-face.svg`, the "mặt C" drawing). The palette is **Pink Guava**: green-black space, blush pink for actions and stars. Scope rule: the theme applies to the *outer* UI. The battle and exercise frame (hero and boss names, `vocabulary-blocks/*`, Đấu trường) keeps its own palette and is not restyled.

Two portals share one set of primitives, one font pairing and one set of semantic token names. `MainLayout` picks the portal by route and sets `data-portal`; for student pages it also sets `data-zone`.

| | Student portal | Teacher portal |
|---|---|---|
| Routes | `/`, `/login`, `/student/*` | `/teacher/*` |
| Zones | `data-zone="outer"`: `/`, `/login`, `/student` (Pink Guava; the lobby paints its own navy ground). `data-zone="game"`: every other student page, navy and gold | one zone, Pink Guava |
| Character | Galaxy lobby with six planets, cream paper panels, word battles | Calm tabular workbench on green-black |
| Tokens | `tower-learning.css` | `globals.css` (`:root`, `[data-portal="teacher"]`) |
| Navigation | Lobby planets and "Về sảnh" back buttons (no sidebar) | Sidebar (desktop), top bar + bottom nav (mobile) |

Brand: **Mê English** is the only visible name (not all-caps). UI language is Vietnamese; English study terms (Dictation, Shadowing, IPA) stay in English.

## Colors

Always style with the semantic tokens (`background`, `surface`, `primary`, `success`, ...). Reach for `--tower-*` or hex values only for scenery and the battle frame.

### Pink Guava palette
| Role | Color | Notes |
|---|---|---|
| Deep space | Charleston `#1E3309` darkened to `#0B1406` | Page ground, with a Charleston glow at the top and a `#5A1B35` nebula at the bottom right |
| Primary action | Deep Blush `#F2678E` with Charleston text | 4.64:1. Never white text on Deep Blush (2.96:1) |
| Big accents | Cerise `#E23260` | Large badges and planets only; not for small text |
| Stars, soft text | Light Pink `#FCA9AA` | On dark only. Never as text on light surfaces (1.84:1 on white) |
| Minor accent | Citron `#849A28` | Icons and large text only (4.33:1 on Charleston) |
| Link/text on cream (derived) | Cerise darkened to `hsl(343 75% 46%)` | Not in the original palette; added so text on cream paper reaches 4.5:1 |

### Student, outer zone
- Ground: `radial-gradient(#1e3309, #0b1406)`; cream paper (`#f8f1e5`, ink `#30283a`) remains the work surface (`.tower-paper`).
- `--primary`, `--accent`, `--ring` = the derived Cerise; buttons marked `.tower-cta` or `bg-primary` inside paper are Deep Blush with Charleston text.
- Login and wait screens use the `.cosmos-sky` background (stars in Light Pink, cream and Citron).

### Student, game zone (unchanged)
Learning Tower palette: night `#101424`, panel `#171c30`, line `#333951`, gold `#f1c583` for CTAs and kickers, cobalt `#1b4fa7` as `--primary` on paper, and the emerald/amber/crimson states.

### Teacher
- Planes (green-black): canvas `#0A1405` → rail → surface `#121F0B` → elevated `#1A2C10`; muted well `#162210`.
- Ink: `#F9F2F4` primary, `#B6C0AD`-family secondary, muted metadata about `#97A38F`.
- Borders: hairline `95 40% 17%`, strong `95 35% 27%`.
- Interactive accent: Deep Blush `#F2678E`, Charleston ink on solid fills.
- **State:** `#34D399` pass, `#FBBF24` attention, **`#F2573E`-family red-orange (`hsl(8 90% 62%)`) error**, moved away from the old `#F87171` so errors are not confused with pink actions.

### Game accents (battle only)
- Each of the 8 bosses has its own `color` and `glow` (`boss-stages.ts`); each hero technique and ultimate has its own palette. Violet, rose and lime are allowed here.
- Dictation streak frame: `#93c5fd` (3), `#d8b4fe` (5), `#fdba74` (10), `#fde047` (20).
- Hearts `#f43f5e`; ultimate and rage cues in gold-yellow.

### Rules
- **Semantic integrity:** green means correct, amber attention, red-orange error in study UI. Pink is an action color, never a state.
- **Game color stays in the game:** boss, hero and streak colors never style ordinary buttons, cards, badges or teacher screens.
- **Contrast:** pink is a *fill* with dark text, or text on dark. Never pink text on a light surface.
- **No gradient text, no glow halos,** no violet in the brand layer.

## Typography

**IBM Plex Sans** (400/500/600/700) and **IBM Plex Mono** (400/500/600), self-hosted from `src/app/fonts/` through `next/font/local`. Mono is not preloaded.

The word-typing panel (`TypingDeck`) uses **Inter** (400-700, one variable file with Vietnamese and phonetic symbols, `--font-reading`). Its sentence and information panel take the largest size their box allows (`useFitText`, `--k`): sentence 22-30px on wide screens and 16-24px on phones, panel text up to 21px. The input stays where it is.

- **Page / lobby heading** (`.tower-heading`): 700, `clamp(1.375rem, 3vw, 2.25rem)`.
- **Card title:** 600, `1rem`.
- **Body:** `14px / 1.5`. The dictation answer input is larger (`1.2rem`, 600) with a `3.25rem` height.
- **Metadata:** `12px` floor.
- **Kicker** (`.tower-kicker`): still used inside the battle frame. Do not add a kicker above headings on outer pages (removed from login).
- **Numbers:** timers, scores, ranks and counters use `tabular-nums`.

## Layout

### Student
- **Lobby (`/`)** (`QuestLobby`): the Sảnh Triệu Hồi, a night guild hall in the game palette (navy `#0d1020`/`#151a2e`, gold `#f1c583`, cream text), the same family as Túi Mê and the chest opening. Six stations are drawn objects (`LobbyProps.tsx`, same dark-outlined style as `ChestArt`): training dummy (Luyện tập), quest board (Bảng nhiệm vụ, with a count of unfinished quests), podium with the weekly king (Tiến độ & xếp hạng), bookshelf (Thư viện bài học), flash crystal (Học nhanh), arena gate (Đấu trường). The student's pig avatar still walks to the chosen station, then a paper panel opens. A top bar shows coins, play style, a gold Túi Mê button (free bags badge) and "Đổi học viên". The lobby paints its own ground, so the `outer` Pink Guava ground does not show; pink stays on the mascot only. Labels stay plain Vietnamese. Max width `1240px`; on phones the room is `640px` tall with a 2-column layout, and the header is two rows: title with help and sign-out icons, then coins, play style, Túi Mê and PvP.
- **Login:** `.cosmos-sky` ground, the mascot, "Mê English", one line of copy, then a paper card of student characters. No kicker.
- **Student avatars (heo Mê)**: every student is a pig with one skin colour (10, `MASCOT_SKINS`) and one accessory (12, `MASCOT_ACCESSORIES`), never repeated in a class (120 combinations; `lib/mascot-identity.ts`). Stored on the existing record: `color` = skin hex, `avatar` = `pig:<accessory>` (VARCHAR(16), the backend may upper-case it, parse case-insensitively). Students without it get a stable fallback by list order. Drawn by `lib/pig-sprites.ts` (20x28 pixel, 4 directions, same anchor as the chibi); `MascotBadge` is the head-only crop for small round avatars. Battle heroes stay chibi humans. The teacher portal still shows initials.
- **Wait screen** (`ServerWakeLoader`, used by `AuthGuard` and the lobby while the server wakes): full-screen sky, the pig typing behind a laptop (SVG + CSS), a moving progress bar, seconds waited, and after 8 s an explanation that start-up takes 30 to 90 s. Reduced motion stops the animation.
- **Inner pages:** a night background, a `.tower-room-header`, then a `.tower-paper.tower-workbench`. Container max `1200px`.
- **Exercise shell** (`GameStageShell`, used by assignment, dictation and shadowing pages): one bar without a panel on every screen size: back, the student's own hero (`PlayerHero`), title with a one-line instruction (hidden on phones), percent, help, sound. The hero stands on a 4px line that fills in gold with progress. No room picture. When a run is finished the header becomes the score board: title, one score, 1–3 stars and two actions (`R` retry, `Esc` lobby). The gold action is "Về sảnh" after a pass and "Thử lại" after a fail; on phones both sit in a fixed bottom bar.
- **Reviewing a lesson** (`components/review`): the header holds the only score; below it the student's own work on the left and the class ranking on the right (ranking last on phones). Question types with a question map show the ranking under the content.
- **Lists** (missions, lesson folders, words): hairline rows of at least 52px, never a grid of equal cards. Missions are grouped by deadline (`lib/mission-groups.ts`) under one "next lesson" block. A word is a `WordRow`: word, meaning, five stage pips, tap to open the example and review dates. Stage names come only from `lib/memory-stages.ts` (Chưa học, Chặng 1–4, Đã thuộc).
- **PvP lobby**: `VersusStage` (the student's hero against an unknown one), two main buttons, room code, then waiting rooms. Request failures go through `messageFor`; never show a status code.
- **Class ranking** (`components/ranking`): opened from the lobby podium, in the night palette. Order: period switch, podium, the student's own place with the points to the next one and a button to earn them, the class from 4th place, four titles, comparison with one classmate. Data is the class board (submitted work); students with no work are not listed. `RankPodium` (2-1-3 steps of fixed height, mascots, pixel crown) and `RankPlate` (gold, silver, bronze square with the number) are the only way to draw a rank anywhere; no emoji medals.
- **Battle result** (`BattleResult`): words to study again first (with audio), then rank, titles, chest and boss cards, then coins and the class ranking. Open sections split by hairlines, no cards inside cards.
- **Compact battle:** during vocabulary battles the header collapses to one row so the arena gets the space, with extra tightening under `640px`.

### Teacher
- **Desktop (`md`+):** fixed `240px` sidebar on the rail color; content max `1280px`, padding `16px`/`32px`.
- **Mobile:** `56px` top bar, drawer menu, `64px` bottom nav (4 destinations plus "Thêm"), safe-area insets respected.

Both portals use `100dvh` and keep the `#main-content` skip link.

## Elevation, Shapes and Depth

- **Teacher:** flat. Tonal steps and `1px` borders; shadows only on dialogs (`shadow-overlay`) and floating menus (`shadow-dropdown`). Radius `6 / 8 / 12px`.
- **Student:** tactile. Paper floats on the night background (`0 12px 32px #080b163b`), cards inside get a `2px` bottom lip. Lobby planets use an inset shade, no outer halo. Radius `7 / 9 / 13px`.
- **Pixel art:** canvases and sprites use `image-rendering: pixelated`.

## Components

Primitives live in `src/components/ui/`: `Button`, `Card`, `Badge`, `Input` / `Textarea` / `Select` / `Field`, `Tabs`, `Dialog`, `StatTile`, `Progress`, `EmptyState`, `Skeleton`, `Avatar`, `BrandMark` (the pig face). `ServerWakeLoader` lives in `components/brand/`. They read semantic tokens, so they re-theme per portal.

- **Button:** variants `primary`, `secondary`, `outline`, `ghost`, `destructive`, `success`, `link`; sizes `sm`, `md`, `lg`, `icon`, `icon-sm`. `md` is `44px` on mobile and `36px` on desktop; `loading` shows a spinner.
- **Card:** variants `surface`, `elevated`, `interactive`, `muted`; padding `none` to `lg`; radius `lg`.
- **Badge:** `neutral`, `accent`, `success`, `warning`, `danger`.
- **Tabs:** `underline` for top-level views, `segmented` for mode or filter switches.
- **Icons:** Lucide.
- **Focus:** `2px` ring in `--ring` with offset; gold on Tower night surfaces.

`DictionaryPopup` is mounted outside both portals, so it uses the dark root tokens on student pages too.

## Game and Battle Layer

Vocabulary practice is a turn-based pixel battle: hero on the left, boss on the right, HUD with boss HP, hearts, boss rage and ultimate charge.

- **Content:** 100 heroes grouped into 16 fighting schools (`hero-schools.ts`, `hero-identity/`), 8 bosses (`boss-stages.ts`). A school sets tempo, hit effect, slash and entry.
- **Art:** chibi heroes posed on a 64×48 canvas (`lib/hero-chibi.ts`); effects from the vendored MIT `lib/pixelfx` library, painted in a Web Worker with nearest-neighbour upscaling.
- **Beats:** dash in, combo, flip back. Heavy blows add hit-stop and knockdowns; in Cinematic mode also screen shake and camera zoom.
- **Ultimate:** arena dim, a hero cut-in on the hero's side with the technique name, multi-phase attack, final freeze with white outline, burst, ring and tint.
- **Sound:** game SFX with a mute toggle (`lib/game-sfx.ts`).

### Performance rules
- Keep the VFX canvas at one resolution (1×) for every move; never reallocate it mid-battle.
- Camera zoom, pan and shake in Cinematic mode only; Normal keeps a fixed view. The camera moves one layer (`.world`), never the arena or the HUD. No letterbox during ultimates.
- Overlay effects animate only `opacity` and `transform`.
- Pre-warm pixel effects in the worker, and spread end-of-exchange state work over several frames.

## Motion and Accessibility

- Outside the game, motion is brief and functional (color transitions about `150ms`, `animate-shake` on a wrong answer, mic waveform while recording).
- Under `prefers-reduced-motion`, the battle drops screen shake, zoom, hit-stop and ultimate overlays. **The melee exchange itself still plays**, deliberately, because it is core gameplay.
- Touch targets are at least `44px` on mobile.
- Never suppress `:focus-visible` without a replacement.

## Do's and Don'ts

### Do
- Use the shared primitives and semantic tokens.
- On student pages, put reading and input on `.tower-paper`; keep long text off the night background.
- Test student screens at `390px`, including with the on-screen keyboard open.

### Don't
- Don't add `backdrop-blur`, glassmorphism or gradient-clipped text.
- Don't carry game effects (glows, looping pulses, boss colors) into study forms or teacher screens.
- Don't render text below `12px`.
- Don't add emoji as icons; use Lucide.

## Known Gaps

Places where the code does not yet follow the rules above, or leftovers:

- `11px` text in the battle toolbar (`DictationBlock`).
- Screens still to be reworked are listed in `../doc/RA_SOAT_GIAO_DIEN_2026-12-23.md`.
- There is no user-selectable light/dark mode.
- The superseded student block in `globals.css` can be removed after checking nothing depends on it.
- `.impeccable/design.json` (sidecar) still describes the old Tower and Cobalt palette; regenerate it with `impeccable document`.
- `manifest.ts` and the PWA icons live in PR #52 and still carry the old name.
- Some brown hex values remain inside cream cards (for example `#815332`, `#754925`).
- `PRODUCT.md` asks for restrained gamification; this holds for the outer UI only, the battle frame is intentionally rich.
