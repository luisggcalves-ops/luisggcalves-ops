const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = __dirname + '/out/';
require('fs').mkdirSync(OUT, { recursive: true });
const openG = async (p, t) => { const c = p.locator(`.game-card:has-text("${t}")`); if ((await c.getAttribute('open')) === null) await c.locator('summary').click(); await p.waitForTimeout(150); };
(async () => {
  const b = await chromium.launch();
  const out = [];
  const p = await b.newPage({ viewport: { width: 390, height: 860 }, deviceScaleFactor: 1 });
  p.on('pageerror', e => out.push('ERR: ' + e.message + ' ' + (e.stack||'').split('\n')[1]));
  p.on('console', m => { if (m.type() === 'error') out.push('console: ' + m.text()); });
  await p.goto(BASE);
  await p.waitForTimeout(300);
  await p.fill('#adoptName', 'Dumpling'); await p.click('#adoptBtn'); await p.waitForTimeout(400);
  await p.click('#tabbar [data-view=games]'); await p.waitForTimeout(200);
  await p.screenshot({ path: OUT + `l-hub.png`, fullPage: true });
  // RPS vs pet
  await openG(p, 'Rock Paper'); await p.click('text=Practice vs Dumpling');
  for (let i = 0; i < 12; i++) {
    if (await p.$('.final')) break;
    await p.click('.throw >> nth=' + (i % 3)); await p.waitForTimeout(2700);
  }
  out.push('rps pet: ' + (await p.textContent('.final')).trim().slice(0, 120));
  await p.click('text=Back to games');
  // RPS phone
  await openG(p, "Rock Paper"); await p.click('.game-card:has-text("Rock Paper") >> text=Play on one phone');
  await p.waitForTimeout(200);
  await p.screenshot({ path: OUT + `l-rps-phone.png` });
  for (let i = 0; i < 12; i++) {
    if (await p.$('.final')) break;
    await p.click('.zone.p1 .throw >> nth=0');
    await p.click('.zone.p2 .throw >> nth=' + (i % 2 ? 1 : 2));
    await p.waitForTimeout(1200);
    if (i === 0) await p.screenshot({ path: OUT + `l-rps-reveal.png` });
    await p.waitForTimeout(2000);
  }
  out.push('rps phone: ' + (await p.textContent('.final')).trim().slice(0, 120));
  await p.click('text=Back to games');
  // Draw phone
  await openG(p, "Draw"); await p.click('.game-card:has-text("Draw") >> text=Play on one phone');
  await p.waitForTimeout(200);
  const word = (await p.textContent('.wordpick .btn >> nth=0')).trim();
  await p.click('.wordpick .btn >> nth=0');
  await p.waitForTimeout(200);
  const box = await p.locator('canvas.paper').boundingBox();
  await p.mouse.move(box.x + 60, box.y + 60); await p.mouse.down();
  for (let k = 0; k < 30; k++) await p.mouse.move(box.x + 60 + k * 9, box.y + 60 + Math.sin(k / 3) * 40, { steps: 2 });
  await p.mouse.up();
  await p.click('.pen >> nth=1');
  await p.mouse.move(box.x + 100, box.y + 250); await p.mouse.down();
  for (let k = 0; k < 20; k++) await p.mouse.move(box.x + 100 + Math.cos(k/3)*60, box.y + 250 + Math.sin(k/3)*60, { steps: 2 });
  await p.mouse.up();
  await p.screenshot({ path: OUT + `l-draw.png` });
  await p.click('text=got it!');
  await p.waitForTimeout(500);
  out.push('draw phone (' + word + '): ' + (await p.textContent('.final')).trim().slice(0, 100));
  await p.click('text=Back to games');
  await p.waitForTimeout(200);
  out.push('gallery items: ' + await p.$$eval('.gitem', x => x.length));
  await p.click('.gitem >> nth=0'); await p.waitForTimeout(1500);
  out.push('replay word: ' + await p.textContent('.word'));
  await p.click('text=Back to games');
  // Feed solo
  await openG(p, "Feed the Sprout"); await p.click('.game-card:has-text("Feed the Sprout") >> button:text-is("Play")');
  await p.waitForTimeout(2500);
  const ab = await p.locator('.catch').boundingBox();
  for (let s = 0; s < 14; s++) { await p.mouse.move(ab.x + ab.width * (0.2 + 0.6 * Math.random()), ab.y + ab.height / 2); await p.waitForTimeout(1000); if (s === 8) await p.screenshot({ path: OUT + `l-feed.png` }); }
  await p.waitForTimeout(19000);
  out.push('feed: ' + (await p.textContent('.final')).trim().slice(0, 120));
  await p.click('text=Back to games'); await p.waitForTimeout(200);
  out.push('coins=' + await p.textContent('#coinPill'));
  out.push('best: ' + await p.evaluate(() => { const t = document.querySelector('.game-card:nth-child(4) .trophy'); return t ? t.textContent : 'none ' + localStorage.getItem('sprout-local-v3').match(/"scores":\[[^\]]*\]/); }));
  await p.screenshot({ path: OUT + `l-hub2.png`, fullPage: true });
  out.push('overflow=' + await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  // reload persists drawings
  await p.reload(); await p.waitForTimeout(400);
  await p.click('#tabbar [data-view=games]'); await p.waitForTimeout(200);
  out.push('after reload gallery: ' + await p.$$eval('.gitem', x => x.length));
  console.log(out.join('\n'));

  const bad = out.filter((l) => /ERR|console:|FAILED/.test(l));
  if (bad.length) { console.log('PROBLEMS:\n' + bad.join('\n')); process.exit(1); }
  await b.close();
})().catch((e) => { console.log('FAILED: ' + e.message.split('\n').slice(0, 4).join(' ')); process.exit(1); });
