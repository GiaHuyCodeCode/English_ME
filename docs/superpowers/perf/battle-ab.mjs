// node --experimental-websocket ab.mjs <url> <label> [cpuThrottle] : the same fight on two builds, measured from
// outside the app: main-thread frame gaps and long tasks, and the effects worker's frame round trips.
import { spawn } from 'node:child_process';
import { rmSync, appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, label, throttle = '4'] = process.argv.slice(2);
const port = 9360 + Math.floor(Math.random() * 600);
const profile = join(tmpdir(), 'battle-ab-profile-' + port);
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--no-first-run', '--window-size=412,860', 'about:blank'], { stdio: 'ignore' });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  await wait(300);
  try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page'); } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let seq = 0;
const pending = new Map();
const errors = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id) { pending.get(m.id)?.(m); pending.delete(m.id); return; }
  if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description?.slice(0, 200));
};
const send = (method, params = {}) => new Promise((r) => { pending.set(++seq, r); ws.send(JSON.stringify({ id: seq, method, params })); });
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send('Runtime.enable');
await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 412, height: 860, deviceScaleFactor: 1, mobile: true });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `
  window.__ab = { on: false, part: "hero", gaps: [], tasks: [], trips: [], by: {} };
  const Native = window.Worker;
  window.Worker = class extends Native {
    constructor(...a) {
      super(...a);
      let sent = 0;
      const post = this.postMessage.bind(this);
      this.postMessage = (msg, t) => { if (msg && msg.t === 'frame') sent = performance.now(); return post(msg, t); };
      this.addEventListener('message', (e) => { if (e.data && e.data.t === 'done' && sent && window.__ab.on) window.__ab.trips.push(performance.now() - sent); });
    }
  };
  let last = 0;
  const loop = (now) => { if (window.__ab.on && last) { window.__ab.gaps.push(now - last); const b = window.__ab.by[window.__ab.part] ||= { n: 0, slow: 0, over34: 0 }; b.n++; if (now - last > 20) b.slow++; if (now - last > 34) b.over34++; } last = now; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  new PerformanceObserver((list) => { if (window.__ab.on) for (const e of list.getEntries()) window.__ab.tasks.push(e.duration); }).observe({ entryTypes: ['longtask'] });
` });
await send('Page.navigate', { url });
for (let i = 0; i < 60 && (await evaluate('typeof window.attack')) !== 'function'; i++) await wait(500);
await wait(2000);
await send('Emulation.setCPUThrottlingRate', { rate: Number(throttle) });

const record = (on) => evaluate(`window.__ab.on = ${on}`);
for (const id of ['azure_blade', 'nine_tails', 'frost_flame', 'nano_murim', 'dungeon_farmer', 'time_leaper']) {
  await evaluate(`window.show('${id}')`);
  await wait(4500); // both builds get the same quiet time to prepare a new hero
  await record(true);
  await evaluate(`window.attack('${id}')`);
  await wait(4800);
  await record(false);
}
await evaluate("window.__ab.part = 'boss'");
for (const boss of ['spectral_lich', 'magma_demon', 'curse_king', 'storm_dragon']) {
  await evaluate(`window.show('azure_blade', '${boss}')`);
  await wait(4500);
  await record(true);
  await evaluate(`window.wrong('${boss}')`);
  await wait(1400);
  await evaluate(`window.show('azure_blade', '${boss}')`);
  await wait(200);
  await evaluate(`window.wrong('${boss}', undefined, true)`);
  await wait(2600);
  await record(false);
}
const data = await evaluate('JSON.stringify(window.__ab)');
const { gaps, tasks, trips, by } = JSON.parse(data);
const pct = (list, p) => { const s = [...list].sort((a, b) => a - b); return s.length ? Math.round(s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))] * 10) / 10 : 0; };
const row = {
  label,
  frames: gaps.length, gapP50: pct(gaps, 50), gapP95: pct(gaps, 95), gapP99: pct(gaps, 99), gapMax: pct(gaps, 100),
  slow: Math.round((gaps.filter((g) => g > 20).length / Math.max(1, gaps.length)) * 1000) / 10,
  longTasks: tasks.length, longTaskMs: Math.round(tasks.reduce((a, b) => a + b, 0)),
  fxFrames: trips.length, fxP50: pct(trips, 50), fxP95: pct(trips, 95), fxMax: pct(trips, 100),
  errors: errors.length,
  by: Object.fromEntries(Object.entries(by).map(([k, b]) => [k, { slowPct: Math.round((b.slow / b.n) * 1000) / 10, over34: b.over34, n: b.n }])),
};
console.log(JSON.stringify(row));
appendFileSync(join(tmpdir(), 'battle-ab-results.jsonl'), JSON.stringify(row) + '\n');
ws.close();
edge.kill();
await wait(1000);
try { rmSync(profile, { recursive: true, force: true }); } catch {}
process.exit(0);
