// Pictures of the game at any moment, in any screen size. Needs Node 22 and Playwright (npm i playwright).
//
// First build the page (this also puts the current rules into it):  node apps/desktop/scripts/copy-renderer.cjs
//
//   node look.cjs apps/desktop/renderer <output folder>
//       the ten reference pictures (the ones in screens-now/)
//
//   node look.cjs apps/desktop/renderer <output folder> 1080x1920 '{"loc":"camp","day":16,"hour":11,"weather":"storm","winter":true}'
//       one picture of any moment. The last part is laid over the state of a fresh run, so anything in it can be set:
//       loc camp|shore|woods, day, hour, weather clear|overcast|rain|snow|storm|cold, winter, structure 0-3, firepitTier 0-2,
//       rackTier 0-2, cacheTier 0-3, fireH, stock {wood,firewood,rocks,moss,clay}, health, hunger, thirst, warmth, morale,
//       stress, energy, maxEnergy, resolve, resolveState, rivals, wet
const http = require('http'), fs = require('fs'), path = require('path');
let chromium;
try { ({ chromium } = require('playwright')); } catch { console.error('Playwright is missing: npm i playwright && npx playwright install chromium'); process.exit(1); }

const [dir, out, size, moment] = process.argv.slice(2);
const home = dir && ['index.html', 'game.html'].find((f) => fs.existsSync(path.join(dir, f)));
if (!home || !out) { console.error('usage: node look.cjs <folder with the page> <output folder> [1600x900] [json]'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.ogg': 'audio/ogg', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  const file = path.join(path.resolve(dir), decodeURIComponent(q.url.split('?')[0]).replace(/^\/$/, '/' + home));
  if (!file.startsWith(path.resolve(dir)) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' }); fs.createReadStream(file).pipe(r);
});

(async () => {
  await new Promise((ok) => server.listen(0, ok));
  const url = `http://localhost:${server.address().port}/${home}?app`;
  const browser = await chromium.launch(); const errors = [], outside = new Set();
  const open = async (w, h) => {
    const phone = Math.min(w, h) < 500;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1 });
    const page = await ctx.newPage();
    page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && !/favicon|404|ERR_TUNNEL|ERR_NAME|ERR_INTERNET|ERR_CONNECTION/.test(m.text()) && errors.push(m.text()));
    page.on('request', (q) => { if (!q.url().startsWith('http://localhost') && !/^(data|blob):/.test(q.url())) outside.add(new URL(q.url()).host); });
    await page.addInitScript(() => { if (!localStorage.getItem('oneWinter.meta')) localStorage.setItem('oneWinter.meta', JSON.stringify({ maxSeason: 1, unlocked: [], best: null, tipsOff: true })); });
    await page.goto(url); await page.waitForTimeout(2000); return page;
  };
  // Click through whatever is on top (walk-in, flyover, cards) until the camp is free.
  const settle = async (page) => {
    for (let i = 0; i < 14; i++) {
      const s = await page.evaluate(() => ({ m: !document.getElementById('modal').hidden, f: !document.getElementById('fly').hidden, c: !document.getElementById('cine').hidden }));
      if (!s.m && !s.f && !s.c) return;
      if (s.c) await page.click('#cineSkip').catch(() => {}); else if (s.f) await page.click('#fly', { force: true }).catch(() => {});
      else await page.evaluate(() => { const b = [...document.querySelectorAll('#card button:not([disabled])')]; if (b.length) b[b.length - 1].click(); });
      await page.waitForTimeout(650);
    }
  };
  const start = async (page) => { await page.click('text=Start the run'); await page.waitForTimeout(900); await settle(page); await page.waitForTimeout(600); };
  const set = async (page, o) => {
    await page.evaluate((o) => { const S = window.TAPOUT.session.getView().state; for (const [k, v] of Object.entries(o)) { if (v && typeof v === 'object' && !Array.isArray(v) && S[k] && typeof S[k] === 'object') Object.assign(S[k], v); else S[k] = v; } window.TAPOUT.session.click('hideModal()'); }, o);
    await page.waitForTimeout(500); await settle(page); await page.waitForTimeout(700);
  };
  const shot = async (page, name) => { await page.screenshot({ path: path.join(out, name + '.png') }); console.log(name + '.png'); };

  if (moment) {
    const [w, h] = size.split('x').map(Number); const page = await open(w, h); await start(page);
    const o = JSON.parse(moment); await set(page, { ...(o.hour >= 19 || o.hour < 6 ? { darkNoticeDay: o.day } : {}), ...o });
    await shot(page, `${o.loc || 'camp'}-day${o.day || 1}-${String(o.hour ?? 6).replace('.', '_')}-${o.weather || 'now'}-${size}`);
  } else {
    const page = await open(1600, 900); await shot(page, '01-start');
    await page.click('text=Start the run'); await page.waitForTimeout(2500); await shot(page, '02-walk-in'); await settle(page); await page.waitForTimeout(800); await shot(page, '03-camp-day1');
    await set(page, { loc: 'shore', hour: 9 }); await shot(page, '04-shore-day1');
    await set(page, { loc: 'camp', day: 9, hour: 21.4, darkNoticeDay: 9, weather: 'clear', structure: 2, firepitTier: 1, rackTier: 2, cacheTier: 1, fireH: 7, stock: { wood: 9, firewood: 12, rocks: 4, moss: 5 }, health: 71, hunger: 34, thirst: 52, warmth: 44, morale: 22, stress: 63, energy: 31, maxEnergy: 96, rivals: 5 }); await shot(page, '05-camp-night-day9');
    await set(page, { day: 16, hour: 11, weather: 'storm', winter: true, structure: 3, fireH: 3, cacheTier: 3, firepitTier: 2, rivals: 4 }); await shot(page, '06-camp-winter-storm');
    await set(page, { day: 20, hour: 13, weather: 'snow', loc: 'shore', winter: true, rivals: 3 }); await shot(page, '07-shore-winter');
    await set(page, { loc: 'woods', weather: 'clear', hour: 12 }); await shot(page, '08-woods-winter');
    for (const [name, w, h] of [['09-tall-screen', 1080, 1920], ['10-phone', 390, 844]]) { const p = await open(w, h); await start(p); await shot(p, name); }
  }
  console.log(errors.length ? 'ERRORS ON THE PAGE:\n' + [...new Set(errors)].join('\n') : 'no errors on the page');
  if (outside.size) console.log('still asks the internet for something, from: ' + [...outside].join(', '));
  await browser.close(); server.close();
})().catch((e) => { console.error(e); process.exit(1); });
