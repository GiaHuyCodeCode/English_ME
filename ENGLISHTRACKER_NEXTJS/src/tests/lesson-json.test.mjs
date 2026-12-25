import test from 'node:test';
import assert from 'node:assert/strict';
import { AI_LESSON_JSON_SAMPLE, dropMissingLinks, formatTime, LESSON_JSON_SAMPLE, lessonProblem, lessonToJson, nextSentenceId, parseLessonJson, parseTime, readLessonInfo } from '../lib/lesson-json.ts';
import { answerMatches, usableQuestions } from '../lib/listening-questions.ts';
import { wholeClip } from '../lib/lesson-audio.ts';

const LINK = 'https://youtu.be/dQw4w9WgXcQ';
const sample = (change = () => {}) => {
  const j = JSON.parse(LESSON_JSON_SAMPLE);
  j.video = LINK;
  change(j);
  return j;
};
const parse = (change) => parseLessonJson(JSON.stringify(sample(change)));

test('times are read from every form the JSON may use', () => {
  for (const [v, s] of [['0:05', 5], ['0:07.5', 7.5], ['1:02:30', 3750], ['75', 75], [7.5, 7.5], [0, 0], ['0:07,5', 7.5]]) assert.equal(parseTime(v), s, String(v));
  for (const v of ['', 'abc', '0:75', '1:75:00', -1, NaN, null, undefined, '1:2:3:4']) assert.equal(parseTime(v), null, String(v));
  for (const [s, v] of [[5, '0:05'], [7.5, '0:07.5'], [3750, '1:02:30'], [59.999, '0:59.999']]) assert.equal(formatTime(s), v);
});

test('a video lesson keeps every field', () => {
  const l = parse();
  assert.deepEqual(l.warnings, []);
  assert.equal(l.source, 'youtube');
  assert.equal(l.title, 'D1 - At the coffee shop');
  assert.deepEqual(l.sentences[0], {
    id: 's1', text: 'Hi, can I help you?', startTime: 5, endTime: 7.5, videoId: 'dQw4w9WgXcQ', speaker: 'Staff',
    translation: 'Chào bạn, tôi giúp gì được ạ?', phonetic: '/haɪ | kən aɪ ˈhɛlp ju/', chunks: ['Hi,', 'can I help you?'], stress: ['Hi', 'help'], tip: "Nối 'can I' thành /kənaɪ/.",
  });
  assert.deepEqual(l.info.shadowing, { rates: [0.75, 1], repeat: 3, pauseRatio: 1.3 });
  assert.equal(l.info.vocabulary[0].sentenceId, 's2');
  assert.equal(usableQuestions(l.questions).length, 2);
  assert.deepEqual(l.questions.map((q) => [q.id, q.kind, q.plays, q.sentenceId]), [[1, 'choice', 2, 's2'], [2, 'gap', 2, 's2']]);
  assert.equal(lessonProblem({ ...l, video: l.video }), null);
});

test('a saved lesson turns back into the same JSON', () => {
  const l = parse();
  const saved = { title: l.title, info: readLessonInfo(JSON.stringify(l.info)), sentences: l.sentences, questions: l.questions };
  assert.deepEqual(JSON.parse(lessonToJson(saved)), sample());
});

test('no video means the AI voice, and a voice already made survives', () => {
  for (const video of ['', undefined, null]) {
    const l = parse((j) => { j.video = video; });
    assert.equal(l.source, 'ai');
    assert.deepEqual([l.sentences[0].startTime, l.sentences[0].endTime, l.sentences[0].videoId], [0, undefined, undefined]);
    assert.match(lessonProblem(l), /giọng đọc AI/);
  }
  const l = parse((j) => { delete j.video; });
  const sentences = l.sentences.map((s, i) => ({ ...s, audioUrl: '/api/media/a', startTime: i * 2, endTime: i * 2 + 1.75, voice: 'af_heart', clipKey: `af_heart|1|${s.text}` }));
  const again = parseLessonJson(lessonToJson({ ...l, sentences }));
  assert.deepEqual(again.sentences, sentences);
  assert.equal(lessonProblem(again), null);
});

test('a placeholder link still loads the lesson but cannot be saved', () => {
  const l = parseLessonJson(LESSON_JSON_SAMPLE);
  assert.equal(l.source, 'youtube');
  assert.equal(l.warnings.length, 1);
  assert.equal(l.sentences[1].startTime, 8);
  assert.match(lessonProblem(l), /Link video/);
});

test('mistakes are named with their sentence or question', () => {
  const bad = [
    [(j) => { j.sentences = []; }, /sentences/],
    [(j) => { j.sentences[1].text = ' '; }, /Câu 2 thiếu "text"/],
    [(j) => { j.sentences[1].id = 's1'; }, /cùng "id"/],
    [(j) => { delete j.sentences[0].start; }, /Câu 1: "start"/],
    [(j) => { j.sentences[0].end = '0:04'; }, /Câu 1: "end" phải lớn hơn/],
    [(j) => { j.questions[0].answer = 'Juice'; }, /Câu hỏi 1: đáp án "Juice"/],
    [(j) => { delete j.questions[0].options; }, /Câu hỏi 1 cần ít nhất 2/],
    [(j) => { j.schemaVersion = 3; }, /schemaVersion/],
  ];
  for (const [change, message] of bad) assert.throws(() => parse(change), message);
  assert.throws(() => parseLessonJson('{'), /cú pháp/);
  assert.throws(() => parseLessonJson('[]'), /đối tượng/);
});

test('small slips are reported and the lesson still loads', () => {
  const l = parse((j) => { j.vocabulary[0].sentenceId = 's9'; j.questions[0].sentenceId = 's9'; j.plays = 'x'; j.shadowing.repeat = 99; delete j.sentences[0].end; delete j.sentences[1].end; });
  assert.equal(l.warnings.length, 4);
  assert.equal(l.info.vocabulary[0].sentenceId, undefined);
  assert.equal(l.questions[0].plays, 2);
  assert.deepEqual(l.info.shadowing, { rates: [0.75, 1], pauseRatio: 1.3 });
  assert.deepEqual(l.sentences.map((s) => s.endTime), [8, 14]);
});

test('pauses in the video do not hide the questions, wrong order does', () => {
  const l = parse((j) => { j.sentences[1].start = '0:20'; j.sentences[1].end = '0:22'; });
  assert.equal(wholeClip(l.sentences).end, 22);
  assert.equal(lessonProblem(l), null);
  assert.match(lessonProblem({ ...l, sentences: [...l.sentences].reverse() }), /thứ tự/);
});

test('the old JSON and lessons saved before still open', () => {
  const l = parseLessonJson('{"title":"D1","sentences":[{"id":1,"text":"Hi there.","phonetic":"/haɪ/","translation":"Chào"},{"id":2,"text":"Bye."}]}');
  assert.deepEqual(l.sentences, [{ id: 1, text: 'Hi there.', phonetic: '/haɪ/', translation: 'Chào', startTime: 0 }, { id: 2, text: 'Bye.', startTime: 0 }]);
  for (const old of [JSON.stringify(l.sentences), '', undefined, 'not json']) assert.deepEqual(readLessonInfo(old), { schemaVersion: 2 });
});

test('ids stay unique and links to deleted sentences go away', () => {
  assert.equal(nextSentenceId([{ id: 's1' }, { id: 's3' }]), 's4');
  assert.equal(nextSentenceId([{ id: 1 }, { id: 3 }]), 4);
  assert.equal(nextSentenceId([{ id: 2 }, { id: 3 }, { id: 4 }]), 5);
  assert.equal(nextSentenceId([]), 1);
  assert.deepEqual(dropMissingLinks([{ sentenceId: 's1' }, { sentenceId: 's2' }], [{ id: 's1' }]).map((x) => x.sentenceId), ['s1', undefined]);
});

test('the short AI sample is a complete lesson', () => {
  const l = parseLessonJson(AI_LESSON_JSON_SAMPLE);
  assert.deepEqual([l.source, l.warnings, l.sentences.map((s) => s.id), l.sentences.map((s) => s.speaker)], ['ai', [], [1, 2, 3], ['Staff', 'Mai', 'Staff']]);
  assert.equal(usableQuestions(l.questions).length, 3);
  assert.equal(lessonProblem({ ...l, sentences: l.sentences.map((s, i) => ({ ...s, audioUrl: '/api/media/a', startTime: i, endTime: i + 1 })) }), null);
  assert.equal(parseLessonJson(lessonToJson(l)).sentences.length, 3);
});

const ask = (question) => parseLessonJson(JSON.stringify({ title: 'T', sentences: [{ text: 'Hi.' }], questions: [{ question: 'Q?', ...question }] })).questions[0];

test('an answer can be the letter of an option; the text is what is stored', () => {
  const options = ['A coffee', 'A tea', 'Some water'];
  for (const answer of ['B', 'b', 'B.', '(B)', 'A tea', 'a TEA']) assert.equal(ask({ options, answer }).answer, 'A tea', answer);
  assert.equal(ask({ options: ['A. red', 'B. blue'], answer: 'blue' }).answer, 'B. blue');
  assert.equal(ask({ options: ['C', 'A', 'B'], answer: 'A' }).answer, 'A', 'an option text wins over a letter');
  assert.throws(() => ask({ options, answer: 'D' }), /Câu hỏi 1: đáp án "D"/);
});

test('IELTS statements need only the kind, and grade as choices', () => {
  const tf = ask({ kind: 'tfng', answer: 'NOT GIVEN' });
  assert.deepEqual([tf.kind, tf.options, tf.answer], ['choice', ['True', 'False', 'Not Given'], 'Not Given']);
  for (const [answer, stored] of [['T', 'True'], [true, 'True'], [false, 'False'], ['NG', 'Not Given'], ['N/G', 'Not Given']]) assert.equal(ask({ kind: 'tfng', answer }).answer, stored);
  const yn = ask({ kind: 'ynng', answer: 'n' });
  assert.deepEqual([yn.options, yn.answer], [['Yes', 'No', 'Not Given'], 'No']);
  assert.equal(answerMatches(yn, 'No'), true);
  assert.equal(answerMatches(yn, 'Not Given'), false);
  assert.throws(() => ask({ kind: 'tfng', answer: 'Yes' }), /Câu hỏi 1: "answer" phải là "True", "False", "Not Given"/);
});

test('options written by hand next to "tfng" stay as they were', () => {
  assert.deepEqual(ask({ kind: 'tfng', options: ['True', 'False'], answer: 'False' }).options, ['True', 'False']);
});

test('a saved IELTS statement comes back in the short form and reads the same', () => {
  const l = parseLessonJson(JSON.stringify({ title: 'T', sentences: [{ text: 'Hi.' }], questions: [{ kind: 'ynng', question: 'Q?', answer: 'Yes' }, { question: 'Q?', options: ['True', 'False'], answer: 'True' }] }));
  const json = lessonToJson(l);
  const [q1, q2] = JSON.parse(json).questions;
  assert.deepEqual([q1.kind, q1.options, q1.answer], ['ynng', undefined, 'Yes']);
  assert.deepEqual([q2.kind, q2.options], [undefined, ['True', 'False']]);
  assert.deepEqual(parseLessonJson(json).questions, l.questions);
});

test('a listening question keeps its id when the lesson is edited, so old answers still belong to it', () => {
  const lesson = parseLessonJson(LESSON_JSON_SAMPLE);
  const one = lesson.questions[0];
  const questions = [{ ...one, id: 2 }, { ...one, id: 5 }];
  const json = JSON.parse(lessonToJson({ ...lesson, questions }));
  assert.deepEqual(json.questions.map((q) => q.id), ['q2', 'q5']);
  json.questions.push({ ...json.questions[0], id: undefined });
  assert.deepEqual(parseLessonJson(JSON.stringify(json)).questions.map((q) => q.id), [2, 5, 6]);
});
