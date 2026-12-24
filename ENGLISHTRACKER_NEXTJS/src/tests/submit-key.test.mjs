import test from 'node:test';
import assert from 'node:assert/strict';
import { createSubmitKey } from '../lib/submit-key.ts';

const make = () => { let n = 0; return createSubmitKey(() => `k${++n}`); };

test('sending the same answers again uses the same key', () => {
  const key = make();
  assert.equal(key.keyFor([{ questionId: 1, studentAnswer: 'A' }]), 'k1');
  assert.equal(key.keyFor([{ questionId: 1, studentAnswer: 'A' }]), 'k1');
});

test('changed answers and a new attempt get a new key', () => {
  const key = make();
  key.keyFor('a');
  assert.equal(key.keyFor('b'), 'k2', 'the server answers an old key with the old submission');
  key.reset();
  assert.equal(key.keyFor('b'), 'k3');
});
