import assert from 'node:assert/strict';
import test from 'node:test';
import { FORMS, formOf, formLabel } from '../lib/gacha/forms.ts';

test('four forms with distinct colours, none of them bronze', () => {
  assert.equal(FORMS.length, 4);
  assert.equal(new Set(FORMS.map((f) => f.main)).size, 4);
  assert.deepEqual(FORMS.map((f) => f.roman), ['I', 'II', 'III', 'IV']);
  for (const f of FORMS) assert.notEqual(f.main.toLowerCase(), '#b0793c');
});

test('formOf clamps to 1..4 and formLabel reads as a form, not a star rating', () => {
  assert.equal(formOf(0).n, 1);
  assert.equal(formOf(9).n, 4);
  assert.equal(formLabel(1), 'Hình thái I · Thức tỉnh');
  assert.ok(!/[★]|sao/.test(formLabel(3)));
});
