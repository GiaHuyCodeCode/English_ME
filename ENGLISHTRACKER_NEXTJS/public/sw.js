/* Offline practice: caches static assets and student pages. Never caches /api/*. */
const CACHE_NAME = 'et-offline-v2';
const NETWORK_TIMEOUT_MS = 4000;
const STATIC_EXT = /\.(?:woff2?|png|jpe?g|webp|avif|svg|gif|ico|mp3|wav|ogg|m4a|css|js)$/i;
const OFFLINE_HTML =
  '<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<title>Offline</title><body style="font-family:sans-serif;background:#0B0E14;color:#fff;display:grid;place-items:center;min-height:100vh;margin:0;text-align:center;padding:24px">' +
  '<p>Cần kết nối mạng lần đầu để dùng chế độ offline</p></body></html>';

function chooseStrategy(request) {
  if (request.method !== 'GET') return 'bypass';
  let url;
  try { url = new URL(request.url, 'https://local.invalid'); } catch { return 'bypass'; }
  if (url.pathname.startsWith('/api/')) return 'bypass';
  // The app asks the worker to store a page (and the scripts it needs) while still online.
  if (request.headers && typeof request.headers.get === 'function' && request.headers.get('x-et-warm')) return 'warm';
  // The song list is kept too, so the offline games have their music.
  if (url.pathname === '/music/manifest.json') return 'network-first';
  if (url.pathname.startsWith('/_next/static/') || STATIC_EXT.test(url.pathname)) return 'cache-first';
  if (request.mode === 'navigate') {
    const p = url.pathname;
    if (p === '/' || p === '/login' || p === '/student' || p.startsWith('/student/')) return 'network-first';
  }
  return 'bypass';
}

function extractAssetUrls(html) {
  const found = new Set();
  const re = /\/_next\/static\/[^"'\\\s)<>]+?\.(?:js|css)/g;
  let m;
  while ((m = re.exec(html))) found.add(m[0]);
  return Array.from(found);
}

/**
 * Chunks loaded on demand (next/dynamic, import()) never appear in the page HTML, so they are read from the
 * webpack runtime's chunk-URL function. Without them a lazily loaded exercise block fails offline (ChunkLoadError).
 */
function extractLazyChunkUrls(runtimeJs) {
  const found = new Set();
  const fn = /\.u=function\(\w+\)\{([\s\S]*?)\},\w+\.miniCssF/.exec(runtimeJs);
  if (!fn) return [];
  const body = fn[1];
  let m;
  const literal = /"(static\/chunks\/[^"]+?\.js)"/g;
  while ((m = literal.exec(body))) found.add('/_next/' + m[1]);
  // Hashed chunks: "static/chunks/"+(({id:"name"})[e]||e)+"-"+({id:"hash"})[e]+".js" (the name table is optional).
  const mapped = /"static\/chunks\/"\+(?:\(\(\{([^}]*)\}\)\[\w+\]\|\|\w+\)|\w+)\+"([.\-])"\+\(\{([^}]*)\}\)\[\w+\]\+"\.js"/.exec(body);
  if (mapped) {
    const names = new Map();
    const named = /(\d+):"([\w-]+)"/g;
    while ((m = named.exec(mapped[1] || ''))) names.set(m[1], m[2]);
    const pair = /(\d+):"([0-9a-f]+)"/g;
    while ((m = pair.exec(mapped[3]))) found.add('/_next/static/chunks/' + (names.get(m[1]) || m[1]) + mapped[2] + m[2] + '.js');
  }
  // Same, when some ids are renamed by a chain of ternaries: "static/chunks/"+(6684===e?"name":e)+"."+({id:"hash"})[e]+".js".
  const chained = /"static\/chunks\/"\+\(((?:\d+===\w+\?"[\w-]+":)+)\w+\)\+"([.\-])"\+\(\{([^}]*)\}\)\[\w+\]\+"\.js"/.exec(body);
  if (chained) {
    const names = new Map();
    const named = /(\d+)===\w+\?"([\w-]+)"/g;
    while ((m = named.exec(chained[1]))) names.set(m[1], m[2]);
    const pair = /(\d+):"([0-9a-f]+)"/g;
    while ((m = pair.exec(chained[3]))) found.add('/_next/static/chunks/' + (names.get(m[1]) || m[1]) + chained[2] + m[2] + '.js');
  }
  // Lazy blocks have their own stylesheets; a missing one fails the whole import.
  const css = /\.miniCssF=function\(\w+\)\{return"static\/css\/"\+\(\{([^}]*)\}\)/.exec(runtimeJs);
  if (css) {
    const hash = /:"([0-9a-f]+)"/g;
    while ((m = hash.exec(css[1]))) found.add('/_next/static/css/' + m[1] + '.css');
  }
  return Array.from(found);
}

function extractRuntimeUrl(html) {
  const m = /\/_next\/static\/chunks\/webpack-[^"'\\\s)<>]+?\.js/.exec(html);
  return m ? m[0] : null;
}

if (typeof module !== 'undefined') module.exports = { chooseStrategy, extractAssetUrls, extractLazyChunkUrls, extractRuntimeUrl, CACHE_NAME };

if (typeof self !== 'undefined' && typeof self.addEventListener === 'function' && typeof window === 'undefined') {
  self.addEventListener('install', () => self.skipWaiting());

  self.addEventListener('activate', (event) => {
    event.waitUntil(
      caches.keys()
        .then((keys) => Promise.all(keys.filter((k) => k.startsWith('et-offline-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
        .then(() => self.clients.claim()),
    );
  });

  const store = (request, response) => {
    if (response && response.ok && response.type !== 'opaque') {
      const copy = response.clone();
      caches.open(CACHE_NAME).then((c) => c.put(request, copy)).catch(() => {});
    }
    return response;
  };

  self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (new URL(request.url).origin !== self.location.origin) return;
    const strategy = chooseStrategy(request);
    if (strategy === 'bypass') return;

    if (strategy === 'warm') {
      event.respondWith(
        fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            event.waitUntil(
              caches.open(CACHE_NAME).then(async (cache) => {
                await cache.put(request.url, copy.clone());
                const html = await copy.text();
                const ensure = (u) => cache.match(u).then((hit) => hit || cache.add(u)).catch(() => {});
                await Promise.all(extractAssetUrls(html).map(ensure));
                const runtimeUrl = extractRuntimeUrl(html);
                const runtime = runtimeUrl && (await cache.match(runtimeUrl));
                if (runtime) await Promise.all(extractLazyChunkUrls(await runtime.text()).map(ensure));
              }).catch(() => {}),
            );
          }
          return res;
        }),
      );
      return;
    }

    if (strategy === 'cache-first') {
      event.respondWith(
        caches.match(request).then((hit) => hit || fetch(request).then((res) => store(request, res))),
      );
      return;
    }

    event.respondWith(
      new Promise((resolve) => {
        let settled = false;
        const fallback = () =>
          caches.match(request).then((hit) => hit || caches.match(request, { ignoreSearch: true }));
        const timer = setTimeout(() => {
          fallback().then((hit) => { if (hit && !settled) { settled = true; resolve(hit); } });
        }, NETWORK_TIMEOUT_MS);
        fetch(request)
          .then((res) => { clearTimeout(timer); if (!settled) { settled = true; resolve(store(request, res)); } else store(request, res); })
          .catch(() => {
            clearTimeout(timer);
            if (settled) return;
            fallback().then((hit) => {
              settled = true;
              resolve(hit || new Response(OFFLINE_HTML, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
            });
          });
      }),
    );
  });
}
