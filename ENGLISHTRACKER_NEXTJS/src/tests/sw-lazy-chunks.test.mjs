import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

const { extractLazyChunkUrls, chooseStrategy } = createRequire(import.meta.url)('../../public/sw.js');

test('chunk names given by a ternary (some ids renamed) are all warmed', () => {
  const runtime = 'h.u=function(e){return 731===e?"static/chunks/731-aa11.js":"static/chunks/"+(6684===e?"a7f1ff53":e)+"."+({5703:"03d2",6684:"4b41"})[e]+".js"},h.miniCssF=function(e){return"static/css/"+({367:"4fb4"})[e]+".css"}';
  const urls = extractLazyChunkUrls(runtime);
  for (const u of ['/_next/static/chunks/731-aa11.js', '/_next/static/chunks/5703.03d2.js', '/_next/static/chunks/a7f1ff53.4b41.js', '/_next/static/css/4fb4.css']) {
    assert.ok(urls.includes(u), u);
  }
});

test('the song list is kept for offline play', () => {
  assert.equal(chooseStrategy({ method: 'GET', url: 'https://x.test/music/manifest.json' }), 'network-first');
});
