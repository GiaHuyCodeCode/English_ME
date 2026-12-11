import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const { chooseStrategy, CACHE_NAME } = createRequire(import.meta.url)('../../public/sw.js');
const req = (url, method = 'GET', mode = 'no-cors') => ({ url: `https://app.test${url}`, method, mode });

test('api and non-GET are never cached', () => {
  assert.equal(chooseStrategy(req('/api/bootstrap')), 'bypass');
  assert.equal(chooseStrategy(req('/api/media/a.mp3')), 'bypass');
  assert.equal(chooseStrategy(req('/student/x', 'POST', 'navigate')), 'bypass');
});

test('static assets are cache-first', () => {
  assert.equal(chooseStrategy(req('/_next/static/chunks/a.js')), 'cache-first');
  assert.equal(chooseStrategy(req('/sprites/hero.png')), 'cache-first');
});

test('student navigations are network-first, teacher is not touched', () => {
  assert.equal(chooseStrategy(req('/student/assignments/1?practice=true', 'GET', 'navigate')), 'network-first');
  assert.equal(chooseStrategy(req('/', 'GET', 'navigate')), 'network-first');
  assert.equal(chooseStrategy(req('/teacher', 'GET', 'navigate')), 'bypass');
});

test('cache name is versioned', () => assert.equal(CACHE_NAME, 'et-offline-v1'));

test('warm requests (header x-et-warm) are routed to the warm strategy', async () => {
  const { chooseStrategy: choose } = createRequire(import.meta.url)('../../public/sw.js');
  const warm = { url: 'https://app.test/student/assignments/7?practice=true', method: 'GET', mode: 'cors', headers: new Headers({ 'x-et-warm': '1' }) };
  assert.equal(choose(warm), 'warm');
  assert.equal(choose({ ...warm, url: 'https://app.test/api/bootstrap' }), 'bypass');
});

test('asset urls are extracted from page html', () => {
  const { extractAssetUrls } = createRequire(import.meta.url)('../../public/sw.js');
  const html = '<script src="/_next/static/chunks/a-1.js" async></script><link href="/_next/static/css/b.css" rel="stylesheet">' +
    '<script src="/_next/static/chunks/a-1.js"></script>self.__next_f.push(["/_next/static/chunks/c.js"])';
  assert.deepEqual(extractAssetUrls(html).sort(), ['/_next/static/chunks/a-1.js', '/_next/static/chunks/c.js', '/_next/static/css/b.css']);
});
