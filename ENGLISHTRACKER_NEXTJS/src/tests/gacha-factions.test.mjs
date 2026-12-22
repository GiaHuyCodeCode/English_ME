import test from 'node:test';
import assert from 'node:assert/strict';
import { SCHOOLS } from '../components/exercises/vocabulary-blocks/hero-schools.ts';
import { FACTION_COLORS, frameColors } from '../lib/gacha/factions.ts';

test('every faction has its own English name and colour pair', () => {
  const ids = Object.keys(SCHOOLS);
  assert.deepEqual(Object.keys(FACTION_COLORS).sort(), [...ids].sort());
  assert.equal(new Set(ids.map((id) => SCHOOLS[id].name)).size, ids.length);
  assert.equal(new Set(ids.map((id) => FACTION_COLORS[id].join())).size, ids.length);
  for (const id of ids) assert.match(SCHOOLS[id].name, /^[A-Za-z' ]+$/, id);
});

test('legendary cards stay gold', () => {
  assert.equal(frameColors('devil', true)[0], '#ffd24a');
  assert.deepEqual(frameColors('devil', false), FACTION_COLORS.devil);
});
