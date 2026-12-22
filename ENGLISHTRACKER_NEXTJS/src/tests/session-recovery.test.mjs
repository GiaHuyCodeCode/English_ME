import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import ts from 'typescript';

function sessionStore(fetch) {
  const values = new Map();
  const context = {
    fetch, Headers, FormData, AbortSignal, window: {},
    // Retry back-off runs instantly in tests.
    setTimeout: (fn) => setTimeout(fn, 0),
    localStorage: {
      getItem: key => values.get(key) ?? null,
      setItem: (key, value) => values.set(key, value),
      removeItem: key => values.delete(key),
    },
  };
  function load(file, dependencies = {}) {
    const source = readFileSync(new URL(`../lib/${file}.ts`, import.meta.url), 'utf8');
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    });
    const exports = {};
    runInNewContext(outputText, { ...context, exports, require: name => dependencies[name] || {} });
    return exports;
  }
  const offline = load('offline');
  return load('local-store', { './api-client': load('api-client', { './offline': offline }), './offline': offline, './gacha/store': { resetGachaState() {}, applyBootstrapConfig() {} } });
}

test('backend failure preserves session and a subsequent retry recovers', async () => {
  let available = false;
  const student = { username: 'An', role: 'student', studentId: 'a' };
  const store = sessionStore(async () => available
    ? Response.json({ user: student })
    : Response.json({ message: 'Backend unavailable' }, { status: 502 }));
  store.setLocalSessionMirror(student);
  // A waking backend must not kick a signed-in student out of the page: keep the on-device session.
  assert.equal((await store.fetchSessionUser()).username, 'An');
  assert.equal(store.getCurrentUser().username, 'An');
  available = true;
  assert.equal((await store.fetchSessionUser(true)).studentId, 'a');
});

test('only an expired or absent authentication response clears session', async () => {
  const store = sessionStore(async () => Response.json({ message: 'Unauthorized' }, { status: 401 }));
  store.setLocalSessionMirror({ username: 'An', role: 'student' });
  assert.equal(await store.fetchSessionUser(), null);
  assert.equal(store.getCurrentUser(), null);
});

test('network failure keeps the local session and returns it so practice works offline', async () => {
  const store = sessionStore(async () => { throw new TypeError('Failed to fetch'); });
  store.setLocalSessionMirror({ username: 'An', role: 'student' });
  assert.equal((await store.fetchSessionUser()).username, 'An');
  assert.equal(store.getCurrentUser().username, 'An');
});

test('a rate-limited host (429) never locks a signed-in student out', async () => {
  let calls = 0;
  const store = sessionStore(async () => { calls++; return new Response('Too Many Requests', { status: 429 }); });
  store.setLocalSessionMirror({ username: 'An', role: 'student' });
  assert.equal((await store.fetchSessionUser()).username, 'An');
  assert.equal(store.getCurrentUser().username, 'An');
  assert.equal(calls, 3);
});
