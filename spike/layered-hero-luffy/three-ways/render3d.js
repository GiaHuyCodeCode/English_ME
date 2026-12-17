const { chromium } = require('playwright'); const fs = require('fs'); const http = require('http'); const path = require('path');
const srv = http.createServer((req, res) => { const f = path.join(__dirname, req.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { res.writeHead(404); res.end(); } else { res.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); res.end(d); } }); }).listen(8765);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 520, height: 520 } });
  p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('pageerror:', e.message));
  await p.goto('http://localhost:8765/luffy3d.html'); await p.waitForFunction(() => window.ready, null, { timeout: 20000 });
  const shot = async (name, pose, t) => { await p.evaluate(([a, c]) => setPose(a, c), [pose, t]); const d = await p.evaluate(() => document.getElementById('c').toDataURL('image/png')); fs.writeFileSync(`out/A-${name}.png`, Buffer.from(d.split(',')[1], 'base64')); };
  for (const n of ['idle', 'attack', 'hit']) await shot(n, n, 0.4);
  // animation frames for a GIF
  let k = 0; const seq = [['idle', 30], ['attack', 14], ['hit', 14], ['idle', 20]];
  for (const [pose, frames] of seq) for (let f = 0; f < frames; f++) { await shot(`f${String(k++).padStart(3, '0')}`, pose, k * 0.066); }
  await b.close(); srv.close();
})();
