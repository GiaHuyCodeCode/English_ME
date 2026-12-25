import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONTEXT_JSON_SAMPLE, contextToJson, IMAGE_PLACEHOLDER, IELTS_JSON_SAMPLE, LEGACY_REWRITE_PROMPT, parseContextJson, parseRewriteJson, putImage, REWRITE_PROMPT, rewriteToJson, SENTENCES_JSON_SAMPLE, SPEAKING_IELTS_JSON_SAMPLE, SPEAKING_TOEIC_JSON_SAMPLE, TOEIC_JSON_SAMPLE } from '../lib/writing-json.ts';
import { essayCompletion, gradeContext, gradeKeywords, gradeWriting, hasEssay, isWritingTasks, lessonKind, meaningMatches, passageParts, wordCount } from '../lib/writing-grade.ts';
import { essaysToMark, halfBand, ieltsCriteria, markMax, markText, meanBand, partLabel, savedMarks, selfCheckList } from '../lib/writing-marks.ts';
import { bestAnswer, sentenceMatches } from '../lib/sentence-scoring.ts';
import { alignDictation } from '../lib/dictation-scoring.ts';
import { countAssignmentItems, estimateDurationMinutes, getGameTemplate } from '../lib/quest-map.ts';
import { getTypeLabel } from '../lib/copy.ts';
import { getAssignmentTypeLabel } from '../lib/utils.ts';
import { generateTeacherSyncAnswers, validateAssignmentData } from '../lib/domain-utils.ts';

// SubmissionServiceTest runs the same file against the server.
const cases = JSON.parse(readFileSync(new URL('../../../ENGLISHTRACKER_BACKEND/src/test/resources/writing-cases.json', import.meta.url), 'utf8'));
const context = (over) => parseContextJson(JSON.stringify({ title: 'C1', passage: 'She felt [happy].', words: { happy: ['hạnh phúc', 'vui'] }, ...over }));
const rewrite = (json) => parseRewriteJson(JSON.stringify(json));
const tasks = (list, exam) => rewrite({ title: 'W', ...(exam ? { exam } : {}), tasks: list });
const TOEIC = TOEIC_JSON_SAMPLE.replace('DÁN_LINK_ẢNH_VÀO_ĐÂY', 'https://example.com/a.jpg');

/** Editing writes the task ids; the samples have none. */
const withoutIds = (json) => JSON.parse(json, (key, value) => (key === 'id' ? undefined : value));

test('writing is graded like the server', () => {
  for (const c of cases.sentences) {
    const best = bestAnswer(c.typed, c.answer, c.accept);
    assert.equal(best.accuracy, c.accuracy, JSON.stringify(c));
    if (c.model) assert.equal(best.model, c.model);
    // The words shown as right or wrong come from alignDictation: a full score must never show a mistake.
    if (c.accuracy === 100) assert.ok(alignDictation(best.model, c.typed).perfect, JSON.stringify(c));
  }
  for (const c of cases.exact) assert.equal(sentenceMatches(c.typed, c.answer, c.accept), c.ok, JSON.stringify(c));
  for (const c of cases.keywords) assert.equal(gradeKeywords([{ word: c.word, answer: '' }], c.text).score, c.found ? 100 : 0, JSON.stringify(c));
  for (const c of cases.meanings) assert.equal(meaningMatches({ word: 'x', answer: c.answer, accept: c.accept }, c.typed), c.ok, JSON.stringify(c));
  for (const c of cases.essays) assert.deepEqual([wordCount(c.text), essayCompletion(c, c.text, c.seconds)], [c.count, c.accuracy], JSON.stringify(c));
  for (const [mean, band] of cases.bands) assert.equal(halfBand(mean), band);
});

test('a capitalised word in the passage uses the same answer as its keyword', () => {
  const keywords = [{ word: 'happy', answer: 'hạnh phúc' }];
  const parts = passageParts('[Happy] people. [ happy ] [sad]', keywords);
  assert.deepEqual(parts.map((p) => [p.text, p.keyword?.word]), [['Happy', 'happy'], [' people. ', undefined], ['happy', 'happy'], [' ', undefined], ['sad', undefined]]);
});

test('a context practice is scored on the device, and a blank answer never counts', () => {
  const keywords = [{ word: 'happy', answer: 'hạnh phúc', accept: ['vui'] }, { word: 'tired', answer: 'mệt' }, { word: 'sad', answer: 'buồn' }, { word: 'big', answer: 'to' }];
  const { score, vocabAnswers } = gradeContext(keywords, { happy: 'vui', tired: '  ', sad: 'rầu' }, ['tired', 'Sad', 'big']);
  assert.deepEqual(vocabAnswers.map((a) => a.isCorrect), [true, false, true, false]);
  assert.equal(score, 50);
  assert.equal(vocabAnswers[0].correctAnswer, 'hạnh phúc');
});

test('context JSON: sample, several meanings and the old form', () => {
  assert.deepEqual(parseContextJson(CONTEXT_JSON_SAMPLE).warnings, []);
  const l = context();
  assert.deepEqual(l.keywords, [{ word: 'happy', answer: 'hạnh phúc', accept: ['vui'] }]);
  assert.deepEqual(parseContextJson(contextToJson(l)), l);
  const old = parseContextJson('{"title":"C1","passage":"[Decided] and [happy]","keywords":[{"word":"decided","answer":"quyết định"},{"word":"happy","answer":"hạnh phúc"}]}');
  assert.deepEqual(old.keywords, [{ word: 'decided', answer: 'quyết định' }, { word: 'happy', answer: 'hạnh phúc' }]);
  const saved = { id: 'x', createdAt: 'y', title: old.title, passage: old.passage, keywords: old.keywords };
  assert.deepEqual(Object.keys(JSON.parse(contextToJson(saved))), ['title', 'passage', 'words']);
});

test('context JSON names the word that does not match', () => {
  assert.match(context({ passage: '[happy] [sad] [Sad]' }).warnings.join(), /chưa có nghĩa.*: sad\./);
  assert.throws(() => context({ passage: 'She felt happy.' }), /\[ \]/);
  assert.throws(() => context({ words: { happy: '' } }), /"happy" thiếu nghĩa/);
  assert.throws(() => context({ title: '' }), /"title"/);
  assert.throws(() => context({ passage: undefined }), /"passage"/);
  assert.throws(() => context({ words: undefined }), /"words"/);
  assert.throws(() => parseContextJson('{'), /JSON sai cú pháp/);
  assert.throws(() => parseContextJson('[]'), /đối tượng/);
  const extra = context({ words: { happy: 'vui', big: 'to' } });
  assert.match(extra.warnings[0], /"big"/);
  assert.equal(extra.keywords.length, 1);
});

test('sentence writing JSON keeps its answers and always has keywords', () => {
  const l = parseRewriteJson(SENTENCES_JSON_SAMPLE);
  assert.deepEqual(l.warnings, []);
  assert.deepEqual(l.questions[0], { id: 1, question: 'Tôi thức dậy lúc 6 giờ.', answer: 'I wake up at six.', accept: ['I get up at six.'], hint: 'wake up', options: [], explanation: '' });
  assert.ok(validateAssignmentData({ ...l, type: 'rewrite_vocab' }).valid);
  assert.deepEqual(parseRewriteJson(rewriteToJson(l)), l);
  assert.deepEqual(withoutIds(rewriteToJson(l)), JSON.parse(SENTENCES_JSON_SAMPLE));
  assert.equal(rewrite({ title: 'W', sentences: [{ vi: 'a', answer: 'b', accept: 'c' }] }).questions[0].accept[0], 'c');
  assert.throws(() => rewrite({ title: 'W', sentences: [{ vi: 'a', answer: 'b' }, { vi: 'a' }] }), /Câu 2 thiếu "answer"/);
  assert.throws(() => rewrite({ title: 'W', sentences: [{ answer: 'b' }] }), /Câu 1 thiếu "vi"/);
  assert.throws(() => rewrite({ title: 'W', sentences: [{ vi: 'a', answer: '...' }] }), /Câu 1/);
  assert.throws(() => rewrite({ title: 'W', sentences: [] }), /"sentences"/);
  assert.throws(() => rewrite({ title: 'W', sentences: [{ vi: 'a', answer: 'b' }], words: { a: 'b' } }), /Chỉ dùng một/);
  assert.throws(() => rewrite({ title: 'W' }), /"sentences"/);
});

test('paragraph writing keeps the meanings, also when an old lesson is edited', () => {
  const l = rewrite({ title: 'W2', prompt: 'Write.', words: { happy: 'hạnh phúc', go: ['đi', 'rời đi'] } });
  assert.deepEqual(l, { title: 'W2', passage: 'Write.', keywords: [{ word: 'happy', answer: 'hạnh phúc' }, { word: 'go', answer: 'đi', accept: ['rời đi'] }], questions: [], warnings: [] });
  assert.deepEqual(parseRewriteJson(rewriteToJson(l)), l);
  assert.equal(rewrite({ title: 'W2', words: { happy: '' } }).passage, REWRITE_PROMPT);
  assert.match(REWRITE_PROMPT, /tiếng Anh/);
  // Generated lessons were saved without a prompt; editing one must not change its task.
  const old = parseRewriteJson(rewriteToJson({ title: 'W3', passage: null, questions: null, keywords: [{ word: 'happy', answer: 'vui' }, { word: 'run', answer: '' }] }));
  assert.equal(old.passage, LEGACY_REWRITE_PROMPT);
  assert.deepEqual(old.keywords, [{ word: 'happy', answer: 'vui' }, { word: 'run', answer: '' }]);
});

test('each exam part brings its official length and time, which the teacher may change', () => {
  const official = (part, over) => { const { exam, minWords, minutes } = tasks([{ part, prompt: 'P', ...over }]).questions[0].essay; return [exam, minWords, minutes]; };
  assert.deepEqual(official('task1'), ['IELTS', 150, 20]);
  assert.deepEqual(official('task2'), ['IELTS', 250, 40]);
  assert.deepEqual(official('picture'), ['TOEIC', 0, 0]);
  assert.deepEqual(official('email'), ['TOEIC', 0, 10]);
  assert.deepEqual(official('essay'), ['TOEIC', 300, 30]);
  assert.deepEqual(official('task2', { minWords: 100, minutes: 0 }), ['IELTS', 100, 0]);
  const own = tasks([{ part: 'task2', prompt: 'P', minWords: 100, minutes: 0 }]);
  assert.deepEqual(parseRewriteJson(rewriteToJson(own)), own);
  assert.throws(() => tasks([{ part: 'task3', prompt: 'P' }]), /Bài 1.*task1, task2, picture, email, essay/);
  assert.throws(() => tasks([{ part: 'email', prompt: 'P' }], 'IELTS'), /IELTS.*task1, task2\./);
  assert.throws(() => tasks([{ prompt: 'P' }], 'SAT'), /"exam"/);
  assert.throws(() => tasks([{ prompt: 'P', minWords: -1 }]), /"minWords"/);
  assert.throws(() => tasks([{ prompt: 'P', kind: 'poem' }]), /"kind"/);
  assert.throws(() => tasks([{ kind: 'essay' }]), /"prompt"/);
  assert.throws(() => tasks([{ prompt: 'P', words: { a: 'b' } }]), /"words"/);
});

test('pictures: only https or uploaded files, and a warning where the exam shows one', () => {
  for (const image of ['http://x.vn/a.png', 'javascript:alert(1)', 'DÁN_LINK_ẢNH_VÀO_ĐÂY', '//x.vn/a.png']) assert.throws(() => tasks([{ prompt: 'P', image }]), /"image"/, image);
  for (const image of ['https://x.vn/a.png', '/api/media/abc']) assert.equal(tasks([{ prompt: 'P', image }]).questions[0].essay.image, image);
  assert.match(tasks([{ part: 'task1', prompt: 'P' }]).warnings.join(), /image/);
  assert.equal(tasks([{ part: 'picture', prompt: 'P' }]).warnings.length, 2);
  assert.deepEqual(tasks([{ part: 'task2', prompt: 'P' }]).warnings, []);
});

test('IELTS, TOEIC and mixed lessons survive an edit', () => {
  for (const sample of [IELTS_JSON_SAMPLE, TOEIC]) {
    const l = parseRewriteJson(sample);
    assert.deepEqual(l.warnings, []);
    assert.deepEqual(withoutIds(rewriteToJson(l)), JSON.parse(sample));
  }
  const mixed = tasks([{ vi: 'Tôi vui.', answer: 'I am happy.' }, { part: 'task2', prompt: 'P', model: 'M', outline: 'Mở bài' }, { part: 'email', prompt: 'Q' }, { kind: 'essay', prompt: 'R' }]);
  assert.deepEqual(mixed.questions.map((q) => q.essay?.exam ?? null), [null, 'IELTS', 'TOEIC', null]);
  assert.deepEqual(parseRewriteJson(rewriteToJson(mixed)), mixed);
});

test('results: score, counts and the screen that shows them', () => {
  const lesson = { type: 'rewrite_vocab', ...tasks([{ vi: 'a', answer: 'I get up at six.' }, { vi: 'b', answer: 'I am happy.' }, { part: 'task2', prompt: 'P', minWords: 4 }]) };
  const { score, quizAnswers } = gradeWriting(lesson.questions, [{ questionId: 1, studentAnswer: 'I get up at 6' }, { questionId: 3, studentAnswer: 'two words', seconds: 90 }]);
  assert.equal(score, 50);
  assert.deepEqual(quizAnswers.map((a) => [a.accuracy, a.studentAnswer, a.wordCount, a.seconds]), [[100, 'I get up at 6', undefined, undefined], [0, '', undefined, undefined], [50, 'two words', 2, 90]]);
  assert.equal(countAssignmentItems(lesson).label, '3 bài');
  assert.equal(estimateDurationMinutes(lesson), 42);
  assert.equal(countAssignmentItems({ type: 'rewrite_vocab', ...parseRewriteJson(SENTENCES_JSON_SAMPLE) }).label, '2 câu');
  assert.equal(countAssignmentItems({ type: 'rewrite_vocab', keywords: [{}, {}] }).label, '2 từ');
  assert.deepEqual(generateTeacherSyncAnswers(lesson).quizAnswers.map((a) => a.accuracy), [100, 100, 100]);
  assert.equal(hasEssay(lesson), true);
  assert.equal(isWritingTasks(lesson), true);
  // A submission is shown the way it was made, even if the lesson changed kind since.
  assert.equal(isWritingTasks(lesson, { rewriteAnswers: { studentText: 'x' } }), false);
  assert.equal(isWritingTasks({ questions: [] }, { quizAnswers }), true);
  assert.equal(isWritingTasks({ questions: null }), false);
});

test('marks come from the teacher only, on the scale of the exam', () => {
  const essay = (part) => tasks([{ part, prompt: 'P' }]).questions[0].essay;
  assert.deepEqual(['picture', 'email', 'essay'].map((p) => markMax(essay(p))), [3, 4, 5]);
  assert.equal(markMax({}), 100);
  assert.equal(markText({ overall: 6 }), 'Band 6.0');
  assert.equal(markText({ score: 0, max: 5 }), '0/5');
  const marks = { 3: { overall: 6.5 } };
  assert.deepEqual(savedMarks(JSON.stringify({ writing: { marks } })), marks);
  assert.deepEqual(savedMarks(null), {});
  const quizAnswers = [{ questionId: 1, studentAnswer: 'a' }, { questionId: 2, studentAnswer: 'b', wordCount: 1 }, { questionId: 3, studentAnswer: 'c', wordCount: 1 }];
  assert.equal(essaysToMark({ quizAnswers, details: { writing: { marks } } }), 1);
  assert.match(selfCheckList(essay('task1'))[0], /Task Achievement/);
  assert.match(selfCheckList(essay('task2'))[0], /Task Response/);
  assert.match(selfCheckList(essay('picture')).join(), /hình/);
});

test('each speaking part brings its official times, which the teacher may change', () => {
  const official = (part, over) => { const { exam, prepare, speak } = tasks([{ part, prompt: 'P', image: 'https://x.vn/a.png', ...over }]).questions[0].essay; return [exam, prepare, speak]; };
  assert.deepEqual(['part1', 'part2', 'part3'].map((p) => official(p)), [['IELTS', 0, 30], ['IELTS', 60, 120], ['IELTS', 0, 60]]);
  assert.deepEqual(['read', 'describe', 'respond', 'opinion'].map((p) => official(p)), [['TOEIC', 45, 45], ['TOEIC', 45, 30], ['TOEIC', 3, 15], ['TOEIC', 45, 60]]);
  assert.deepEqual(official('respond', { prepare: 0, speak: 30 }), ['TOEIC', 0, 30]);
  assert.deepEqual(official(undefined, { speak: 20 }), [undefined, 0, 20]);
  for (const over of [{ speak: 0 }, { speak: 301 }, { speak: '60' }, { prepare: -1 }]) assert.throws(() => official('part2', over), /"(speak|prepare)"/, JSON.stringify(over));
  assert.throws(() => tasks([{ part: 'part2', prompt: 'P' }], 'TOEIC'), /read, describe, respond, opinion/);
  assert.throws(() => tasks([{ part: 'task2', prompt: 'P', speak: 60 }]), /chỉ dùng cho bài nói/);
  assert.match(tasks([{ part: 'part2', prompt: 'P', minWords: 50 }]).warnings.join(), /"minWords"/);
  assert.match(tasks([{ part: 'describe', prompt: 'P' }]).warnings.join(), /"image"/);
});

test('a lesson is all writing or all speaking', () => {
  assert.throws(() => tasks([{ part: 'part2', prompt: 'P' }, { part: 'task2', prompt: 'P' }]), /tách/);
  assert.throws(() => tasks([{ part: 'read', prompt: 'P' }, { vi: 'a', answer: 'b' }]), /tách/);
});

test('speaking lessons survive an edit and are named speaking everywhere', () => {
  const toeic = SPEAKING_TOEIC_JSON_SAMPLE.replace(IMAGE_PLACEHOLDER, 'https://example.com/a.jpg');
  for (const sample of [SPEAKING_IELTS_JSON_SAMPLE, toeic]) {
    const l = parseRewriteJson(sample);
    assert.deepEqual(l.warnings, []);
    assert.deepEqual(withoutIds(rewriteToJson(l)), JSON.parse(sample));
    assert.deepEqual(parseRewriteJson(rewriteToJson(l)), l);
    assert.ok(l.questions.every((q) => !/viết/i.test(partLabel(q.essay) + selfCheckList(q.essay).join())));
    assert.equal(lessonKind({ ...l, type: 'rewrite_vocab' }), 'free_speaking');
  }
  assert.equal(putImage(SPEAKING_TOEIC_JSON_SAMPLE, '/api/media/a').task, 2);
  const own = tasks([{ part: 'part2', prompt: 'P', prepare: 0, speak: 90 }, { prompt: 'Q', speak: 20 }]);
  assert.deepEqual(parseRewriteJson(rewriteToJson(own)), own);
  assert.equal(estimateDurationMinutes({ ...own, type: 'rewrite_vocab' }), 2);
  assert.equal(lessonKind({ ...parseRewriteJson(IELTS_JSON_SAMPLE), type: 'rewrite_vocab' }), 'rewrite_vocab');
  assert.equal(lessonKind({ type: 'rewrite_vocab' }), 'rewrite_vocab');
  assert.equal(lessonKind({ type: 'dictation' }), 'dictation');
  assert.equal(getTypeLabel('free_speaking'), 'Nói tự do');
  assert.equal(getAssignmentTypeLabel('free_speaking'), 'Nói tự do');
  assert.notEqual(getGameTemplate('free_speaking').label, getGameTemplate('rewrite_vocab').label);
});

test('a spoken answer is scored by its time, also when no word was heard', () => {
  const { questions } = tasks([{ part: 'part2', prompt: 'P' }, { part: 'part1', prompt: 'P' }]);
  const { score, quizAnswers } = gradeWriting(questions, [{ questionId: 1, studentAnswer: '', seconds: 30 }, { questionId: 2, studentAnswer: 'I like it', seconds: 900 }]);
  assert.equal(score, 75);
  assert.deepEqual(quizAnswers.map((a) => [a.accuracy, a.wordCount, a.seconds]), [[50, 0, 30], [100, 3, 30]]);
});

test('IELTS speaking has its own criteria, and pronunciation may stay empty', () => {
  const essay = tasks([{ part: 'part2', prompt: 'P' }]).questions[0].essay;
  assert.deepEqual(ieltsCriteria(essay).map((c) => [c.key, Boolean(c.optional)]), [['fc', false], ['lr', false], ['gra', false], ['p', true]]);
  assert.equal(meanBand(essay, { fc: 6, lr: 6, gra: 6.5 }), 6);
  assert.equal(meanBand(essay, { fc: 6, lr: 6, gra: 6.5, p: 6.5 }), 6.5);
  assert.equal(meanBand(tasks([{ part: 'task2', prompt: 'P' }]).questions[0].essay, { ta: 6, cc: 6.5, lr: 6, gra: 6.5 }), 6.5);
  const max = (part) => markMax(tasks([{ part, prompt: 'P' }]).questions[0].essay);
  assert.deepEqual(['read', 'describe', 'respond', 'opinion'].map(max), [3, 3, 3, 5]);
});

test('an unfinished text survives a reload, per learner, and is no "started" mark', async () => {
  const kept = new Map();
  const storage = {
    getItem: (k) => kept.get(k) ?? null,
    setItem: (k, v) => void kept.set(k, String(v)),
    removeItem: (k) => void kept.delete(k),
    key: (i) => Array.from(kept.keys())[i] ?? null,
    get length() { return kept.size; },
  };
  globalThis.window = { localStorage: storage, addEventListener() {}, dispatchEvent() {} };
  globalThis.localStorage = storage;
  try {
    const { clearDraftText, listDraftAssignmentIds, readDraftText, saveDraftText } = await import('../lib/draft-store.ts');
    saveDraftText('a1', 'Mai', { texts: { 1: 'Dear Sir' } });
    assert.deepEqual(readDraftText('a1', 'mai'), { texts: { 1: 'Dear Sir' } });
    assert.equal(readDraftText('a1', 'Nam'), null);
    assert.equal(readDraftText('a1#practice', 'Mai'), null);
    assert.deepEqual(listDraftAssignmentIds('Mai'), []);
    kept.set('et_writing:a2:mai', '{broken');
    assert.equal(readDraftText('a2', 'Mai'), null);
    clearDraftText('a1', 'Mai');
    assert.equal(readDraftText('a1', 'Mai'), null);
  } finally {
    delete globalThis.window;
    delete globalThis.localStorage;
  }
});

test('editing a writing lesson keeps the id of every task, and a new task gets an unused one', () => {
  const lesson = parseRewriteJson(JSON.stringify({ title: 'W', tasks: [
    { part: 'picture', prompt: 'Look', words: ['a', 'b'] }, { part: 'email', prompt: 'Reply' }, { vi: 'Tôi vui.', answer: 'I am happy.' },
  ] }));
  assert.deepEqual(lesson.questions.map((q) => q.id), [1, 2, 3]);
  const json = JSON.parse(rewriteToJson(lesson));
  json.tasks.shift();
  json.tasks.unshift({ vi: 'Tôi mệt.', answer: 'I am tired.' });
  json.tasks.push({ id: 2, vi: 'Tôi đói.', answer: 'I am hungry.' });
  assert.deepEqual(parseRewriteJson(JSON.stringify(json)).questions.map((q) => q.id), [4, 2, 3, 5]);
});

test('a bracket that is not a lesson word is only a warning, unless no bracket matches', () => {
  const context = (passage) => parseContextJson(JSON.stringify({ title: 'C', passage, words: { happy: 'vui' } }));
  const lesson = context('He feeled [sic] [happy].');
  assert.equal(lesson.keywords.length, 1);
  assert.match(lesson.warnings.join(), /sic/);
  assert.throws(() => context('He [sic].'), /sic/);
});

test('an uploaded picture goes to the task that waits for one', () => {
  const put = (list) => putImage(JSON.stringify({ title: 'W', tasks: list }), '/api/media/a');
  const images = (json) => JSON.parse(json).tasks.map((t) => t.image);
  const sample = putImage(TOEIC_JSON_SAMPLE, '/api/media/a');
  assert.equal(sample.task, 1);
  assert.deepEqual(images(sample.json), ['/api/media/a', undefined, undefined]);
  assert.equal(parseRewriteJson(sample.json).questions[0].essay.image, '/api/media/a');
  assert.deepEqual(images(put([{ prompt: 'a' }, { prompt: 'b' }]).json), ['/api/media/a', undefined]);
  assert.deepEqual(images(put([{ prompt: 'a', image: 'https://x.vn/a.png' }, { prompt: 'b', image: '' }]).json), ['https://x.vn/a.png', '/api/media/a']);
  // A place kept for a picture, then a part that shows one, come before an essay that needs none.
  assert.equal(put([{ part: 'essay', prompt: 'a' }, { part: 'picture', prompt: 'b' }]).task, 2);
  assert.equal(put([{ part: 'task1', prompt: 'a' }, { prompt: 'b', image: IMAGE_PLACEHOLDER }]).task, 2);
  assert.equal(put([{ vi: 'a', answer: 'b' }, { prompt: 'c' }]).task, 2);
});

test('a picture with nowhere to go is refused with a reason', () => {
  const refuse = (text, message) => assert.throws(() => putImage(text, '/api/media/a'), message);
  refuse('', /Hãy dán JSON/);
  refuse('{', /JSON sai cú pháp/);
  refuse(SENTENCES_JSON_SAMPLE, /"tasks"/);
  refuse(JSON.stringify({ title: 'W', tasks: [{ prompt: 'a', image: 'https://x.vn/a.png' }] }), /đã có ảnh/);
});
