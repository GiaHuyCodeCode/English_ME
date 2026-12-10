---
name: "ME ENGLISH"
description: "Two-portal system: a pixel-art 'Learning Tower' game world for students and a dark 'Studio Ink & Acoustic Cobalt' workbench for the teacher."
colors:
  # Student portal — Learning Tower (src/app/tower-learning.css)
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
  primary: "#5AB9FC"
  primary-ink: "#08101A"
  canvas: "#0B0E14"
  rail: "#0E121A"
  surface: "#131823"
  surface-elevated: "#1A2130"
  surface-muted: "#181F2C"
  popover: "#161C27"
  ink-primary: "#EFF2F7"
  ink-secondary: "#A6B0C2"
  ink-muted: "#7A8599"
  border-hairline: "#232B3B"
  border-strong: "#323D54"
  success: "#34D399"
  warning: "#FBBF24"
  danger: "#F87171"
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
    backgroundColor: "{colors.tower-gold}"
    textColor: "#2c2027"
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

# Design System: ME ENGLISH

Describes the UI as implemented. Where code and this file disagree, check the code, then update this file.

## Overview

ME ENGLISH has **two visual worlds** sharing one set of primitives, one font pairing and one set of semantic token names. `MainLayout` picks the world by route and sets `data-portal`.

| | Student portal | Teacher portal |
|---|---|---|
| Routes | `/`, `/login`, `/student/*` | `/teacher/*` |
| Theme | **Learning Tower**: night background, cream paper, gold CTAs | **Studio Ink & Acoustic Cobalt**: dark layered slate |
| Character | 2D pixel-art game world with a quest-map lobby and word battles | Calm tabular workbench |
| Tokens | `tower-learning.css` (`.tower-learning[data-portal="student"]`) | `globals.css` (`:root`) |
| Navigation | Quest-map stations and "Về sảnh" back buttons (no sidebar) | Sidebar (desktop), top bar + bottom nav (mobile) |

`tower-learning.css` overrides, by specificity, most of the older light-blue `[data-portal="student"]` block that still sits in `globals.css`. The Tower values are the ones students see.

Brand: **ME ENGLISH** is the only visible name. UI language is Vietnamese; English study terms (Dictation, Shadowing, IPA) stay in English.

## Colors

Always style with the semantic tokens (`background`, `surface`, `primary`, `success`, ...) so a component works in both portals. Reach for `--tower-*` or hex values only for scenery.

### Student — Learning Tower
- **Night** (`#101424`, radial highlight `#1c2036`): page background; text on it is `#f6efe4`, secondary `#b9bdd2`.
- **Panel** (`#171c30`) with **Line** (`#333951`): room headers, battle scene, progress tracks.
- **Cream Paper** (`#f8f1e5`, border `#e4d6c3`) with **Ink** (`#30283a`): the work surface (`.tower-paper`). Inside it, `--surface`, `--foreground` and friends resolve to light values.
- **Gold** (`#f1c583`, hover `#ffdaa0`): the main call to action (`.tower-cta`, and primary links or buttons inside paper), kickers, stage progress, focus rings on night surfaces.
- **Cobalt** (`#1b4fa7`): `--primary` on paper (links, focus, selection).
- **State:** emerald `#1d6843`, amber `#89490b`, crimson `#a02237`, all darkened for contrast on cream.

### Teacher — Studio Ink
- Planes: canvas `#0B0E14` → rail `#0E121A` → surface `#131823` → elevated `#1A2130`; muted well `#181F2C`.
- Ink: `#EFF2F7` primary, `#A6B0C2` secondary, `#7A8599` metadata.
- Borders: `#232B3B` hairline, `#323D54` hover/overlay.
- **Acoustic Cobalt** `#5AB9FC` is the only interactive accent, with `#08101A` ink on solid fills.
- **State:** `#34D399` pass, `#FBBF24` attention, `#F87171` error.

### Game accents (battle and lobby only)
- Each of the 8 bosses has its own `color` and `glow` (`boss-stages.ts`); each hero technique and ultimate has its own palette. Violet, rose and lime are allowed here.
- Dictation streak frame: `#93c5fd` (3), `#d8b4fe` (5), `#fdba74` (10), `#fde047` (20).
- Hearts `#f43f5e`; ultimate and rage cues in gold-yellow.

### Rules
- **Semantic integrity:** green, amber and red mean correct, attention and error in study UI.
- **Game color stays in the game:** boss, hero and streak colors never style ordinary buttons, cards, badges or teacher screens.

## Typography

**IBM Plex Sans** (400/500/600/700) and **IBM Plex Mono** (400/500/600), self-hosted from `src/app/fonts/` through `next/font/local`. Mono is not preloaded.

- **Page / lobby heading** (`.tower-heading`): 700, `clamp(1.375rem, 3vw, 2.25rem)`.
- **Card title:** 600, `1rem`.
- **Body:** `14px / 1.5`. The dictation answer input is larger (`1.2rem`, 600) with a `3.25rem` height.
- **Metadata:** `12px` floor.
- **Kicker** (`.tower-kicker`): mono 12px, uppercase, gold, with a small diamond gem.
- **Numbers:** timers, scores, ranks and counters use `tabular-nums`.

## Layout

### Student
- **Lobby (`/`)** (`QuestLobby`): a pixel room built in CSS (wall, rug, wooden floor, props) with six stations: Luyện tập, Bảng nhiệm vụ, Tiến độ & xếp hạng, Thư viện bài học, Học nhanh, Đấu trường. The student avatar walks the map; choosing a station opens a paper panel. Max width `1240px`.
- **Inner pages:** a night background, a `.tower-room-header`, then a `.tower-paper.tower-workbench`. Container max `1200px`.
- **Exercise shell** (`GameStageShell`, used by assignment, dictation and shadowing pages): back button, sound toggle, kicker, title, one-line instruction, progress and a pixel room canvas; a result strip with 1–3 stars (shortcuts `R` retry, `Esc` lobby).
- **Compact battle:** during vocabulary battles the header collapses to one row so the arena gets the space, with extra tightening under `640px`.

### Teacher
- **Desktop (`md`+):** fixed `240px` sidebar on the rail color; content max `1280px`, padding `16px`/`32px`.
- **Mobile:** `56px` top bar, drawer menu, `64px` bottom nav (4 destinations plus "Thêm"), safe-area insets respected.

Both portals use `100dvh` and keep the `#main-content` skip link.

## Elevation, Shapes and Depth

- **Teacher:** flat. Tonal steps and `1px` borders; shadows only on dialogs (`shadow-overlay`) and floating menus (`shadow-dropdown`). Radius `6 / 8 / 12px`.
- **Student:** tactile. Paper floats on the night background (`0 12px 32px #080b163b`), cards inside get a `2px` bottom lip, lobby props use thick borders and hard offset shadows. Radius `7 / 9 / 13px`.
- **Pixel art:** canvases and sprites use `image-rendering: pixelated`.

## Components

Primitives live in `src/components/ui/`: `Button`, `Card`, `Badge`, `Input` / `Textarea` / `Select` / `Field`, `Tabs`, `Dialog`, `StatTile`, `Progress`, `EmptyState`, `Skeleton`, `Avatar`, `BrandMark`. They read semantic tokens, so they re-theme per portal.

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
- **Beats:** dash in, combo, flip back. Heavy blows add hit-stop, screen shake, a small camera zoom and knockdowns.
- **Ultimate:** arena dim, a hero cut-in on the hero's side with the technique name, multi-phase attack, final freeze with white outline, burst, ring and tint.
- **Sound:** game SFX with a mute toggle (`lib/game-sfx.ts`).

### Performance rules
- Keep the VFX canvas at one resolution (1×) for every move; never reallocate it mid-battle.
- No arena zoom or letterbox during ultimates.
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

- `10–11px` text in `DictationBlock`, `PlayerScoreRadar`, `PostSubmitLeaderboardPanel` and `StudentLeaderboardSection`.
- Emoji medals in `GhostRunnerTrack` and a crown in `PlayerScoreRadar`; `PlayerScoreRadar` also uses gradient fills.
- `ThemeToggle` is not rendered anywhere; there is no user-selectable light/dark mode.
- The superseded student block in `globals.css` can be removed after checking nothing depends on it.
- `PRODUCT.md` still says "dark mode first, light mode later" and asks for restrained gamification, which no longer matches the student portal.
