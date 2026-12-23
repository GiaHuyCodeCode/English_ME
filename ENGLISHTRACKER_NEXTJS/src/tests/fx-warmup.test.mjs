import assert from 'node:assert/strict';
import test from 'node:test';
import { shownFor, warmListFor } from '../components/exercises/vocabulary-blocks/fx-warmup.ts';
import { HERO_IDENTITY } from '../components/exercises/vocabulary-blocks/hero-identity/index.ts';
import { PFX } from '../components/exercises/vocabulary-blocks/pixel-fx-catalog.ts';

test('a match warms its own hero and boss, not the whole catalogue', () => {
  const total = Object.keys(PFX).length;
  for (const [id, hero] of Object.entries(HERO_IDENTITY)) {
    const names = warmListFor(id, 'magma_demon');
    assert.equal(names[0], 'impactFrame');
    assert.ok(names.length < total / 3, `${id} warms ${names.length} of ${total}`);
    for (const cue of [...hero.techniques.flatMap((t) => t.cues), ...hero.finisher.cues, ...hero.ulti.phases]) assert.ok(names.includes(shownFor(cue)), `${id} ${cue.fx}`);
    assert.ok(names.includes('meteor'), 'the boss ultimate is ready too');
  }
});

test('without a hero or boss there is only the shared handful', () => {
  assert.deepEqual(warmListFor(), ['impactFrame', 'implosion', 'hitSpark', 'critHit']);
});
