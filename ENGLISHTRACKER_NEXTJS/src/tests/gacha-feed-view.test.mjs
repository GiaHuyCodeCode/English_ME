import assert from 'node:assert/strict';
import test from 'node:test';
import { feedMessage, frameRing, profileByName, nextFeedItem } from '../lib/gacha/feed-view.ts';

test('feed lines name the student, the hero and what happened', () => {
  assert.match(feedMessage({ studentName: 'Nhi', heroId: 'zoro', kind: 'LEGENDARY', at: 'x' }, 'Roronoa Zoro'), /Nhi.*Roronoa Zoro.*Legendary/);
  assert.match(feedMessage({ studentName: 'Nhi', heroId: 'zoro', kind: 'STAR4', at: 'x' }, 'Roronoa Zoro'), /Hình thái IV/);
});

test('frames map to a ring and none maps to no ring', () => {
  assert.equal(frameRing('none'), '');
  assert.notEqual(frameRing('gold'), frameRing('bronze'));
});

test('profiles are looked up by student name and a stranger gets none', () => {
  const m = profileByName([{ studentId: '1', studentName: 'Uyên', title: 'Legend Hunter', frame: 'gold' }]);
  assert.equal(m.get('Uyên').title, 'Legend Hunter');
  assert.equal(m.get('Ai đó'), undefined);
});

test('the toast skips events about the viewer themself', () => {
  const ev = [{ studentName: 'Me', heroId: 'a', kind: 'STAR4', at: '1' }, { studentName: 'Other', heroId: 'b', kind: 'STAR4', at: '2' }];
  assert.equal(nextFeedItem(ev, 'Me', 0).studentName, 'Other');
  assert.equal(nextFeedItem([ev[0]], 'Me', 0), null);
});
