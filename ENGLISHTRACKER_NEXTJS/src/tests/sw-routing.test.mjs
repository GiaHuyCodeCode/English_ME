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

test('cache name is versioned', () => assert.equal(CACHE_NAME, 'et-offline-v2'));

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

test('lazy chunks are read from the webpack runtime chunk-url function', async () => {
  const { extractLazyChunkUrls, extractRuntimeUrl } = await import('../../public/sw.js');
  const runtime = 'b.u=function(e){return 6666===e?"static/chunks/6666-7bf5.js":"static/chunks/"+e+"."+({871:"6f83b2e8",5173:"6360cdaf"})[e]+".js"},b.miniCssF=function(e){return"x"}';
  assert.deepEqual(extractLazyChunkUrls(runtime), [
    '/_next/static/chunks/6666-7bf5.js',
    '/_next/static/chunks/871.6f83b2e8.js',
    '/_next/static/chunks/5173.6360cdaf.js',
  ]);
  assert.deepEqual(extractLazyChunkUrls('nothing here'), []);
  assert.equal(extractRuntimeUrl('<script src="/_next/static/chunks/webpack-9006ca.js" async>'), '/_next/static/chunks/webpack-9006ca.js');
});

// Next.js output: some chunk ids have a name instead of their number, and lazy blocks also have their own CSS.
test('lazy chunks cover named chunks and lazy CSS', async () => {
  const { extractLazyChunkUrls } = await import('../../public/sw.js');
  const runtime = 'p.u=function(e){return 4702===e?"static/chunks/4702.e9e4.js":"static/chunks/"+(({5870:"bd904a5c"})[e]||e)+"-"+({3019:"a5f3",5870:"ab64"})[e]+".js"},' +
    'p.miniCssF=function(e){return"static/css/"+({1947:"3de8",4702:"ee28"})[e]+".css"},p.g=1';
  assert.deepEqual(extractLazyChunkUrls(runtime).sort(), [
    '/_next/static/chunks/3019-a5f3.js',
    '/_next/static/chunks/4702.e9e4.js',
    '/_next/static/chunks/bd904a5c-ab64.js',
    '/_next/static/css/3de8.css',
    '/_next/static/css/ee28.css',
  ]);
});
