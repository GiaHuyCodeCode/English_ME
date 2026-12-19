#!/usr/bin/env node
// End-to-end smoke check of the PvP duel against a running backend (Node 22+: built-in WebSocket and fetch).
// Env: BASE_URL (default http://localhost:8080), WS_URL (default ws://localhost:8080),
//      P1_NAME, P1_PIN, P2_NAME, P2_PIN (two student logins).
import assert from 'node:assert/strict';

const BASE = process.env.BASE_URL ?? 'http://localhost:8080';
const WS = process.env.WS_URL ?? 'ws://localhost:8080';
const logins = [
  { name: process.env.P1_NAME, pin: process.env.P1_PIN },
  { name: process.env.P2_NAME, pin: process.env.P2_PIN },
];
if (logins.some((l) => !l.name || !l.pin)) {
  console.error('Set P1_NAME, P1_PIN, P2_NAME and P2_PIN.');
  process.exit(2);
}

const step = (msg) => console.log(`- ${msg}`);

async function api(token, path, method = 'GET', body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${text}`);
  return data;
}

async function login({ name, pin }) {
  const r = await api(null, '/api/v1/auth/login', 'POST', { role: 'student', studentName: name, passwordOrPin: pin });
  return { token: r.token, studentId: r.user.studentId };
}

function client(label, ticket) {
  const ws = new WebSocket(`${WS}/ws/pvp?ticket=${encodeURIComponent(ticket)}`);
  const log = [];
  const waiters = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(String(ev.data));
    if (msg.type === 'pong') return;
    log.push(msg);
    for (const w of [...waiters]) if (w.test(msg)) { waiters.splice(waiters.indexOf(w), 1); w.resolve(msg); }
  };
  const open = new Promise((res, rej) => { ws.onopen = res; ws.onerror = () => rej(new Error(`${label}: socket error`)); });
  const waitFor = (type, within = 5000, pred = () => true) => {
    const seen = log.find((m) => m.type === type && pred(m));
    if (seen) return Promise.resolve(seen);
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const i = waiters.indexOf(w);
        if (i >= 0) waiters.splice(i, 1);
        reject(new Error(`${label}: no ${type} within ${within} ms`));
      }, within);
      const w = { test: (m) => m.type === type && pred(m), resolve: (m) => { clearTimeout(timer); resolve(m); } };
      waiters.push(w);
    });
  };
  return { ws, log, open, waitFor, send: (type, data = {}) => ws.send(JSON.stringify({ type, data })) };
}

const [a, b] = await Promise.all(logins.map(login));
step('both students logged in');

const room = await api(a.token, '/api/v1/pvp/rooms', 'POST', { visibility: 'PRIVATE', assignmentIds: [], all: true, themeId: 'dojo' });
await api(b.token, '/api/v1/pvp/rooms/join', 'POST', { code: room.code });
step(`room ${room.code} created and joined`);

const [ta, tb] = await Promise.all([a, b].map((s) => api(s.token, '/api/v1/pvp/ticket', 'POST', {})));
const ca = client('A', ta.ticket);
const cb = client('B', tb.ticket);
await Promise.all([ca.open, cb.open]);
step('both sockets open');

await Promise.all([ca.waitFor('room'), cb.waitFor('room')]);
for (const c of [ca, cb]) { c.send('ready', { ready: true }); }
await Promise.all([ca.waitFor('countdown'), cb.waitFor('countdown')]);
const [qa, qb] = await Promise.all([ca.waitFor('question_start'), cb.waitFor('question_start')]);
assert.equal(qa.data.questionId, qb.data.questionId, 'both clients see the same question');
const [ha] = await Promise.all([ca.waitFor('hint'), cb.waitFor('hint')]);
assert.equal(ha.data.tier, 0, 'the first hint is tier 0');
step('room, countdown, question_start and first hint received by both');

ca.send('answer', { questionId: qa.data.questionId, text: 'definitely-not-the-word' });
const rej = await ca.waitFor('answer_rejected');
assert.equal(rej.data.reason, 'WRONG');
await new Promise((r) => setTimeout(r, 500));
assert.equal(cb.log.some((m) => m.type === 'answer_rejected'), false, 'only the sender is told about a wrong answer');
step('wrong answer rejected for the sender only');

step("waiting 30 s for the question to time out…");
const [ra, rb] = await Promise.all([
  ca.waitFor('question_result', 40000, (m) => m.data.questionId === qa.data.questionId),
  cb.waitFor('question_result', 40000, (m) => m.data.questionId === qa.data.questionId),
]);
assert.equal(ra.data.winnerId, null);
assert.equal(rb.data.winnerId, null);
step('timeout produced question_result with no winner for both');

ca.ws.close(); cb.ws.close();
await api(a.token, '/api/v1/pvp/rooms/current', 'DELETE').catch(() => undefined);
await api(b.token, '/api/v1/pvp/rooms/current', 'DELETE').catch(() => undefined);
console.log('PvP smoke check passed');
process.exit(0);
