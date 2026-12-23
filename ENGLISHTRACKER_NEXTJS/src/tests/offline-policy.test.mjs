import assert from 'node:assert/strict';
import test from 'node:test';
import {
  requiresNetwork,
  isNetworkFailure,
  isServerWaking,
  isOffline,
  getPracticeAvailability,
  OFFLINE_BANNER_TEXT,
  NEEDS_NETWORK_LABEL,
} from '../lib/offline.ts';
import { BffRequestError } from '../lib/api-client.ts';

test('grammar (PDF) and shadowing (speech recognition) need the network', () => {
  assert.equal(requiresNetwork('grammar'), true);
  assert.equal(requiresNetwork('shadowing'), true);
  for (const t of ['vocab_context', 'multiple_choice', 'rewrite_vocab', 'dictation', 'vocabulary', 'repetition']) {
    assert.equal(requiresNetwork(t), false, t);
  }
});

test('network failures are told apart from HTTP errors', () => {
  assert.equal(isNetworkFailure(new TypeError('Failed to fetch')), true);
  assert.equal(isNetworkFailure({ name: 'TimeoutError' }), true);
  assert.equal(isNetworkFailure({ name: 'AbortError' }), true);
  assert.equal(isNetworkFailure(new BffRequestError('x', 500)), false);
  assert.equal(isNetworkFailure(new BffRequestError('x', 401)), false);
  assert.equal(isNetworkFailure(new Error('boom')), false);
});

test('isOffline reads navigator.onLine', () => {
  assert.equal(isOffline(), false);
  Object.defineProperty(globalThis, 'navigator', { value: { onLine: false }, configurable: true });
  assert.equal(isOffline(), true);
  Object.defineProperty(globalThis, 'navigator', { value: { onLine: true }, configurable: true });
  assert.equal(isOffline(), false);
});

test('practice availability and copy', () => {
  assert.equal(getPracticeAvailability('grammar', false), 'needs-network');
  assert.equal(getPracticeAvailability('grammar', true), 'ready');
  assert.equal(getPracticeAvailability('dictation', false), 'ready');
  assert.equal(OFFLINE_BANNER_TEXT, 'Đang offline, kết quả sẽ không được lưu');
  assert.equal(NEEDS_NETWORK_LABEL, 'Cần mạng');
});

test('a waking backend (502/503/504) is recognised, other statuses are not', () => {
  for (const status of [429, 502, 503, 504]) assert.equal(isServerWaking(new BffRequestError('x', status)), true);
  for (const status of [400, 401, 404, 500]) assert.equal(isServerWaking(new BffRequestError('x', status)), false);
  assert.equal(isServerWaking(new TypeError('x')), false);
});
