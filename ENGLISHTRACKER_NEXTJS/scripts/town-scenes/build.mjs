// Renders the town pictures with the app's own hero and Three.js code. Needs Playwright's Chromium and esbuild (npx).
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
mkdirSync('public/town', { recursive: true });
const bundle = 'scripts/town-scenes/.bundle.js';
execFileSync('npx', ['--yes', 'esbuild@0.24.0', 'scripts/town-scenes/rooms.ts', '--bundle', `--outfile=${bundle}`, '--tsconfig=tsconfig.json', '--log-level=error']);
const browser = await chromium.launch({ args: ['--ignore-gpu-blocklist', '--enable-unsafe-swiftshader', '--use-gl=angle', '--use-angle=swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(e.message));
await page.setContent('<body>');
await page.addScriptTag({ content: readFileSync(bundle, 'utf8') });
const save = (name, url) => {
  const data = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(`public/town/${name}.webp`, data);
  console.log(name, Math.round(data.length / 1024), 'KB');
};
for (const id of ['restaurant', 'office']) {
  for (const layer of ['back', 'front']) save(`${id}-${layer}`, await page.evaluate(([i, l]) => window.room(i, l), [id, layer]));
}
const [map, pos] = await page.evaluate(() => window.town());
save('map', map);
console.log('areas', JSON.stringify(pos));
console.log('anchors', JSON.stringify(await page.evaluate(() => window.anchors())));
console.log('hero', JSON.stringify(await page.evaluate(() => window.feet())));
await browser.close();
rmSync(bundle);
