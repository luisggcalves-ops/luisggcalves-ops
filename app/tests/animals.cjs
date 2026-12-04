// Animal paths: room renders for each animal (baby + grown), the picker and the confirm screen. Arg "flat" skips 3D.
const { chromium } = require('playwright');
const BASE = process.env.BASE || 'http://localhost:4173/';
const OUT = __dirname + '/out/';
require('fs').mkdirSync(OUT, { recursive: true });
const fs = require('fs');
const mock = fs.readFileSync(__dirname + '/mock-claude.js', 'utf8');
const flat = process.argv[2] === 'flat', pre = flat ? 'f' : 'a';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 420, height: 900 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => (process.exitCode = 1, console.log('ERR: ') + e.message + ' ' + (e.stack || '').split('\n')[1]));
  p.on('console', (m) => { if (m.type() === 'error' && !/GPU stall|Failed to load/.test(m.text())) console.log('console: ' + m.text().slice(0, 300)); });
  await p.addInitScript(`window.__MOCK_USER = {id:"u_ana",name:"Ana"};\n${mock}`);
  await p.goto(BASE);
  await p.waitForSelector('#adoptName:not([disabled])', { state: 'visible' });
  await p.waitForTimeout(800);
  const base = { name: 'Dumpling', color: 'peach', born: Date.now(), xp: 0, stats: { food: 90, joy: 90, energy: 90, clean: 90 }, t: Date.now(), asleep: false, coins: 200, owned: ['bow', 'flowers', 'party', 'beanie', 'chef', 'crown', 'glasses', 'shades', 'stache', 'bowtie', 'scarf', 'bell'], hat: null, face: null, neck: null, decor: [] };
  const set = async (patch) => { await p.evaluate(async (d) => { const db = await window.claude.use('db'); await db.doc('pet/main').set(d); }, { ...base, ...patch }); await p.waitForTimeout(600); };
  for (const k of ['duck', 'rabbit', 'cat', 'dog', 'panda']) {
    for (const [st, xp] of [['b', 150], ['g', 400]]) { await set({ xp, path: k }); await p.locator('#room').screenshot({ path: OUT + `${pre}-${k}-${st}.png` }); }
  }
  await set({ xp: 400, path: 'cat', hat: 'beanie', neck: 'scarf' }); await p.locator('#room').screenshot({ path: OUT + `${pre}-cat-wear.png` });
  await set({ xp: 400, path: 'panda', asleep: true }); await p.locator('#room').screenshot({ path: OUT + `${pre}-panda-sleep.png` });
  await set({ xp: 150, path: null });
  await p.waitForSelector('#evolveCard:not([hidden])');
  const t0 = Date.now(); await p.locator('#evolveCard').scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  await p.locator('#evolveCard').screenshot({ path: OUT + `${pre}-picker.png` });
  console.log('picker visible; tiles=' + await p.$$eval('#evolveCard .path', (x) => x.length));
  await p.click('#evolveCard .path >> nth=3'); await p.waitForTimeout(500);
  await p.locator('#evolveCard').screenshot({ path: OUT + `${pre}-confirm.png` });
  await p.click('#evolveCard >> text=Grow!'); await p.waitForTimeout(1200);
  console.log('after grow: ' + await p.textContent('#petSub') + ' | ' + await p.textContent('#bubble'));
  await b.close();
})().catch((e) => { console.log('FAILED: ' + e.message.split('\n').slice(0, 4).join(' ')); process.exit(1); });
