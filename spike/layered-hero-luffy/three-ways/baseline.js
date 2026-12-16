const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 2 });
  await p.setContent('<body style="margin:0;background:#171c30"><canvas id=c width=64 height=48 style="width:96px;height:72px;image-rendering:pixelated;image-rendering:crisp-edges;display:block;margin:20px"></canvas></body>');
  await p.addScriptTag({ path: 'hero-bundle.js' });
  const poses = { idle: { pose: 'idle', frame: 0 }, attack: { pose: 'attack', frame: 1 }, hit: { pose: 'hit', frame: 1 } };
  for (const [name, o] of Object.entries(poses)) {
    await p.evaluate((o) => { const c = document.getElementById('c'); drawHero(c.getContext('2d'), { studentName: 'x', form: 0, warriorId: 'rubber_captain', glowEyes: false, ...o }); }, o);
    await (await p.$('#c')).screenshot({ path: `out/base-${name}.png` });
    fs.writeFileSync(`out/base-${name}-raw.png`, Buffer.from((await p.evaluate(() => document.getElementById('c').toDataURL())).split(',')[1], 'base64'));
  }
  await b.close();
})();
