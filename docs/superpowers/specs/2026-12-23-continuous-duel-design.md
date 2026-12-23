# A duel that never stops (Package B)

Approved by the user 2026-12-23 ("toàn bộ gói B"), from the council's artifact "Hội đồng bàn trận đấu liên tục".

## Intent
Between two answers the arena stood still. Now hero and boss keep fighting while the student listens and types, and the
moments that matter (a parry, a counter, the boss's weak point, the ultimate) each look and sound their own way.

## Rules that must hold
- Pictures and sound only: no change to scoring, hearts, typing time or lesson rules.
- Fighting in the background never costs HP or hearts. Only a right word is a real blow, and it cuts in from any position.
- The spoken word wins: no blow sounds while it is being read.
- Every key makes the same sparks. Nothing on screen may hint whether the letters so far are right.
- Off (today's idle scene): Simple mode, ghost/PvP races, reduced motion, classic art, replay, a device that cannot keep up,
  or the "Trận đấu động" button switched off.

## Approaches
- Play the exchange engine in a loop: it owns HP, sounds and timing, so background blows would look real. Rejected.
- Live 3D for both fighters: smooth, but WebGL each frame on a phone. Rejected.
- **Baked frames and one director (chosen):** new body acts in the same frame cache, and a pure director that says each
  tick which act, how far apart, how fast.

## Parts
- `lib/hero-3d/duel-3d.ts`: the acts. Hero by weapon style (6), boss by its own body (8). Every act starts and ends on the
  fighter's guard, except the three driven by a number: `lock` (who is pushing), `brace` and `loom` (how close).
- `lib/hero-3d/duel-contact.ts`: where two weapons cross. Each baked frame remembers its weapon as a line; the distance
  between the fighters is solved from the two lines, so any pair of 100 heroes and 8 bosses touches blades.
- `vocabulary-blocks/duel-director.ts`: one clock. Snippets (never the same twice running) while listening, blade lock while
  typing, slow motion in decision moments. Slow motion is the clock's rate, nothing else.
- `vocabulary-blocks/duel-fx.ts`: sparks, shards, dust and the school passives on one small canvas.
- `VocabularyScene`: one rest loop that owns both fighters while no exchange plays, and a short prelude (under half a
  second, pushed into the exchange clock as hit-stop already is) for parry, counter, break and last-stand blows.

## Decision moments
| Moment | When | Waiting | Right answer |
|---|---|---|---|
| Parry, blue | the boss's charged turn (every 4th) | the boss spins, then its weapon closes on the hero's face; the distance is the clock | thrown wide open |
| Counter, green | the word after a parry | the boss is still reeling | the hero slips past its shoulder and cuts back |
| Break, orange | the weak-point word | its core glows, the hero takes aim | thrust into the core, the boss folds |
| Ultimate, gold | streak words 3, 4, 5 of each five | an ember, then the boss pinned in the lock, then the gathering spin | the ultimate, unchanged |

Tempo: 100% clashes, 50% while the word is read, 20% in a moment.

## Also
Late or wrong: guard broken. Half HP: the boss roars and slams the ground, then presses harder. One heart: slower, the hero is
pushed down; a right answer springs it up. Taunts and cheers per style. The boss sometimes blocks the first blow of a combo.

## Budget
Frames are 256x192 (about 0.2 MB). 76 for the hero and 68 for the boss are added, warmed one per idle slice;
`MAX_BODY_FRAMES` goes from 225 to 370. The loop moves two elements per frame and repaints a pose at most 20 times a second.
Goal: 95% of frames under 33 ms; the loop measures itself and turns itself off when a device misses it.
