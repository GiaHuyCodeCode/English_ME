import test from 'node:test';
import assert from 'node:assert/strict';
import { parseLessonJson, lessonToJson } from '../lib/lesson-json.ts';
import { sceneOf, isYou } from '../lib/town/scene.ts';

const lesson = (extra = {}, you = {}) => JSON.stringify({
  title: 'Q1', scene: 'restaurant', ...extra,
  sentences: [
    { speaker: 'Đầu Bếp', text: 'Hi! Ready to order?' },
    { speaker: 'Bạn', text: 'What is this soup made of?', stress: ['soup', 'made'], cue: '🍲❓', accept: ["What's in this soup?"], ...you },
  ],
});

test('scene, cue and accept are kept, also after editing and pasting back', () => {
  const first = parseLessonJson(lesson());
  assert.deepEqual(first.warnings, []);
  const again = parseLessonJson(lessonToJson({ title: first.title, info: first.info, sentences: first.sentences, questions: [] }));
  for (const l of [first, again]) {
    assert.equal(l.info.scene, 'restaurant');
    assert.equal(l.sentences[1].cue, '🍲❓');
    assert.deepEqual(l.sentences[1].accept, ["What's in this soup?"]);
    assert.equal(isYou(l.sentences[1]), true);
    assert.equal(isYou(l.sentences[0]), false);
  }
});

test('an unknown scene is warned about and dropped', () => {
  const l = parseLessonJson(lesson({ scene: 'moon' }));
  assert.equal(l.info.scene, undefined);
  assert.match(l.warnings.join(), /scene/);
});

test('a scene without a line for "Bạn" is refused', () => {
  assert.throws(() => parseLessonJson(lesson({}, { speaker: 'Mai' })), /Bạn/);
});

test('a stress word that is not in the sentence is warned about', () => {
  assert.match(parseLessonJson(lesson({}, { stress: ['salad'] })).warnings.join(), /salad/);
});

test('old lessons have no scene', () => {
  assert.equal(sceneOf(undefined), undefined);
  assert.equal(sceneOf('Just a passage.'), undefined);
  assert.equal(sceneOf(JSON.stringify([{ text: 'Hi' }])), undefined);
  assert.equal(sceneOf(JSON.stringify({ schemaVersion: 2 })), undefined);
  assert.equal(sceneOf(JSON.stringify({ schemaVersion: 2, scene: 'office' })), 'office');
  assert.equal(sceneOf(JSON.stringify({ schemaVersion: 2, scene: 'moon' })), undefined);
});
