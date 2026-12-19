import assert from 'node:assert/strict';
import test from 'node:test';
import { toArenaProps } from '../lib/pvp/arena-props.ts';
import { initialPvpState } from '../lib/pvp/reducer.ts';

const ME = 'me';
const OP = 'op';

const players = [
  { studentId: ME, name: 'Mai', avatar: null, heroId: 'azure_blade', ready: true, connected: true },
  { studentId: OP, name: 'Nam', avatar: 'a', heroId: 'flame_pillar', ready: true, connected: true },
];
const room = { code: 'K7QX', status: 'IN_MATCH', hostId: ME, visibility: 'PUBLIC', themeId: 'dojo', source: { all: true, assignmentIds: [] }, players };
const view = (over = {}) => ({ ...initialPvpState, room, phase: 'between', hp: { [ME]: 100, [OP]: 100 }, ...over });
const result = (over = {}) => ({ questionId: 'q1', winnerId: ME, tier: 0, damage: 30, ulti: false, answer: 'x', hp: {}, streak: {}, seq: 1, at: 10_000, ...over });
const question = { questionId: 'q2', index: 1, timeoutMs: 30000, startedAt: 0, hints: [] };

test('no arena until both players are in the room', () => {
  assert.equal(toArenaProps(view({ room: { ...room, players: [players[0]] } }), ME, 0), null);
  assert.equal(toArenaProps(view({ room: null }), ME, 0), null);
});

test('an open question is the typing phase', () => {
  assert.equal(toArenaProps(view({ phase: 'question', question }), ME, 0).phase, 'typing');
});

test('the viewer winning shows first-correct for 1200 ms, then falls back', () => {
  const v = view({ lastResult: result(), resultSeq: 1, phase: 'question', question });
  assert.equal(toArenaProps(v, ME, 10_500).phase, 'first-correct');
  assert.equal(toArenaProps(v, ME, 11_300).phase, 'typing');
  assert.equal(toArenaProps(view({ lastResult: result() }), ME, 11_300).phase, 'idle');
});

test('a wrong-answer lockout shows the wrong phase', () => {
  assert.equal(toArenaProps(view({ phase: 'question', question, lockUntil: 5000 }), ME, 4000).phase, 'wrong');
  assert.equal(toArenaProps(view({ phase: 'question', question, lockUntil: 5000 }), ME, 5000).phase, 'typing');
});

test('wins drive progress and the opponent attack sequence', () => {
  const p = toArenaProps(view({ wins: { [ME]: 2, [OP]: 3 }, streak: { [ME]: 1, [OP]: 0 } }), ME, 0);
  assert.equal(p.completed, 2);
  assert.equal(p.total, 20);
  assert.equal(p.streak, 1);
  assert.equal(p.ghostOpponent.completed, 3);
  assert.equal(p.ghostOpponent.attackSeq, 3);
  assert.equal(p.ghostOpponent.forceAttackFx, true);
});

test('heroes map to warrior ids and the opponent keeps their name', () => {
  const p = toArenaProps(view(), ME, 0);
  assert.equal(p.selfWarriorId, 'azure_blade');
  assert.equal(p.ghostOpponent.warriorId, 'flame_pillar');
  assert.equal(p.ghostOpponent.studentId, OP);
  assert.equal(p.ghostOpponent.name, 'Nam');
});

test('ultimate marks whose ultimate it was, and is null otherwise', () => {
  assert.equal(toArenaProps(view({ lastResult: result({ ulti: true }) }), ME, 0).ultimate, 'self');
  assert.equal(toArenaProps(view({ lastResult: result({ ulti: true, winnerId: OP }) }), ME, 0).ultimate, 'opponent');
  assert.equal(toArenaProps(view({ lastResult: result({ ulti: false }) }), ME, 0).ultimate, null);
  assert.equal(toArenaProps(view(), ME, 0).ultimate, null);
});

test('the event key changes with every result and question', () => {
  const a = toArenaProps(view({ lastResult: result({ seq: 1 }) }), ME, 0).eventKey;
  const b = toArenaProps(view({ lastResult: result({ seq: 2 }) }), ME, 0).eventKey;
  assert.notEqual(a, b);
});

test('an opponent hero id that is not a known warrior is ignored instead of reaching the scene', () => {
  const odd = { ...room, players: [players[0], { ...players[1], heroId: '<img src=x onerror=alert(1)>' }] };
  const p = toArenaProps(view({ room: odd }), ME, 0);
  assert.equal(p.ghostOpponent.warriorId, undefined);
});

import { resultHoldMs } from '../lib/pvp/arena-props.ts';

test('the arena stays up longer after a finishing ultimate than after a normal finishing blow', () => {
  assert.equal(resultHoldMs(null), 0);
  assert.equal(resultHoldMs(result({ winnerId: null })), 0);
  assert.ok(resultHoldMs(result({ ulti: true })) > resultHoldMs(result({ ulti: false })));
  assert.ok(resultHoldMs(result({ ulti: false })) > 0);
});
