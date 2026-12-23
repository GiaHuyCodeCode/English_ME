import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyProbe, waitForBackend } from '../lib/backend-wake.ts';

test('an answer of any kind below 500 means the backend is up, 502 to 504 and failures mean it is still waking', () => {
  assert.equal(classifyProbe({ status: 200 }), 'up');
  assert.equal(classifyProbe({ status: 401 }), 'up');
  assert.equal(classifyProbe({ status: 404 }), 'up');
  for (const status of [500, 502, 503, 504]) assert.equal(classifyProbe({ status }), 'waking');
  assert.equal(classifyProbe({ error: new TypeError('Failed to fetch') }), 'waking');
});

test('waitForBackend keeps probing until the backend answers and then stops', async () => {
  const answers = ['waking', 'waking', 'up'];
  const slept = [];
  let calls = 0;
  const result = await waitForBackend({ probe: async () => answers[calls++], sleep: async (ms) => { slept.push(ms); }, delayMs: 2000 });
  assert.equal(result, 'up');
  assert.equal(calls, 3);
  assert.deepEqual(slept, [2000, 2000]);
});

test('waitForBackend gives up quietly when cancelled', async () => {
  let cancelled = false;
  let calls = 0;
  const result = await waitForBackend({
    probe: async () => { calls++; cancelled = true; return 'waking'; },
    sleep: async () => undefined,
    isCancelled: () => cancelled,
  });
  assert.equal(result, 'cancelled');
  assert.equal(calls, 1);
});

test('waitForBackend does not wait at all when the device is offline', async () => {
  const result = await waitForBackend({ probe: async () => { throw new Error('should not probe'); }, sleep: async () => undefined, isOffline: () => true });
  assert.equal(result, 'offline');
});

test('429 from the host is not an awake backend, and probing slows down instead of feeding the limit', async () => {
  assert.equal(classifyProbe({ status: 429 }), 'limited');
  const answers = ['limited', 'limited', 'limited', 'limited', 'waking', 'up'];
  const slept = [];
  let calls = 0;
  const result = await waitForBackend({ probe: async () => answers[calls++], sleep: async (ms) => { slept.push(ms); }, delayMs: 2000 });
  assert.equal(result, 'up');
  assert.deepEqual(slept, [4000, 8000, 15000, 15000, 2000]);
});
