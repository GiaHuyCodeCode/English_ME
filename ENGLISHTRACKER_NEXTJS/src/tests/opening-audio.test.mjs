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

test('picking a chest lock is a run of small metallic clicks, ending on the catch', async () => {
  const { lockPickClicks } = await import('../components/gacha/opening/audio.ts');
  const clicks = lockPickClicks();
  assert.ok(clicks.length >= 4, 'several clicks, not one');
  for (let i = 1; i < clicks.length; i++) assert.ok(clicks[i].delay > clicks[i - 1].delay, 'in time order');
  assert.ok(clicks.every((c) => c.vol > 0 && c.vol <= 0.14 && c.dur <= 0.2), 'short and not loud');
  assert.ok(clicks.at(-1).dur > clicks[0].dur, 'the last one is the heavier catch');
});

test('factSoundLayers returns 4 distinct multi-layer riser cues with fakeoutGold boost at fact 2', async () => {
  const { factSoundLayers } = await import('../components/gacha/opening/audio.ts');
  const signatures = [];
  for (let i = 0; i < 4; i++) {
    const layers = factSoundLayers(i);
    assert.ok(Array.isArray(layers) && layers.length >= 2, `fact ${i} has >= 2 layers`);
    for (const l of layers) {
      assert.ok(l.freq > 0, `fact ${i} freq > 0`);
      assert.ok(l.dur > 0, `fact ${i} dur > 0`);
      assert.ok(l.vol > 0 && l.vol <= 0.14, `fact ${i} vol in (0, 0.14]`);
    }
    const pitch = factPitch(i);
    assert.ok(
      layers.some((l) => Math.abs(l.freq - pitch) < 1e-6),
      `fact ${i} includes a layer at factPitch(${i})=${pitch}`,
    );
    const waveforms = layers.map((l) => l.type).join(',');
    const secondary = layers
      .filter((l) => Math.abs(l.freq - pitch) >= 1e-6)
      .map((l) => `${l.type}:${l.freq}`)
      .join('|');
    signatures.push(`${waveforms}#${secondary}`);
  }
  assert.equal(new Set(signatures).size, 4, 'each fact index 0..3 has a distinct timbre');
  assert.ok(
    factSoundLayers(2, { fakeoutGold: true }).length > factSoundLayers(2).length,
    'fakeoutGold adds extra layer(s) on fact 2',
  );
});
