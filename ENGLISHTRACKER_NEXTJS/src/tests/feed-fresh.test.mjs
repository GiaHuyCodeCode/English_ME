import test from 'node:test';
import assert from 'node:assert/strict';
import { freshFeedEvents, feedKey, FEED_FRESH_MS } from '../lib/gacha/feed-view.ts';

const now = Date.parse('2026-03-02T05:00:00Z');
const ev = (min, who = 'An') => ({ studentName: who, heroId: 'nine_tails', kind: 'LEGENDARY', at: new Date(now - min * 60000).toISOString() });

test('only pulls from the last 15 minutes are news', () => {
  const out = freshFeedEvents([ev(1), ev(14), ev(16), ev(600)], now, new Set());
  assert.equal(out.length, 2);
  assert.equal(FEED_FRESH_MS, 15 * 60 * 1000);
});

test('a closed or already shown pull never returns', () => {
  const a = ev(2, 'An');
  const b = ev(3, 'Binh');
  assert.deepEqual(freshFeedEvents([a, b], now, new Set([feedKey(a)])), [b]);
});
