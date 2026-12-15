import assert from 'node:assert/strict';
import test from 'node:test';
import { initialStarState, advanceStar } from '../lib/hero-progress.ts';

function run(perm, answers) {
  let s = initialStarState(perm);
  for (const a of answers) s = advanceStar(s, a, perm);
  return s;
}
const right = (n) => Array(n).fill(true);

test('a one-star hero climbs a star at streak 5, 10 and 15', () => {
  assert.equal(run(1, right(4)).star, 1);
  assert.equal(run(1, right(5)).star, 2);
  assert.equal(run(1, right(10)).star, 3);
  assert.equal(run(1, right(15)).star, 4);
});

test('a two-star hero reaches four stars by streak 10, a three-star by streak 5', () => {
  assert.equal(run(2, right(5)).star, 3);
  assert.equal(run(2, right(10)).star, 4);
  assert.equal(run(3, right(5)).star, 4);
});

test('a four-star hero starts at four stars and stays there', () => {
  assert.equal(initialStarState(4).star, 4);
  assert.equal(run(4, right(15)).star, 4);
});

test('streak 20 awakens the hero', () => {
  assert.equal(run(1, right(19)).awakened, false);
  const s = run(1, right(20));
  assert.equal(s.awakened, true);
  assert.equal(s.star, 4);
  assert.equal(s.streak, 20);
});

test('a wrong answer first removes Awakened and keeps the stars', () => {
  const s = run(1, [...right(20), false]);
  assert.equal(s.awakened, false);
  assert.equal(s.star, 4);
  assert.equal(s.streak, 0);
});

test('a wrong answer drops one star but never below the permanent star', () => {
  let s = run(2, right(10));
  assert.equal(s.star, 4);
  s = advanceStar(s, false, 2);
  assert.equal(s.star, 3);
  s = advanceStar(s, false, 2);
  assert.equal(s.star, 2);
  s = advanceStar(s, false, 2);
  assert.equal(s.star, 2);
});

test('the streak restarts at zero after a wrong answer and milestones count again', () => {
  // 1★ hero: 5 right → 2★, wrong → back to 1★, 5 right → 2★ again
  let s = run(1, [...right(5), false]);
  assert.equal(s.star, 1);
  assert.equal(s.streak, 0);
  s = advanceStar(advanceStar(advanceStar(advanceStar(advanceStar(s, true, 1), true, 1), true, 1), true, 1), true, 1);
  assert.equal(s.streak, 5);
  assert.equal(s.star, 2);
});
