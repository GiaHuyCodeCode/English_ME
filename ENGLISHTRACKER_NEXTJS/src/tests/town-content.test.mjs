import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { parseLessonJson } from '../lib/lesson-json.ts';
import { isYou } from '../lib/town/scene.ts';

const dir = new URL('../../../docs/town-lessons/', import.meta.url);
const files = readdirSync(dir).filter((f) => f.endsWith('.json'));

test('the six lessons to paste in are complete', () => {
  assert.equal(files.length, 6);
  for (const f of files) {
    const l = parseLessonJson(readFileSync(new URL(f, dir), 'utf8'));
    assert.deepEqual(l.warnings, [], f);
    assert.ok(l.info.scene && l.info.objective, f);
    assert.equal(l.sentences.length, 7, f);
    assert.equal(l.sentences.filter(isYou).length, 3, f);
    for (const s of l.sentences) {
      assert.equal(s.phonetic.split(/\s+/).length, s.text.split(/\s+/).length, `${f} ${s.id} ipa`);
      assert.ok(s.stress?.length && s.translation, `${f} ${s.id}`);
      if (isYou(s)) assert.ok(s.cue && s.accept?.length, `${f} ${s.id}`);
    }
  }
});
