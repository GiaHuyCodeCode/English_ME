# Audition mode (2–6 players, one song, one shared clock)

Builds on the PvP room duel spec. Same rooms, codes, hero picker, question settings and word source; the difference is
that everyone answers every word and scores, while the heroes dance to a song.

## Rules
- A room has a `mode`: `DUEL` (2 players, unchanged) or `AUDITION` (2–6 players). The host picks a song from
  `public/music/manifest.json`; the room stores `songId`, `bpm`, `durationSec` (bpm 60–200, duration 30–240 s, clamped
  and validated by the server — they only shape pacing).
- All players ready (at least 2) starts a 3 s countdown, then a 4-beat lead-in, then one word window after another.
- Window length: the smallest multiple of 8 beats that lasts at least 9 s. Word count = `floor((duration - leadIn) / window)`, at least 3.
- Every window all players get the **same** word and **one** hint, drawn at random from the hint kinds the room allows and shown for
  the whole window. The server owns the clock; clients animate from the `timeoutMs` they receive.
- A correct answer is judged when it arrives: **Perfect** in the first 40 % of the window (100 pts), **Good** afterwards (60 pts).
  No correct answer = **Miss** (0 pts). A wrong answer locks that player's input for 1 s and can be retried.
- Combo: consecutive non-miss windows. Each non-miss adds `10 × min(combo − 1, 5)` bonus points. A miss resets the combo.
- Everyone sees every judgment live (name + Perfect/Good) so the stage feels shared. Windows never end early: they stay on the beat grid so
  the music and dance stay in step with the server clock.
- A wrong answer is broadcast as `audition_wrong` (player id only, never the text). That hero leaves the shared dance, puts hands on hips,
  looks down and shakes their head until they answer correctly or the next word starts.
- End: ranking by score (ties share the place). No coins in v1 (deferred; the duel economy is per-win).
- Disconnects: a player gone for more than 10 s is removed from the round; if fewer than 2 remain the song ends and ranks as is.

## Stage
Heroes stand in a row facing the audience on a lit stage and all do the same move from the choreography (`choreoJoints`)
for the song. Below: the beat strip (window countdown bar), hints, the answer box (or choice buttons), a feed of judgments and a score list.
Music plays from the manifest track, ducked while a pronunciation clip plays (`music-duck`).

## Protocol (WebSocket)
- `room` gains `mode`, `song {id,bpm,durationSec}`.
- `audition_start {rounds, windowMs, leadInMs}` after the countdown.
- `question_start` (existing shape: `questionId,index,timeoutMs,choices?`), `hint` (existing).
- `audition_judgment {questionId, playerId, judgment, points, combo, total}` as each answer is judged.
- `audition_round {questionId, answer, results:[{playerId,judgment,points,combo,total}]}` when a window closes.
- `audition_end {ranking:[{playerId,score,place,perfects,goods,misses}]}`.
- `answer_rejected` is reused for wrong/locked answers.

## Out of scope for v1
Coins/mastery rewards, spectators, mid-song joining, real beat-synced audio analysis (bpm comes from the manifest).
