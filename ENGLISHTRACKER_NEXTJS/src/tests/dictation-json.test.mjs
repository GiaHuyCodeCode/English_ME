import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseDictationJson, parseTime, playsStraightThrough } from '../lib/dictation-json.ts';
import { usableQuestions } from '../lib/listening-questions.ts';

const sample = JSON.parse(readFileSync(new URL('../../public/mau-json/nghe-chep-youtube.json', import.meta.url), 'utf8'));
const id = 'dQw4w9WgXcQ';
const withVideo = (patch = {}) => JSON.stringify({ ...sample, video: `https://youtu.be/${id}`, ...patch });

test('times are seconds or clock times', () => {
  assert.deepEqual([5, 5.5, '7', '0:05', '0:11.5', '1:02:30', '1:75', 'abc', -1, undefined].map(parseTime), [5, 5.5, 7, 5, 11.5, 3750, null, null, null, null]);
});

test('the sample file becomes a playable video lesson once its link is filled in', () => {
  assert.throws(() => parseDictationJson(JSON.stringify(sample)), /"video"/);
  const lesson = parseDictationJson(withVideo());
  assert.equal(lesson.isVideo, true);
  assert.deepEqual(lesson.sentences.map((s) => [s.videoId, s.startTime, s.endTime]), [[id, 5, 8], [id, 8, 11.5], [id, 11.5, 15], [id, 15, 18]]);
  assert.equal(lesson.sentences[1].translation, 'Cho tôi một ly cà phê nhé.');
  assert.equal(lesson.sentences[1].speaker, 'Mai');
  assert.equal(usableQuestions(lesson.questions).length, 2);
  assert.deepEqual(lesson.questions.map((q) => q.plays), [2, 2]);
  assert.equal(playsStraightThrough(lesson.sentences), true);
});

test('a saved video lesson can be pasted back unchanged', () => {
  const { sentences } = parseDictationJson(withVideo());
  assert.deepEqual(parseDictationJson(JSON.stringify({ sentences })).sentences, sentences);
});

test('mistakes name the sentence or question to fix', () => {
  const s = sample.sentences;
  assert.throws(() => parseDictationJson('{'), /không hợp lệ/);
  assert.throws(() => parseDictationJson(withVideo({ sentences: [s[0], { text: 'Hi' }] })), /Câu 2 chưa có mốc "start"/);
  assert.throws(() => parseDictationJson(withVideo({ sentences: [s[1], s[0]] })), /Câu 2 phải có "start" lớn hơn/);
  assert.throws(() => parseDictationJson(withVideo({ sentences: [{ ...s[0], end: '0:04' }] })), /"end" phải lớn hơn/);
  assert.throws(() => parseDictationJson(withVideo({ questions: [{ question: 'Q', options: ['a', 'b'], answer: 'c' }] })), /Câu hỏi 1/);
});

test('a lesson without a video keeps only stored voices, as before', () => {
  const { sentences, questions, isVideo } = parseDictationJson(JSON.stringify({ sentences: [
    { text: 'One.', audioUrl: '/api/media/1', startTime: 2, endTime: 4, clipKey: 'k' }, { text: 'Two.', audioUrl: 'https://x.test/a.mp3', startTime: 9 }] }));
  assert.equal(isVideo, false);
  assert.equal(questions, undefined);
  assert.deepEqual([sentences[0].audioUrl, sentences[0].startTime, sentences[0].endTime, sentences[0].clipKey], ['/api/media/1', 2, 4, 'k']);
  assert.deepEqual([sentences[1].audioUrl, sentences[1].startTime, sentences[1].id], [undefined, 0, 2]);
});
