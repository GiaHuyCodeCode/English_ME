// Frame pacing of the real arena in Chrome: node fps.mjs <url> <label> [cpuThrottle] [width] [height]
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, label, throttle = '1', width = '1280', height = '800'] = process.argv.slice(2);
const CHROME = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9300 + Math.floor(Math.random() * 500);
const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${mkdtempSync(join(tmpdir(), 'fps-'))}`,
  `--window-size=${width},${height}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let target;
for (let i = 0; i < 100 && !target; i++) {
  await sleep(200);
  target = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((t) => t.type === 'page')).catch(() => null);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = new Map();
const errors = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.split('\n')[0]);
  waiting.get(m.id)?.(m);
};
const send = (method, params = {}) => new Promise((r) => { waiting.set(++id, r); ws.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;

await send('Runtime.enable');
await send('Page.enable');
await send('Performance.enable');
// Main-thread seconds spent in tasks: far more sensitive than frame gaps, which vsync pins at 16.7 ms.
const busy = async () => (await send('Performance.getMetrics')).result.metrics.find((m) => m.name === 'TaskDuration').value;
await send('Emulation.setDeviceMetricsOverride', { width: +width, height: +height, deviceScaleFactor: 1, mobile: +width < 640 });
await send('Page.navigate', { url });
for (let i = 0; i < 100 && !(await evaluate('typeof window.__play === "function"')); i++) await sleep(200);
await sleep(2500); // worker warm-up
await send('Emulation.setCPUThrottlingRate', { rate: +throttle });

const HEROES = ['thunder_ronin', 'obsidian_shinigami'];
const BOSSES = ['spectral_lich', 'magma_demon', 'crimson_juggernaut', 'shadow_monarch', 'curse_king', 'six_eyed_swordsman', 'ant_emperor', 'storm_dragon'];
const SCENARIOS = {
  idle: [[{ kind: 'idle' }, 4000]],
  combo: HEROES.map((hero) => [{ kind: 'combo', hero }, 2600]),
  ulti: HEROES.map((hero) => [{ kind: 'ulti', hero }, 5200]),
  boss: BOSSES.map((boss) => [{ kind: 'boss', boss }, 1500]),
  bossUlt: BOSSES.map((boss) => [{ kind: 'bossUlt', boss }, 3200]),
};

const out = {};
for (const [name, shots] of Object.entries(SCENARIOS)) {
  const gaps = [];
  let work = 0;
  let wall = 0;
  for (const [shot, ms] of shots) {
    await evaluate('window.__play({kind:"idle"})');
    await sleep(500);
    const b0 = await busy();
    wall += ms / 1000;
    gaps.push(...await evaluate(`new Promise((done) => {
      const gaps = []; let last = 0; const end = performance.now() + ${ms};
      const tick = (t) => { if (last) gaps.push(t - last); last = t; t < end ? requestAnimationFrame(tick) : done(gaps); };
      requestAnimationFrame(tick); window.__play(${JSON.stringify(shot)});
    })`));
    work += (await busy()) - b0;
  }
  gaps.sort((a, b) => a - b);
  const q = (p) => +gaps[Math.floor(p * (gaps.length - 1))].toFixed(1);
  out[name] = { busyMsPerSec: Math.round((work / wall) * 1000), frames: gaps.length, mean: +(gaps.reduce((a, b) => a + b, 0) / gaps.length).toFixed(2), p50: q(0.5), p95: q(0.95), p99: q(0.99), max: q(1), over25: gaps.filter((g) => g > 25).length, over50: gaps.filter((g) => g > 50).length };
}
console.log(JSON.stringify({ label, throttle: +throttle, viewport: `${width}x${height}`, out, errors: [...new Set(errors)].slice(0, 5) }));
chrome.kill();
process.exit(0);
