import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('no page-wide :has() selector: it re-ran style for ~50 elements on every damage number the battle added', () => {
  assert.doesNotMatch(read('../app/tower-learning.css'), /\.tower-learning:has\(/);
});

test('the battle tick does not read layout (offsetWidth) every frame', () => {
  const scene = read('../components/exercises/vocabulary-blocks/VocabularyScene.tsx');
  const tick = scene.slice(scene.indexOf('const tickBody = (now: number) => {'), scene.indexOf('const tick = (now: number) => {'));
  assert.ok(tick.length > 1000);
  assert.doesNotMatch(tick, /offsetWidth|offsetHeight|getBoundingClientRect|clientWidth/);
});
