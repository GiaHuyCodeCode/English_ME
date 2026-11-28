---
name: "ME ENGLISH"
description: "Studio Ink & Acoustic Cobalt dark-first academic English training and class tracking workspace."
colors:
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
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "'IBM Plex Sans', system-ui, -apple-system, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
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
  mono:
    fontFamily: "'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  button-secondary:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.ink-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 16px"
    height: "36px"
  card-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "16px"
  input-field:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.ink-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "0 14px"
    height: "40px"
  badge-accent:
    backgroundColor: "#5AB9FC1F"
    textColor: "{colors.primary}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
---

# Design System: ME ENGLISH

## Overview

**Creative North Star: "Studio Ink & Acoustic Cobalt"**

ME ENGLISH is designed as a focused language-training and classroom operations workbench rather than an entertainment feed. The dark-first surface hierarchy pairs deep studio-ink grounds with hairline structural borders so lesson text, dictation prompts, phonetic transcription, and student score tables remain crisp during evening study sessions. Decorative ambient gradients, frosted glass panels, gradient headlines, violet washes, and ornamental emoji markers are intentionally excluded from the system.

Every surface answers to the task on screen: students move directly into vocabulary recall, dictation, shadowing, reading comprehension, and 5-stage Spaced Repetition review without promotional banners or distracting motion; teachers inspect cohort scores, daily logs, and exercise editors through a calm tabular structure shared across desktop and mobile.

**Key Characteristics:**
- Dark-first layered ink architecture (`#0B0E14` canvas, `#0E121A` navigation rail, `#131823` primary surface, `#1A2130` elevated interactive tier).
- Single primary interactive accent in Acoustic Cobalt (`#5AB9FC`) paired with dark ink labels (`#08101A`) for accessible contrast.
- Functional `IBM Plex Sans` + `IBM Plex Mono` pairing supporting full Vietnamese diacritics, IPA transcriptions, timers, and `tabular-nums` alignment.
- Shared primitive library (`Button`, `Card`, `Badge`, `Input`, `Select`, `Textarea`, `Tabs`, `Dialog`, `StatTile`, `EmptyState`, `Skeleton`, `Progress`).

## Colors

A disciplined high-contrast dark palette built around four neutral ink planes, a single cobalt interactive voice, and three state-only semantic tones.

### Primary
- **Acoustic Cobalt** (`#5AB9FC`): Primary CTA fills, active navigation highlights, active focus rings (`:focus-visible`), active reading progress fills, and interactive pronunciation/link emphasis. Paired exclusively with Deep Ink (`#08101A`) text when used as a solid button fill.

### Neutral
- **Deep Studio Ink** (`#0B0E14`): Root application canvas behind main workspaces.
- **Navigation Rail Ink** (`#0E121A`): Desktop left sidebar, mobile top header, mobile bottom navigation bar, and inset preview tracks.
- **Primary Surface Slate** (`#131823`): Standard card background, modal dialog body, and exercise container ground.
- **Elevated Surface Slate** (`#1A2130`): Form inputs, secondary buttons, segmented active tabs, tooltips, and interactive hover fills.
- **Muted Well** (`#181F2C`): Callout boxes, study guidance cards, and inactive progress tracks.
- **Primary Ink** (`#EFF2F7`): High-emphasis body copy, headings, question prompts, and tabular numerals.
- **Secondary Ink** (`#A6B0C2`): Supporting descriptions, passage context, table cell metadata, and inactive navigation items.
- **Muted Metadata Ink** (`#7A8599`): Timestamps, axis labels, placeholder text, and secondary captions.
- **Hairline Structural Border** (`#232B3B`): Standard `1px` borders separating cards, table rows, rails, and form sections.
- **Strong Interactive Border** (`#323D54`): Hover states on interactive cards, popovers, dropdowns, and elevated panels.

### Semantic State Tokens (State-Only)
- **Pass Emerald** (`#34D399`): Correct answers, mastered SR words (`>=80%` / `>=90` score tier), completion confirmations.
- **Review Amber** (`#FBBF24`): Partial progress (`50–79%`), overdue or due SR warnings, study tips/hints, and #1 rank badges.
- **Error Coral** (`#F87171`): Incorrect dictation/quiz attempts, validation alerts, destructive confirmations.

### Named Rules
**The One Accent Rule.** Acoustic Cobalt (`#5AB9FC`) is the sole interactive brand accent. Do not introduce violet, indigo, purple, or fuchsia hues for buttons, cards, badges, or gradients.
**The Semantic Integrity Rule.** Green (`#34D399`), amber (`#FBBF24`), and coral (`#F87171`) signal correctness, attention, and error states respectively—never purely decorative color coding across tabs or category tiles.

## Typography

**Display & Body Font:** `'IBM Plex Sans'` (Google Fonts, `latin` + `vietnamese`, weights `400`, `500`, `600`, `700`) with `system-ui, -apple-system, sans-serif` fallback.
**Monospace Font:** `'IBM Plex Mono'` (`400`, `500`, `600`) with `ui-monospace, SFMono-Regular, monospace` fallback.

**Character:** Technical editorial clarity built for dense bilingual English–Vietnamese study screens where diacritic legibility (`ă`, `â`, `đ`, `ê`, `ô`, `ơ`, `ư`), IPA symbols, timings, and numerical columns sit side by side.

### Hierarchy
- **Display / Page Title** (`600`–`700`, `1.25rem`–`1.5rem` / `20px`–`24px`, line-height `1.25`, tracking `-0.02em`): Top page headings (`h1`) in Student and Teacher views.
- **Section Headline / Card Title** (`600`, `1rem`–`1.125rem` / `16px`–`18px`, line-height `1.35`): Card headers, modal titles, and major workspace sub-sections.
- **Body** (`400`–`500`, `0.875rem` / `14px`, line-height `1.5`): Reading passages, quiz prompts, instructions, table cells, and form labels.
- **Metadata & Micro Labels** (`500`, `0.75rem` / `12px`, line-height `1.35`): Table headers, field labels, badges, and helper text (`12px` strict floor; avoid sub-`12px` text).
- **Mono / Telemetry** (`IBM Plex Mono`, `0.75rem`–`1.875rem`, `font-variant-numeric: tabular-nums`): Timers (`00:42`), IPA phonetics (`/kənˈsjuːm/`), scores (`92/100`), keyboard shortcuts, and JSON templates.

### Named Rules
**The Twelve-Pixel Floor Rule.** Body copy stays at `14px` and supporting metadata or badges never drop below `12px` (`text-xs`).
**The Tabular Metric Rule.** Every timer, percentage, attempt counter, duration, and score column uses `.tabular-nums` so numbers align cleanly and never jitter during countdowns or live updates.

## Layout

The application shell uses a persistent two-breakpoint responsive structure inside a dark `#0B0E14` frame with a `#skip-link` to `#main-content`:
- **Desktop (`>= 768px` / `md`):** Fixed left sidebar rail (`240px` width, `#0E121A` ground, `1px` right border) housing the **ME ENGLISH** `<BrandMark />`, role-scoped navigation links (Student links under `/student/*` or Teacher links under `/` and `/teacher/*`), and session/role switcher; paired with a centered main workspace (`max-w-7xl` / `1280px`, `24px`–`32px` padding).
- **Mobile (`< 768px`):** Compact `56px` sticky top rail with menu drawer toggle + contextual action, `16px` horizontal workspace padding with `pb-24` clearance above a fixed `60px` bottom navigation bar (`4` core destinations with `44px` minimum touch targets).
- **Exercise Split Grid (`lg`+):** Exercise sessions (Multiple Choice, Dictation, Vocabulary, Grammar PDF) place interactive prompt cards in `3` columns (`lg:col-span-3`) beside a `1`-column sticky session rail (`lg:col-span-1`) for the timer, question progress map, and submit action; on mobile, the question map moves into an accessible `Dialog` triggered from a sticky status bar.

## Elevation & Depth

Surfaces rely primarily on **tonal step separation + `1px` hairline borders** (`#0B0E14` → `#0E121A` → `#131823` → `#1A2130`) rather than ambient drop shadows or `backdrop-filter` blur effects.

### Shadow Vocabulary
- **Overlay Elevation** (`box-shadow: 0 16px 40px -8px rgba(0, 0, 0, 0.65), 0 0 0 1px hsl(var(--border))`): Applied strictly to modal `<Dialog>` panels and full overlays.
- **Dropdown Elevation** (`box-shadow: 0 10px 28px -6px rgba(0, 0, 0, 0.55), 0 0 0 1px hsl(var(--border))`): Applied strictly to floating menus, rival selector popovers, and inline dictionary lookup cards.

### Named Rules
**The Flat-By-Default Rule.** Cards, stat tiles, exercise panels, and navigation bars carry `0px` box-shadow at rest; separation comes from surface value steps and `#232B3B` borders.

## Shapes

Controlled architectural geometry across every tier:
- **Small controls (`6px` / `--radius-sm`):** Badges, small (`sm`) action buttons, segmented tab pills, keyboard `<kbd>` keycaps, and inline answer chips.
- **Standard surfaces (`8px` / `--radius-md`):** Primary/secondary buttons (`Button`), form inputs/selects/textareas (`Input`, `Select`, `Textarea`), standard cards (`Card`), and dropdown menus.
- **Large shells & modals (`12px` / `--radius-lg`):** Modal `Dialog` windows, desktop exercise split containers, and segmented mode bars.
- **Circles (`9999px`):** User avatars, progress bar tracks, and acoustic playback/mic trigger buttons only.

## Components

Every interactive widget stems from `src/components/ui/` primitives with consistent focus-visible outlines (`2px solid #5AB9FC`, `2px` offset) and `150ms` color transitions.

### Buttons
- **Shape:** Gently rounded rectangle (`8px` radius on `md`/`lg`, `6px` on `sm`; minimum height `44px` on mobile touch targets, `36px`–`40px` on desktop).
- **Primary:** Solid `#5AB9FC` fill with `#08101A` bold ink (`hover: bg-primary/90`).
- **Secondary / Outline / Ghost / Destructive / Success:** Secondary (`#1A2130` fill + `#232B3B` border), Outline (`transparent` + `#232B3B` border), Ghost (`transparent`, `#A6B0C2` ink), Destructive (`15%` `#F87171` tint + `30%` border), Success (`15%` `#34D399` tint + `30%` border).

### Cards / Containers
- **Corner Style:** `8px` (`rounded-lg` mapped to `--radius-lg: 12px` or `--radius-md: 8px`).
- **Background & Border:** `#131823` ground (`variant="surface"`) or `#181F2C` (`variant="muted"`) with `1px solid #232B3B` border; `variant="interactive"` shifts border to `#323D54` and background toward `#1A2130` on hover.
- **Internal Padding:** `14px` (`sm`), `16px–20px` (`md`), `20px–24px` (`lg`).

### Inputs / Fields
- **Style:** `#1A2130` fill, `1px solid #232B3B` stroke (`#323D54` on hover), `8px` radius, `44px` height on mobile / `40px` on desktop, `#EFF2F7` ink, `#7A8599` placeholder, `#5AB9FC` caret color.
- **Focus & Validation:** `2px` Cobalt focus ring with `2px` offset; `aria-invalid` shifts stroke and focus ring to `#F87171`.

### Chips & Status Badges
- **Style:** `6px` radius, `2px 8px` padding, `12px` medium `IBM Plex Sans`, tabular numerals (`neutral`, `accent`, `success`, `warning`, `danger`).

### Navigation & Tabs
- **Desktop Sidebar & Mobile Bottom Bar:** Clear visual separation between active route (`#1A2130` pill / Cobalt left indicator or primary tint) and inactive items (`#A6B0C2`).
- **Tabs:** Two canonical styles (`underline` with `2px` `#5AB9FC` bottom rule for top-level views; `segmented` inside `#0E121A` rail container for mode/filter switches).

### Audio & Study Feedback Controls
- **Acoustic Trigger & Recording States:** Clean circular play triggers (`Volume2`), real-time Web Audio microphone amplitude bars (`#F87171` only while recording is active), and character-level dictation correction overlays using emerald matches (`#34D399`), coral strikethroughs (`#F87171`), and amber target hints (`#FBBF24`).

## Do's and Don'ts

### Do:
- **Do** use shared primitives from `src/components/ui/` (`Button`, `Card`, `Badge`, `Input`, `Dialog`, `Tabs`, `EmptyState`) instead of ad-hoc styled elements.
- **Do** keep `44px` minimum interactive heights on mobile (`h-11 md:h-9` / `h-11 md:h-10`) so students can tap options and inputs comfortably on phones without zoom or horizontal overflow.
- **Do** display scores, durations, word counts, and rankings with `tabular-nums` and `IBM Plex Mono` where alignment matters.
- **Do** keep **ME ENGLISH** as the sole visible brand name and place teacher features strictly under `/` and `/teacher/*`.

### Don't:
- **Don't** apply `backdrop-blur`, glassmorphism (`glass*`), neon `box-shadow` glows (`glow-*`), or gradient text clipping (`bg-clip-text text-transparent`) to cards or headlines.
- **Don't** use violet, purple, indigo, or fuchsia hues, decorative infinite `animate-pulse` / `animate-bounce` loops, or emoji glyphs (`🔥`, `💡`, `✅`, `🏆`) in place of Lucide vector icons.
- **Don't** render text smaller than `12px` (`text-xs`) or suppress keyboard `:focus-visible` outlines without a high-contrast replacement ring.
- **Don't** nest bordered cards deeply inside bordered cards where dividers or spacing cleanly structure the content.
