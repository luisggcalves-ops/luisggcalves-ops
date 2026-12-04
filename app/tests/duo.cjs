// Two-partner test: Ana and Ben in one browser context sharing the mock db/room.
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = __dirname + '/out/';
require('fs').mkdirSync(OUT, { recursive: true });
const fs = require('fs');
const mock = fs.readFileSync(__dirname + '/mock-claude.js', 'utf8');
const URL = BASE;
const openG = async (p, t) => { const c = p.locator(`.game-card:has-text("${t}")`); if ((await c.getAttribute('open')) === null) await c.locator('summary').click(); await p.waitForTimeout(150); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 420, height: 900 }, deviceScaleFactor: 1 });
  const out = [];
  const log = (s) => { out.push(s); console.log(s); };
  const mk = async (id, name) => {
    const p = await ctx.newPage();
    p.on('pageerror', (e) => log(`${name} ERR: ${e.message} ${(e.stack || '').split('\n')[1]}`));
    p.on('console', (m) => { if (m.type() === 'error') log(`${name} console: ${m.text()}`); });
    await p.addInitScript(`window.__MOCK_USER = ${JSON.stringify({ id, name })};\n${mock}`);
    await p.goto(URL);
    return p;
  };
  const A = await mk('u_ana', 'Ana');
  await A.waitForSelector('#adoptName:not([disabled])', { state: 'visible' });
  await A.fill('#adoptName', 'Dumpling'); await A.click('#adoptBtn');
  await A.waitForTimeout(500);
  const B = await mk('u_ben', 'Ben');
  await B.waitForTimeout(800);
  log('B sees pet: ' + await B.textContent('#petName') + ' | sync: ' + await B.textContent('#syncText'));
  // Ben does care so both are keepers
  await B.click('.act >> nth=3'); await B.waitForTimeout(400);
  for (const p of [A, B]) { await p.click('#tabbar [data-view=games]'); }
  await A.waitForTimeout(600);
  log('A status: ' + await A.textContent('.status-line'));

  const accept = async () => { await B.waitForSelector('#inviteBanner:not([hidden]) button.go', { timeout: 5000 }); log('B invite: ' + await B.textContent('#inviteBanner p')); await B.click('#inviteBanner button.go'); };
  const back = async () => { for (const p of [A, B]) { const btn = await p.$('.final >> text=Back to games'); if (btn) await btn.click(); else { const l = await p.$('text=Leave game'); if (l) await l.click(); } } await A.waitForTimeout(300); };

  // ---- RPS live ----
  await openG(A, "Rock Paper"); await A.click('.game-card:has-text("Rock Paper") .btns button >> nth=0');
  await accept();
  await A.waitForTimeout(400);
  for (let i = 0; i < 6; i++) {
    if (await A.$('.final')) break;
    await A.click('.throw >> nth=0'); await B.waitForTimeout(300);
    if (i === 0) log('B msg after A picked: ' + await B.textContent('.rps-msg'));
    await B.click('.throw >> nth=2');
    await A.waitForTimeout(3100);
  }
  log('RPS A: ' + (await A.textContent('.final')).slice(0, 90));
  log('RPS B: ' + (await B.textContent('.final')).slice(0, 90));
  await A.screenshot({ path: OUT + `d-rps.png` });
  await back();

  // ---- Who's Faster live ----
  await openG(A, "Who\'s Faster"); await A.click('.game-card:has-text("Who\'s Faster") .btns button >> nth=0');
  await accept();
  const racer = async (p, delay) => { for (let r = 0; r < 3; r++) { await p.waitForSelector('.reflex[data-phase="show"]', { timeout: 15000 }); await p.waitForTimeout(delay); await p.click('.reflex'); await p.waitForSelector('.reflex:not([data-phase="show"])'); } };
  await Promise.all([racer(A, 50), racer(B, 250)]);
  await A.waitForSelector('.final', { timeout: 10000 }); await B.waitForSelector('.final', { timeout: 10000 });
  log('Fast A: ' + (await A.textContent('.final')).slice(0, 80));
  log('Fast B: ' + (await B.textContent('.final')).slice(0, 80));
  await back();

  // ---- Memory live ----
  await openG(A, "Memory"); await A.click('.game-card:has-text("Memory") .btns button >> nth=0');
  await accept();
  await B.waitForSelector('.mcard', { timeout: 5000 });
  await A.click('.mcard >> nth=0'); await A.click('.mcard >> nth=1');
  await B.waitForTimeout(1300);
  log('Mem B hud: ' + await B.textContent('.memhud'));
  const bTurn = (await B.textContent('.memhud .turn')).includes('Your');
  if (bTurn) { await B.click('.mcard >> nth=5'); await B.click('.mcard >> nth=6'); await A.waitForTimeout(1300); log('Mem A hud after B: ' + await A.textContent('.memhud')); }
  await A.click('text=Leave game'); await B.waitForTimeout(500);
  log('Mem B after A left: ' + await B.textContent('#stage .wait-box'));
  await B.click('#stage >> text=Back to games');
  await A.waitForTimeout(300);

  // ---- Feed live ----
  await openG(A, "Feed the Sprout"); await A.click('.game-card:has-text("Feed the Sprout") .btns button >> nth=1');
  await accept();
  await A.waitForSelector('.catch'); await B.waitForSelector('.catch', { timeout: 5000 });
  const wantsA = await A.textContent('.wants'), wantsB = await B.textContent('.wants');
  log('Feed same wants: ' + (wantsA === wantsB) + ' ' + wantsA);
  const wiggle = async (p) => { const bb = await p.locator('.catch').boundingBox(); for (let s = 0; s < 30; s++) { await p.mouse.move(bb.x + bb.width * (0.15 + 0.7 * Math.random()), bb.y + bb.height / 2); await p.waitForTimeout(1000); } };
  await Promise.all([wiggle(A), wiggle(B)]);
  await A.screenshot({ path: OUT + `d-feed.png` });
  await A.waitForSelector('.final', { timeout: 15000 }); await B.waitForSelector('.final', { timeout: 15000 });
  log('Feed A: ' + (await A.textContent('.final')).slice(0, 80));
  log('Feed B: ' + (await B.textContent('.final')).slice(0, 80));
  await back();

  // ---- Quiz ----
  await openG(A, "Know Me"); await A.click('.game-card:has-text("Know Me") >> text=Start a round');
  await A.waitForSelector('#qa0');
  for (let i = 0; i < 5; i++) { await A.fill('#qa' + i, 'ana' + i); await A.fill('#qg' + i, 'ben' + i); }
  await A.click('text=Lock in my answers');
  await A.waitForTimeout(500);
  log('Quiz A waiting: ' + (await A.textContent('#stage .wait-box .big')));
  await B.waitForTimeout(300);
  log('B games badge hidden? ' + await B.$eval('#gamesBadge', (x) => x.hidden));
  await openG(B, "Know Me"); await B.click('.game-card:has-text("Know Me") >> text=Answer now');
  await B.waitForSelector('#qa0');
  for (let i = 0; i < 5; i++) { await B.fill('#qa' + i, 'ben' + i); await B.fill('#qg' + i, i < 3 ? 'ana' + i : 'nope'); }
  await B.click('text=Lock in my answers');
  await B.waitForTimeout(600); await A.waitForTimeout(300);
  for (const [p, yes] of [[A, 5], [B, 3]]) {
    await p.waitForSelector('.verdict', { timeout: 5000 });
    const n = await p.$$eval('.verdict', (x) => x.length);
    for (let i = 0; i < n; i++) await p.click(`.qitem >> nth=${i} >> ${i < yes ? 'button.yes' : 'button.no'}`);
    await p.click('text=Save my scores');
    await p.waitForTimeout(600);
  }
  await A.waitForTimeout(500);
  log('Quiz A: ' + (await A.textContent('#stage .final')).slice(0, 110));
  log('Quiz B: ' + (await B.textContent('#stage .final')).slice(0, 110));
  await A.screenshot({ path: OUT + `d-quiz.png`, fullPage: true });
  for (const p of [A, B]) await p.click('#stage .final >> text=Back to games');

  // ---- Draw async ----
  await openG(A, "Draw"); await A.click('.game-card:has-text("Draw") >> text=Draw for Ben');
  const word = (await A.textContent('.wordpick .btn >> nth=0')).trim();
  await A.click('.wordpick .btn >> nth=0');
  const bb = await A.locator('canvas.paper').boundingBox();
  await A.mouse.move(bb.x + 50, bb.y + 200); await A.mouse.down();
  for (let k = 0; k < 40; k++) { await A.mouse.move(bb.x + 50 + k * 7, bb.y + 200 + Math.sin(k / 4) * 60); await A.waitForTimeout(20); }
  await A.mouse.up();
  await A.click('text=Send it now');
  await A.waitForSelector('.final');
  log('Draw A: ' + (await A.textContent('.final')).slice(0, 70));
  await B.waitForTimeout(600);
  log('B draw card: ' + (await B.textContent('.game-card:has-text("Draw") .btns')).slice(0, 80));
  await openG(B, "Draw"); await B.click('.game-card:has-text("Draw") .btns button >> nth=0');
  await B.click('text=Start!');
  await B.waitForTimeout(1200);
  await B.fill('.drawwrap input', 'zzz'); await B.press('.drawwrap input', 'Enter');
  await B.fill('.drawwrap input', word); await B.press('.drawwrap input', 'Enter');
  await B.waitForSelector('.final', { timeout: 5000 });
  log('Draw B (' + word + '): ' + (await B.textContent('.final')).slice(0, 90));
  await B.screenshot({ path: OUT + `d-draw-guess.png` });
  for (const p of [A, B]) { const x = await p.$('.final >> text=Back to games'); if (x) await x.click(); }
  await A.waitForTimeout(500);
  log('A gallery: ' + await A.$$eval('.gitem small', (x) => x.map((y) => y.textContent).join(' | ')));

  // ---- Nicknames + nudge ----
  await A.click('#tabbar [data-view=us]');
  await A.fill('#nickInput', 'Sweet Pea'); await A.click('#nickBtn');
  await B.click('#tabbar [data-view=us]'); await B.waitForTimeout(500);
  log('B nick: ' + await B.textContent('#nickMine'));
  await B.click('#tabbar [data-view=home]');
  await B.click('.nudge >> nth=0');
  await A.click('#tabbar [data-view=home]'); await A.waitForTimeout(600);
  log('A banner: ' + (await A.$eval('#banner', (x) => (x.hidden ? 'hidden' : x.textContent))));
  log('A keepers: ' + await A.textContent('#keepers'));
  await A.click('#tabbar [data-view=games]'); await A.waitForTimeout(300);
  log('A score: ' + (await A.textContent('.scoreline')) + ' | ' + await A.textContent('.game-card:has-text("Rock Paper") .trophy'));
  log('A feed best: ' + await A.evaluate(() => { const t = [...document.querySelectorAll('.game-card')].find((c) => c.textContent.includes('Feed the Sprout')).querySelector('.trophy'); return t ? t.textContent : 'none'; }));
  log('A log: ' + (await A.$$eval('#log li .what', (x) => x.slice(0, 6).map((y) => y.textContent).join(' || '))));
  await A.screenshot({ path: OUT + `d-hub.png`, fullPage: true });
  log('coins A=' + await A.textContent('#coinPill') + ' B=' + await B.textContent('#coinPill'));

  const bad = out.filter((l) => /ERR|console:|FAILED/.test(l));
  if (bad.length) { console.log('PROBLEMS:\n' + bad.join('\n')); process.exit(1); }
  await b.close();
})().catch((e) => { console.log('FAILED: ' + e.message.split('\n').slice(0, 4).join(' ')); process.exit(1); });
