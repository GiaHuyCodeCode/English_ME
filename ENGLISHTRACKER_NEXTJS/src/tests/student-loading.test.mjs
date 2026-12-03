import assert from 'node:assert/strict';
import test from 'node:test';
import { loadPublicStudents, STUDENT_LOAD_ATTEMPTS, STUDENT_LOAD_TIMEOUT_MS } from '../lib/load-public-students.ts';

test('progress advances only after successful response and validated data', async (t) => {
  let respond;
  t.mock.method(globalThis, 'fetch', () => new Promise(resolve => { respond = resolve; }));
  const progress = [];
  const loading = loadPublicStudents(new AbortController().signal, value => progress.push(value.completed));
  assert.deepEqual(progress, [0]);
  respond(Response.json([{ id: 'a', name: 'An' }]));
  assert.equal((await loading)[0].name, 'An');
  assert.deepEqual(progress, [0, 1, 2]);
});

test('a malformed response is an error, never a successful empty classroom', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ unexpected: true }));
  const progress = [];
  await assert.rejects(loadPublicStudents(new AbortController().signal, value => progress.push(value.completed)), /không đúng định dạng/);
  assert.deepEqual(progress, [0, 1]);
});

test('a transient gateway error retries the GET and recovers', async (t) => {
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => ++calls === 1
    ? Response.json({ message: 'Backend unavailable' }, { status: 502 })
    : Response.json([]));
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const progress = [];
  const loading = loadPublicStudents(new AbortController().signal, value => progress.push(value));
  await new Promise(resolve => setImmediate(resolve));
  t.mock.timers.tick(2_000);
  assert.deepEqual(await loading, []);
  assert.equal(calls, 2);
  assert.equal(progress.at(-1).completed, 2);
  assert.equal(progress.at(-1).attempt, 2);
});

test('persistent failure stops after STUDENT_LOAD_ATTEMPTS; permanent HTTP errors do not retry', async (t) => {
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => { calls++; return new Response('Unavailable', { status: 504 }); });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const loading = assert.rejects(loadPublicStudents(new AbortController().signal, () => {}), /HTTP 504/);
  for (let i = 1; i < STUDENT_LOAD_ATTEMPTS; i++) {
    await new Promise(resolve => setImmediate(resolve));
    t.mock.timers.tick(2_000);
  }
  await loading;
  assert.equal(calls, STUDENT_LOAD_ATTEMPTS);
  calls = 0;
  t.mock.method(globalThis, 'fetch', async () => { calls++; return Response.json({}, { status: 403 }); });
  await assert.rejects(loadPublicStudents(new AbortController().signal, () => {}), /HTTP 403/);
  assert.equal(calls, 1);
});

test('navigation abort cancels loading without retrying', async (t) => {
  const controller = new AbortController();
  let calls = 0;
  t.mock.method(globalThis, 'fetch', (_url, { signal }) => {
    calls++;
    return new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
  });
  const loading = loadPublicStudents(controller.signal, () => {});
  controller.abort();
  await assert.rejects(loading, { name: 'AbortError' });
  assert.equal(calls, 1);
});

test('a stalled request is aborted at its deadline and can recover on retry', async (t) => {
  let calls = 0;
  t.mock.method(globalThis, 'fetch', (_url, { signal }) => {
    if (++calls > 1) return Promise.resolve(Response.json([]));
    return new Promise((_resolve, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
  });
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const loading = loadPublicStudents(new AbortController().signal, () => {});
  t.mock.timers.tick(STUDENT_LOAD_TIMEOUT_MS);
  await new Promise(resolve => setImmediate(resolve));
  t.mock.timers.tick(2_000);
  assert.deepEqual(await loading, []);
  assert.equal(calls, 2);
});
