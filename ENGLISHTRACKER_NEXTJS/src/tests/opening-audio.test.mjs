import assert from 'node:assert/strict';
import test from 'node:test';
import { buildTimeline } from '../components/gacha/opening/timeline.ts';
import { soundFor, factPitch, vibrationFor, LID_POP_AT, playLidPop } from '../components/gacha/opening/audio.ts';

const every = [
  { legendary: false, isNew: true, starBefore: 1, starAfter: 1, pityHit: false },
  { legendary: true, isNew: false, starBefore: 1, starAfter: 2, pityHit: true },
];

test('every beat the timeline can produce has a sound', () => {
  for (const r of every) for (const s of buildTimeline(r)) assert.ok(soundFor(s.kind), `no sound for ${s.kind}`);
});

test('the riser climbs with each of the four fact beats', () => {
  const p = [0, 1, 2, 3].map(factPitch);
  for (let i = 1; i < p.length; i++) assert.ok(p[i] > p[i - 1]);
});

test('vibration is short on the tear, long on the flip, and absent elsewhere', () => {
  assert.ok(vibrationFor('tear') > 0);
  assert.ok(vibrationFor('flip') > vibrationFor('tear'));
  assert.equal(vibrationFor('banner'), 0);
});

test('the lid pops inside the tear beat and the click plays without an audio context', () => {
  const tear = buildTimeline(every[0])[0];
  assert.ok(LID_POP_AT > 0 && LID_POP_AT < tear.dur);
  assert.doesNotThrow(() => playLidPop(true));
});
