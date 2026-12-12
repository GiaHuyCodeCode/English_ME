import assert from 'node:assert/strict';
import test from 'node:test';
import { cutawayArtKey, cutawayArtKeys, cutawayDelayMs, CUTAWAY_SAFETY_MS } from '../components/exercises/vocabulary-blocks/cutaway-art.ts';
import { scriptMs } from '../components/exercises/vocabulary-blocks/cinematic-director.ts';

const script = {
  id: 't',
  skippable: true,
  shots: [
    { kind: 'cutaway', ms: 350, costMs: 0, layers: [{ type: 'sunwheel', spin: 0.2, color: '#38bdf8' }, { type: 'prop', weapon: 'katana' }] },
    { kind: 'cutaway', ms: 450, costMs: 0, layers: [{ type: 'sunwheel', spin: 0.2, color: '#38bdf8' }, { type: 'hero', scale: 3, eyes: 'closed' }, { type: 'marquee', text: 'X' }] },
    { kind: 'cutaway', ms: 600, costMs: 0, layers: [{ type: 'sunwheel', spin: 0.2, color: '#38bdf8' }, { type: 'hero', scale: 3, eyes: 'glow' }] },
    { kind: 'transition', ms: 250, costMs: 0, enter: 'whiteout' },
  ],
};

test('art keys are stable and ignore layers that need no bitmap', () => {
  assert.equal(cutawayArtKey({ type: 'hero', scale: 3, eyes: 'glow' }), cutawayArtKey({ type: 'hero', scale: 3, eyes: 'glow' }));
  assert.equal(cutawayArtKey({ type: 'marquee', text: 'X' }), null);
  assert.equal(cutawayArtKey({ type: 'letterbox' }), null);
  assert.notEqual(cutawayArtKey({ type: 'hero', scale: 3, eyes: 'glow' }), cutawayArtKey({ type: 'hero', scale: 3, eyes: 'closed' }));
});

test('a script needs each bitmap once: one wheel, one prop, a closed and a glowing hero', () => {
  const keys = cutawayArtKeys(script);
  assert.equal(keys.length, 4);
  assert.equal(new Set(keys).size, 4);
  assert.equal(keys.filter((k) => k.startsWith('hero:')).length, 2);
});

test('the safety timer outlasts the script by 1.2 s so a hidden tab cannot strand the word', () => {
  assert.equal(CUTAWAY_SAFETY_MS, 1200);
  assert.equal(cutawayDelayMs(script), scriptMs(script) + 1200);
});
