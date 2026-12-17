import assert from 'node:assert/strict';
import test from 'node:test';
import { buildTimeline, timelineEnd } from '../components/gacha/opening/timeline.ts';
import { LID_POP_AT } from '../components/gacha/opening/audio.ts';

const base = { legendary: false, isNew: true, starBefore: 1, starAfter: 1, pityHit: false };
const kinds = (t) => t.map((s) => s.kind);

test('a new regular hero has four fact beats, no MP surge, 25 to 30 seconds', () => {
  const t = buildTimeline(base);
  assert.equal(kinds(t).filter((k) => k === 'fact').length, 4);
  assert.deepEqual(t.filter((s) => s.kind === 'fact').map((s) => s.factIndex), [0, 1, 2, 3]);
  assert.ok(!kinds(t).includes('mpSurge'));
  const end = timelineEnd(t);
  assert.ok(end >= 25 && end <= 30, `end ${end}`);
});

test('a legendary hero gets two extra beats and runs 32 to 38 seconds', () => {
  const t = buildTimeline({ ...base, legendary: true });
  assert.equal(kinds(t).filter((k) => k === 'legendaryExtra').length, 2);
  const end = timelineEnd(t);
  assert.ok(end >= 32 && end <= 38, `end ${end}`);
});

test('a duplicate shows the MP surge after the banner; crossing a star adds the ceremony right after', () => {
  const dup = kinds(buildTimeline({ ...base, isNew: false }));
  assert.ok(dup.indexOf('mpSurge') > dup.indexOf('banner'));
  assert.ok(!dup.includes('starUp'));
  const up = kinds(buildTimeline({ ...base, isNew: false, starAfter: 2 }));
  assert.equal(up.indexOf('starUp'), up.indexOf('mpSurge') + 1);
});

test('beats start in order and only the leaking light overlaps another beat', () => {
  for (const r of [base, { ...base, legendary: true }, { ...base, isNew: false, starAfter: 2 }]) {
    const t = buildTimeline(r);
    for (let i = 1; i < t.length; i++) assert.ok(t[i].at >= t[i - 1].at, 'at ascends');
    const solid = t.filter((s) => s.kind !== 'leak');
    for (let i = 1; i < solid.length; i++) {
      assert.ok(solid[i].at + 1e-9 >= solid[i - 1].at + solid[i - 1].dur, `${solid[i].kind} overlaps ${solid[i - 1].kind}`);
    }
  }
});

test('the scene always starts with tearing and no timeline beat is individually skippable', () => {
  const t = buildTimeline({ ...base, legendary: true, pityHit: true });
  assert.equal(t[0].kind, 'tear');
  assert.ok(t.every((s) => s.skippable === undefined || s.skippable === false));
  assert.equal(t.at(-1).kind, 'toChest');
});

test('the hero is revealed on the flip beat and the stats banner follows; no ultimate is cast', () => {
  const k = kinds(buildTimeline(base));
  assert.equal(k.indexOf('banner'), k.indexOf('flip') + 1);
  assert.ok(!k.includes('perform') && !k.includes('domain'));
});

test('a final show plays after the banner (and after any MP surge or star-up), right before the chest button', () => {
  for (const r of [base, { ...base, isNew: false, starAfter: 2 }]) {
    const k = kinds(buildTimeline(r));
    assert.equal(k.at(-2), 'finale');
    assert.ok(k.indexOf('finale') > k.indexOf('banner'));
    assert.ok(buildTimeline(r).find((s) => s.kind === 'finale').dur >= 4);
  }
});

test('a new regular hero uses asymmetric fact beat durations [2.5, 1.8, 2.4, 2.1]', () => {
  const facts = buildTimeline(base).filter((s) => s.kind === 'fact');
  assert.deepEqual(
    facts.map((s) => s.dur),
    [2.5, 1.8, 2.4, 2.1],
  );
  assert.ok(facts[0].dur > facts[1].dur);
  assert.ok(facts[2].dur > facts[1].dur);
});

test('a duplicate hero keeps 4 unskippable facts, lid pop room, >=4s finale, and runs >2s faster than a new hero', () => {
  const dup = buildTimeline({ ...base, isNew: false });
  const facts = dup.filter((s) => s.kind === 'fact');
  assert.deepEqual(
    facts.map((s) => s.factIndex),
    [0, 1, 2, 3],
  );
  assert.ok(dup.every((s) => s.skippable === false));
  const tear = dup.find((s) => s.kind === 'tear');
  assert.ok(tear && tear.dur > LID_POP_AT, `tear.dur (${tear?.dur}) > LID_POP_AT (${LID_POP_AT})`);
  const finale = dup.find((s) => s.kind === 'finale');
  assert.ok(finale && finale.dur >= 4, `finale.dur (${finale?.dur}) >= 4`);
  assert.ok(
    timelineEnd(dup) < timelineEnd(buildTimeline(base)) - 2,
    `dup end ${timelineEnd(dup)} < new end ${timelineEnd(buildTimeline(base))} - 2`,
  );
});

test('a card spins after the last fact and before the stage (a turn longer for a legendary)', () => {
  for (const r of [base, { ...base, legendary: true }]) {
    const t = buildTimeline(r);
    const k = kinds(t);
    assert.equal(k.indexOf('cardSpin'), k.indexOf('flip') - 1);
    assert.ok(k.lastIndexOf('fact') < k.indexOf('cardSpin'));
  }
  const dur = (r) => buildTimeline(r).find((s) => s.kind === 'cardSpin').dur;
  assert.ok(dur({ ...base, legendary: true }) > dur(base));
});
