import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { getHeroRigPoints } from '../lib/hero-chibi.ts';
import { WARRIOR_ROSTER } from '../components/exercises/vocabulary-blocks/combat-engine.ts';

test('heroes stand in the stance of their weapon, not all alike', () => {
  const stances = new Set(WARRIOR_ROSTER.map(({ id }) => JSON.stringify(getHeroRigPoints({ warriorId: id, form: 1, pose: 'idle', frame: 0 }).hand)));
  assert.ok(stances.size >= 3, `${stances.size}`);
});

test('the hero sprite is lit without canvas blur (software-rendered on phones)', () => {
  const source = readFileSync(new URL('../lib/hero-chibi.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /shadowBlur\s*=|shadowColor\s*=/);
});
