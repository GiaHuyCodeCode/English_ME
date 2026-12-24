import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Field, Input, Select, Textarea } from '../components/ui/input.tsx';
import * as exercise from '../components/exercises/MultipleChoiceExercise.tsx';

const field = (props, ...children) => renderToStaticMarkup(h(Field, { label: 'Tên', ...props }, ...children));
const ids = (html) => [html.match(/ for="([^"]+)"/)?.[1], ...Array.from(html.matchAll(/ id="([^"]+)"/g), (m) => m[1])];

test('a label is tied to its only control', () => {
  for (const control of [Input, Select, Textarea, 'input', 'select', 'textarea']) {
    const [target, id] = ids(field({}, h(control, { readOnly: true })));
    assert.ok(id, String(control.displayName ?? control));
    assert.equal(target, id);
  }
  const two = renderToStaticMarkup(h('div', null, h(Field, { label: 'a' }, h(Input)), h(Field, { label: 'b' }, h(Input))));
  assert.equal(new Set(Array.from(two.matchAll(/ id="([^"]+)"/g), (m) => m[1])).size, 2);
});

test('ids chosen by the caller win, and other children are left alone', () => {
  assert.deepEqual(ids(field({ htmlFor: 'x' }, h(Input, { id: 'x' }))), ['x', 'x']);
  assert.deepEqual(ids(field({}, h(Input, { id: 'own' }))), ['own', 'own']);
  assert.deepEqual(ids(field({}, h('div', null, h(Input)))), [undefined]);
  assert.deepEqual(ids(field({}, h(Input), h(Input))), [undefined]);
});

const options = ['One', 'Two', 'Three', 'Four', 'Five', 'Six'];
const quiz = (props, question = {}) =>
  renderToStaticMarkup(h(exercise.MultipleChoiceExercise, { questions: [{ id: 1, question: 'Q', options, answer: 'C', explanation: '', ...question }], onSubmit() {}, hideSidebar: true, ...props }));

test('more than five options become a list box, five or fewer stay buttons', () => {
  const long = quiz();
  assert.match(long, /<select[^>]*aria-label="Trả lời câu 1"/);
  assert.match(long, /<option value="F">F\. Six<\/option>/);
  assert.ok(long.includes('1-6 / A-F'));
  assert.equal(long.match(/aria-pressed/g), null);
  const short = quiz({}, { options: options.slice(0, 5) });
  assert.ok(!short.includes('<select') && short.match(/aria-pressed/g).length === 5);
});

test('the review of a long question names the given and the right answer', () => {
  const review = (studentAnswer, props) => quiz({ result: [{ questionId: 1, studentAnswer, isCorrect: false }], ...props });
  assert.match(review('B'), /Em trả lời:.*B\. Two.*Đáp án đúng:.*C\. Three/);
  assert.match(review(''), /\(bỏ trống\)/);
  assert.ok(!review('B', { hideStudentAnswer: true }).includes('Em trả lời'));
});

test('keys do nothing while typing or on the card that was just checked', () => {
  const off = (tagName, id = '') => exercise.shortcutsOff({ tagName, id });
  assert.deepEqual([off('INPUT'), off('SELECT'), off('DIV', 'mc-question-0'), off('BODY'), off('BUTTON'), exercise.shortcutsOff(null)], [true, true, true, false, false, false]);
  assert.match(quiz(), /id="mc-question-0"/);
});
