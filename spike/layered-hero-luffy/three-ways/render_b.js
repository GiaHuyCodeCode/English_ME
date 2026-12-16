const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 760, height: 1300 }, deviceScaleFactor: 1 });
  await p.goto('file:///home/user/English_ME/spike/layered-hero-luffy/luffy-layered-demo.html'); await p.waitForTimeout(300);
  await p.addStyleTag({ content: 'body{background:transparent!important}.stage{background:none!important;border:none!important;min-height:0!important}.badge,#shadow{display:none!important}.wrap{display:block!important;padding:0!important}.side{display:none!important}.stage svg{max-height:none!important}' });
  const svg = await p.$('#svg'); await p.evaluate(() => { __pause(true); document.getElementById('svg').setAttribute('viewBox', '-300 -130 1062 1150'); });
  const map = { idle: 'Đứng yên', attack: 'Gomu Gomu Pistol', hit: 'Bị đánh' };
  for (const [k, n] of Object.entries(map)) { await p.evaluate(x => __snap(x), n); await p.waitForTimeout(100); await svg.screenshot({ path: `out/B-${k}.png`, omitBackground: true }); }
  console.log((await svg.boundingBox()));
  await b.close();
})();
