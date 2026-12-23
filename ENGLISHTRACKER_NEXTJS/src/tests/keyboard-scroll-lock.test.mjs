import test from 'node:test';
import assert from 'node:assert/strict';
import { lockPageScroll } from '../lib/keyboard-scroll-lock.ts';

function fakeDoc() {
  const listeners = {};
  return {
    documentElement: { style: { overflow: '', overscrollBehavior: '' } },
    body: { style: { overflow: 'auto' } },
    addEventListener: (type, fn, options) => { listeners[type] = { fn, options }; },
    removeEventListener: (type) => { delete listeners[type]; },
    listeners,
  };
}

const swipe = (doc, target, fingers = 1) => {
  let prevented = false;
  doc.listeners.touchmove.fn({ target, touches: { length: fingers }, cancelable: true, preventDefault: () => { prevented = true; } });
  return prevented;
};

const panel = (scrollHeight, clientHeight) => {
  const el = { scrollHeight, clientHeight };
  el.contains = (node) => node === el;
  return { el };
};

test('locks the page while pinned and puts every style back afterwards', () => {
  const doc = fakeDoc();
  const unlock = lockPageScroll(doc, () => null);
  assert.equal(doc.documentElement.style.overflow, 'hidden');
  assert.equal(doc.documentElement.style.overscrollBehavior, 'none');
  assert.equal(doc.body.style.overflow, 'hidden');
  assert.equal(doc.listeners.touchmove.options.passive, false);
  unlock();
  assert.equal(doc.documentElement.style.overflow, '');
  assert.equal(doc.body.style.overflow, 'auto');
  assert.equal(doc.listeners.touchmove, undefined);
});

test('a swipe cannot drag the page, but an overflowing controls panel and a pinch still work', () => {
  const doc = fakeDoc();
  const full = panel(400, 200);
  lockPageScroll(doc, () => full.el);
  assert.equal(swipe(doc, {}), true);
  assert.equal(swipe(doc, full.el), false);
  assert.equal(swipe(doc, {}, 2), false);
});

test('a controls panel with nothing to scroll does not pass the swipe to the page', () => {
  const doc = fakeDoc();
  const short = panel(200, 200);
  lockPageScroll(doc, () => short.el);
  assert.equal(swipe(doc, short.el), true);
});
