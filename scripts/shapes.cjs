// The screen in its five shapes, at the moments when it is fullest, with a check that nothing overlaps, sticks out, is cut
// off or is too small to read or to hit.
//
//   npm run build && node scripts/shapes.cjs apps/one-winter/dist/page <output folder> [only this size] [only this moment]
//
// Prints what is wrong and exits with 1 if anything is.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [dir, out, onlySize, onlyMoment] = process.argv.slice(2);
if (!dir || !out) { console.error('usage: node scripts/shapes.cjs <page folder> <output folder>'); process.exit(1); }
fs.mkdirSync(out, { recursive: true });
const SIZES = [[1600, 900], [1366, 768], [1080, 1920], [390, 844], [844, 390]];
const FULL = { loc: 'camp', day: 9, hour: 21.4, darkNoticeDay: 9, weather: 'clear', structure: 2, firepitTier: 1, rackTier: 2, cacheTier: 1, fireH: 7, stock: { wood: 9, firewood: 12, rocks: 4, moss: 5, clay: 2 }, tinder: 3, water: 3, rawWater: 2, smoked: 4,
  cookedMeal: { day: 9 }, health: 71, hunger: 24, thirst: 52, warmth: 24, morale: 22, stress: 83, energy: 31, maxEnergy: 96, rivals: 5, wet: 70,
  modifiers: [{ id: 'onARoll', label: 'On a roll', desc: 'Meat 3 days running. A little more in your legs every morning while it lasts.', cls: 'pos' }, { id: 'nightFright', label: 'Night Fright', desc: 'The dark outside camp does not feel neutral anymore.', cls: 'neg' }, { id: 'betty', label: 'Betty', desc: 'The gray jay lands on your open hand.', cls: 'pos' }] };
const SAY = 'Two hares in the third loop, both frozen stiff. You carry them home by the ears, and the snow has already filled your tracks on the way back.';
const MOMENTS = [
  ['intro', null],
  ['camp', { hint: true }],
  ['full', { set: FULL, say: SAY }],
  ['not-now', { set: {}, act: () => { const f = document.querySelector('.fold'); if (f && !f.classList.contains('open')) f.click(); } }],
  ['shore', { set: { loc: 'shore', day: 20, hour: 13, weather: 'snow', winter: true, zeroCrossDay: 14, modifiers: [], warmth: 60 }, say: SAY }],
  ['woods', { set: { loc: 'woods', day: 4, hour: 10, weather: 'overcast', winter: false }, say: SAY }],
  ['pop', { set: { loc: 'camp' }, act: () => document.querySelector('.own[data-thing=smoked]')?.click() }],
  ['card', { act: () => document.getElementById('phone').click() }],
  ['pack', { act: () => { window.TAPOUT.session.click('hideModal()'); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'i', bubbles: true })); } }],
  ['settings', { act: () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); document.getElementById('optBtn').click(); } }],
];
const wrong = [];
function check({ shape, low, u, size }) {
  const bad = [], seen = (e) => { const s = getComputedStyle(e), r = e.getBoundingClientRect(); return !e.hidden && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05 && r.width > 1 && r.height > 1; };
  const R = (e) => e.getBoundingClientRect(), hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
  const open = [...document.querySelectorAll('.modal')].filter((m) => !m.hidden).pop();
  const name = (e) => e.id ? '#' + e.id : e.className ? '.' + String(e.className.baseVal ?? e.className).split(' ')[0] : e.tagName;
  const min = shape === 'wide' && !low ? 13.9 : shape === 'tall' ? (size[0] >= 1000 ? 18 : 16) : 15.9;
  const root = open ?? document.getElementById('game');
  // Too small to read, cut off, or out of the window.
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    const t = n.textContent.trim(), e = n.parentElement;
    if (!t || !e || e.closest('canvas,svg,[hidden],script') || (!open && e.closest('.modal'))) continue;
    let up = e, off = false; while (up && up !== document.body) { if (!seen(up) && getComputedStyle(up).display !== 'contents') { off = true; break; } up = up.parentElement; }
    if (off) continue;
    const px = parseFloat(getComputedStyle(e).fontSize);
    if (px < min) bad.push(`text of ${px.toFixed(1)} px: "${t.slice(0, 40)}"`);
    const g = document.createRange(); g.selectNodeContents(n); const r = g.getBoundingClientRect();
    const sc = e.closest('.scroll,.card'), clip = e.closest('.cond');
    if (r.right > innerWidth + 1 || r.left < -1 || (!sc && (r.bottom > innerHeight + 1 || r.top < -1))) bad.push(`out of the window: "${t.slice(0, 40)}" in ${name(e)}`);
    if (!clip) for (let p = e; p && p !== root; p = p.parentElement) if (/hidden|clip/.test(getComputedStyle(p).overflowX) && (r.right > R(p).right + 1 || r.left < R(p).left - 1)) { bad.push(`cut off in ${name(p)}: "${t.slice(0, 40)}"`); break; }
    const b = e.closest('button'); if (b && !clip && (r.right > R(b).right + 1 || r.bottom > R(b).bottom + 1.5 || r.top < R(b).top - 1.5)) bad.push(`text larger than its button: "${t.slice(0, 40)}"`);
  }
  // Too small to hit.
  const need = shape === 'phone' || low ? 44 : shape === 'tall' ? 48 : 24;
  root.querySelectorAll('button').forEach((b) => { if (!seen(b) || (!open && b.closest('.modal')) || b.closest('.cine')) return; const r = R(b); if (r.height < (b.closest('.bar') ? (shape === 'wide' ? 24 : 28) : need) - 0.6) bad.push(`button ${r.height.toFixed(0)} px high: ${name(b)} "${b.textContent.trim().slice(0, 30)}"`); });
  if (shape === 'tall' && size[0] >= 1000) document.querySelectorAll('.act').forEach((b) => { if (seen(b) && R(b).height < 64) bad.push(`action only ${R(b).height.toFixed(0)} px high: ${b.textContent.slice(0, 30)}`); });
  if (open) return bad;
  // Panels on each other, on him, on the fire.
  const parts = ['clock', 'map', 'corner', 'hud', 'conds', 'owned', 'acts', 'log', 'hint'].map((i) => document.getElementById(i)).filter(seen);
  parts.forEach((a, i) => parts.slice(i + 1).forEach((b) => { if (hit(R(a), R(b))) bad.push(`${name(a)} and ${name(b)} overlap`); }));
  const { him, stage } = window.__ow, v = stage.view, c = R(document.getElementById('live')), k = c.width / v.w;
  const boxOf = (x0, y0, x1, y1) => ({ left: c.left + (x0 - v.x) * k, right: c.left + (x1 - v.x) * k, top: c.top + (y0 - v.y) * k, bottom: c.top + (y1 - v.y) * k });
  const things = [['him', boxOf(him.x - 45, him.y - 255, him.x + 45, him.y)]];
  if (window.__ow.S.site === 'camp') things.push(['the fire', boxOf(850, 700, 920, 770)]);
  for (const [n, r] of things) parts.forEach((p) => { if (hit(R(p), r)) bad.push(`${name(p)} covers ${n}`); });
  if (document.documentElement.scrollWidth > innerWidth + 1 || document.documentElement.scrollHeight > innerHeight + 1) bad.push('the page scrolls');
  return bad;
}
(async () => {
  const browser = await chromium.launch(), home = 'file://' + path.resolve(dir, 'index.html');
  // Side by side: the sizes do not depend on each other.
  await Promise.all(SIZES.map(async (size) => {
    const [w, h] = size, tag = `${w}x${h}`;
    if (onlySize && onlySize !== tag) return;
    const phone = Math.min(w, h) < 500, ctx = await browser.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: 1 }), page = await ctx.newPage();
    page.on('pageerror', (e) => wrong.push(`${tag}: ${e.message}`));
    await page.goto(home); await page.waitForTimeout(1200);
    for (const [name, m] of MOMENTS) {
      if (m) {
        if (name === 'camp') {
          await page.click('text=Start the run'); await page.waitForTimeout(500);
          await page.click('#cineSkip', { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(400);
          await page.screenshot({ path: path.join(out, `${tag}-flyover.png`) });
          await page.evaluate(() => window.__ow.endFly()); await page.waitForTimeout(2400);
        } else await page.evaluate(() => { window.__ow.META.tipsOff = true; document.getElementById('hint').hidden = true; });
        if (m.set) await page.evaluate((o) => { const S = window.TAPOUT.session.getView().state; for (const [k, v] of Object.entries(o)) { if (v && typeof v === 'object' && !Array.isArray(v) && S[k] && typeof S[k] === 'object') Object.assign(S[k], v); else S[k] = v; } window.TAPOUT.session.click('hideModal()'); }, m.set);
        await page.waitForTimeout(700);
        await page.evaluate(() => { if (window.__ow.FLY) window.__ow.endFly(); const b = !document.getElementById('modal').hidden && [...document.querySelectorAll('#card button')].pop(); if (b) b.click(); });
        await page.waitForTimeout(1500);
        if (m.act) { await page.evaluate(m.act); await page.waitForTimeout(500); }
        if (m.say) await page.evaluate((t) => { const e = document.getElementById('log'); e.textContent = t; e.classList.add('on'); }, m.say);
        await page.waitForTimeout(600);
      }
      if (onlyMoment && onlyMoment !== name) continue;
      await page.screenshot({ path: path.join(out, `${tag}-${name}.png`) });
      const info = await page.evaluate(() => ({ shape: document.documentElement.dataset.shape, low: document.documentElement.classList.contains('low') }));
      for (const b of new Set(await page.evaluate(`(${check})(${JSON.stringify({ ...info, size })})`))) wrong.push(`${tag} ${name}: ${b}`);
    }
    await ctx.close();
  }));
  await browser.close();
  console.log(wrong.length ? wrong.join('\n') + `\n${wrong.length} things wrong` : 'Nothing overlaps, nothing is cut off, nothing is too small.');
  process.exit(wrong.length ? 1 : 0);
})();
