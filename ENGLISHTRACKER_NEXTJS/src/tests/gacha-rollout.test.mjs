import assert from 'node:assert/strict';
import test from 'node:test';
import { gachaEnabled, clearLegacyDeck, LEGACY_DECK_KEYS } from '../lib/gacha/rollout.ts';

test('the feature is on unless the environment turns it off', () => {
  assert.equal(gachaEnabled(undefined), true);
  assert.equal(gachaEnabled('true'), true);
  assert.equal(gachaEnabled('false'), false);
  assert.equal(gachaEnabled('0'), false);
});

test('the old localStorage deck keys are removed and nothing else is touched', () => {
  const store = new Map([['et-recent-warriors', '[]'], ['et-recent-legendary-warriors', '[]'], ['et-sfx-muted', '1']]);
  const fake = { removeItem: (k) => store.delete(k) };
  clearLegacyDeck(fake);
  assert.deepEqual([...store.keys()], ['et-sfx-muted']);
  assert.equal(LEGACY_DECK_KEYS.length, 2);
});
