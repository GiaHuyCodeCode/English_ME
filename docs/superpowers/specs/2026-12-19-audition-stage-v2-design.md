# Audition and Racing stage v2 (design, approved by the owner in chat)

## Intent
Make Audition feel like a dance game rather than a quiz with a picture: one large stage, heroes lined up by rank, a
rhythm bar that rewards pressing Enter at the right moment, and a compact answer box under the hero. Racing gets the
same input style.

## Goals
- Heroes all the same size, arranged in a V by rank: rank 1 at the front apex with a crown and a floor pedestal.
  Odd rank on the left arm, even rank on the right arm, so the formation is symmetric for any player count
  (odd count: rank 1 exactly centred; even count: ranks 1 and 2 share the apex).
- Rank list top-left: rank, name, score. Top three plus the viewer's own row. Rows reorder with a slide, the climbing
  row grows, labels flip. Scores count up.
- Rhythm bar above the input: a square marker runs left to right over the answer window; one fixed bright zone.
  Correct word entered inside the zone is PERFECT. Everything else (wrong text, correct text outside the zone,
  nothing entered) is MISS. No GOOD any more in Audition.
- Compact prompt box (label inside it, sized to the text) hanging from a lighting rig; each stage theme
  (dojo, rooftop, temple) gets its own decoration.
- Sound and a visual accent on a PERFECT Enter (synthesised with Web Audio, no files); a short thud on MISS.
- Racing: the answer box matches the Audition styling and sits compactly under the track.
- After a wrong answer the one-second lock ends and the cursor returns to the box (already shipped).

## Non-goals (not in this build)
- Song structure with two dance interludes and a final dance, and phrase-aligned song endings (needs the manifest
  to carry phrase marks; own design later).
- Changing the Racing scoring or Duel.
- Per-word moving zone (the zone is fixed; heroes move instead).

## Rules (backend, Audition)
- Window percent of the zone: `ZONE_FROM_PERCENT = 60`, `ZONE_TO_PERCENT = 75` of `windowMs`, sent to clients in
  `audition_start` as `zone: {from, to}` so the bar and the server agree.
- `submit`: wrong text -> WRONG (1 s lock, as now). Correct text with elapsed inside the zone -> PERFECT with the
  existing points and combo. Correct text outside the zone -> MISS recorded for the round, combo reset, 0 points,
  the player is finished for the round.
- Racing keeps its own engine and scoring.

## Approaches considered
1. Moving zone per word: harder to read, rejected by the owner. 2. Zone fixed, heroes move by rank (chosen by the
owner). 3. Keep GOOD as an invisible tolerance: rejected, the owner wants a single zone.

## Left to the builder
Exact easing and durations of the rank slide (about 0.4 to 0.6 s), decoration artwork per theme (flat shapes, no
glow halos), tone frequencies of the sound effects.
