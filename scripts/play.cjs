// Whole runs through the real screen: it looks at the page, clicks what a player could click, and nothing else.
//
//   node scripts/play.cjs <page folder> [--runs 12] [--at-once 4] [--shape wide|tall|phone] [--seed 1] [--reopen 0.01] [--minutes 8] [--read folder]
//
// Every click lands on a button that is really on top at that spot. It says so when a button is covered, when nothing
// answers any more, when the picture goes blank, when the page throws, and, with --reopen, when closing and opening the
// game again does not bring back exactly the same moment. Exits with 1 if anything was wrong.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), http = require('http');
const args = process.argv.slice(2), arg = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
const dir = args[0], RUNS = +arg('runs', 12), LANES = +arg('at-once', 4), REOPEN = +arg('reopen', 0), LIMIT = +arg('minutes', 8) * 60_000, READ = arg('read', ''), SEED = +arg('seed', 1);
const SHAPES = { wide: [1600, 900], tall: [1080, 1920], phone: [390, 844] }, only = arg('shape', '');
if (!dir) { console.error('usage: node scripts/play.cjs <page folder>'); process.exit(1); }
if (READ) fs.mkdirSync(READ, { recursive: true });

/** Runs in the page. One look, one click; tells what it did. */
function brain({ seed, style }) {
  let a = seed * 2654435761 >>> 0;
  const R = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const $ = (i) => document.getElementById(i), W = { trouble: [], seen: 0, same: 0, sig: '', blank: 0, steps: 0, log: [], cards: [], shown: '' };
  const V = () => window.TAPOUT.session.getView(), S = () => V()?.state ?? null;
  addEventListener('error', (e) => W.trouble.push(`threw: ${e.message}`));
  addEventListener('unhandledrejection', (e) => W.trouble.push(`threw: ${e.reason?.message ?? e.reason}`));
  const say = (t) => { if (!W.trouble.includes(t)) W.trouble.push(t); };
  /** Clicks it the way a finger does: only if it is the thing under that spot. */
  const hit = (b) => {
    b.scrollIntoView({ block: 'nearest' });
    const r = b.getBoundingClientRect(), x = r.left + r.width * (0.2 + R() * 0.6), y = r.top + r.height * (0.3 + R() * 0.4), top = document.elementFromPoint(x, y);
    if (!top || !(b.contains(top) || top.contains(b) && top.tagName === 'BUTTON')) return top ? `${top.id || top.className || top.tagName}` : 'nothing';
    const o = { bubbles: true, clientX: x, clientY: y, pointerId: 1, isPrimary: true };
    top.dispatchEvent(new PointerEvent('pointerdown', o)); top.dispatchEvent(new PointerEvent('pointerup', o));
    top.dispatchEvent(new MouseEvent('click', { ...o, cancelable: true }));
    return '';
  };
  const press = (b, what) => { const c = hit(b); if (c) { W.covered = (W.covered ?? 0) + 1; if (W.covered > 25) { say(`"${b.textContent.trim().slice(0, 40)}" is under ${c}`); W.covered = 0; } return ''; } W.covered = 0; return what ?? b.textContent.trim().slice(0, 50); };
  const list = () => [...document.querySelectorAll('.act:not([disabled])')].filter((b) => !b.classList.contains('off') && b.getClientRects().length);
  const act = (re) => list().find((b) => re.test(b.textContent));
  function plan() {
    const s = S(), at = (re, w) => { const b = act(re); return b && R() < w ? b : null; }, meat = s.meatQ.reduce((n, e) => n + e.n, 0) + s.smoked;
    if (R() < 0.02) { const t = [...document.querySelectorAll('.own,.bar,.cond')]; const b = t[Math.floor(R() * t.length)]; if (b) return b; }
    if (R() < 0.01) return $('optBtn');
    const wild = style === 'wild' ? 0.5 : 0.12;
    if (R() < wild) { const l = list(); return l[Math.floor(R() * l.length)] ?? null; }
    const go = (n) => [...document.querySelectorAll('#map button')].find((b) => b.textContent.startsWith(n) && !b.disabled) ?? null;
    const late = s.hour >= 19.5 || s.energy < 9;
    if (late && s.loc === 'camp') return at(/^(Stoke|Light) fire/, s.fireH < 7 ? 1 : 0) || at(/^Eat|^Cook|^Boil/, 0.6) || act(/^Sleep|Turn in/) || null;
    if (late) return act(/^Sleep|Head back/) || go('Camp');
    return at(/^Take the shot|Follow/, 0.95) || at(/^Drink|^Eat/, s.thirst < 60 || s.hunger < 60 ? 0.8 : 0.1) || at(/^Boil|^Cook|^Smoke/, 0.8) || at(/^Light fire/, 0.7) || at(/^Stoke/, s.fireH < 3 ? 0.8 : 0.05)
      || at(/^Check|Carve|Haul|Lift/, 0.8) || at(/^Fetch water/, s.rawWater + s.water < 2 ? 0.9 : 0.05) || at(/^Set a (snare|fishing)/, 0.35) || at(/helter|ean-to|hut|wall|roof|rack|cache|pit/i, 0.5)
      || at(/^Feed|^Talk|^Write|^Sit|^Play|^Mark/, 0.12) || at(/firewood/, s.stock.firewood < 8 ? 0.6 : 0.1) || at(/logs/, s.stock.wood < 5 ? 0.6 : 0.05) || at(/tinder|moss|rocks|clay|Forage|Scout/, 0.25)
      || (R() < 0.35 ? go(['Camp', 'Shore', 'Woods'][Math.floor(R() * 3)]) : null) || list()[Math.floor(R() * list().length)] || act(/^Sleep|Turn in|Head back/);
  }
  function blank() {
    const c = $('live'), q = document.createElement('canvas'); q.width = 24; q.height = 14;
    const g = q.getContext('2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, 24, 14);
    const d = g.getImageData(0, 0, 24, 14).data; let lo = 255, hi = 0;
    for (let i = 0; i < d.length; i += 4) { const v = d[i] + d[i + 1] + d[i + 2]; lo = Math.min(lo, v / 3); hi = Math.max(hi, v / 3); }
    return hi - lo < 4;
  }
  const read = (t) => { t = t.replace(/\s+/g, ' ').trim(); if (t && t !== W.shown) { W.shown = t; const s = S(); W.log.push(`${s ? `day ${s.day} ${s.hour.toFixed(1)}` : '-'} | ${t}`); } };
  W.step = () => {
    W.steps++;
    const s = S();
    if (W.steps % 40 === 0 && $('fly').hidden && !document.querySelector('.crash') && s && !s.over && window.__ow.lookShown?.() !== null && blank()) { if (++W.blank > 3) say(`the picture is blank on day ${s.day} at ${s.loc}`); } else if (W.steps % 40 === 0) W.blank = 0;
    if (!document.body.innerText.trim() && $('fly').hidden) say('the page is empty');
    const sig = `${s?.day} ${s?.hour} ${s?.energy} ${s?.log?.length} ${s?.loc} ${$('card').textContent.slice(0, 60)} ${$('modal').hidden} ${$('optsM').hidden} ${$('pop').hidden} ${$('cine').hidden} ${$('cineT').textContent} ${$('fly').hidden} ${Math.round(window.__ow.him.x)}`;
    if (sig === W.sig) { if (++W.same > 60 && !W.told && performance.now() - W.since > 6000) { W.told = true; say(`stuck on day ${s?.day} at ${s?.loc}: card "${$('modal').hidden ? '' : $('card').textContent.slice(0, 80)}", ${list().length} actions`); } } else { W.same = 0; W.told = false; W.sig = sig; W.since = performance.now(); }
    if (!$('optsM').hidden) { const b = [...document.querySelectorAll('#optsC button')].filter((x) => /Close|Back|Done|Go on/i.test(x.textContent)).pop(); return b ? press(b) : (document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })), 'esc'); }
    if (!$('cine').hidden) { read($('cineT').textContent); return press($('cineSkip').hidden ? $('cine') : $('cineSkip'), 'cine'); }
    if (!$('fly').hidden) return press($('fly'), 'fly');
    if (!$('modal').hidden) {
      read($('card').innerText);
      const bs = [...document.querySelectorAll('#card button:not([disabled])')].filter((b) => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden');
      if (s?.over && W.end === undefined) W.end = { day: s.day, cause: s.cause };
      if (s?.over && V().endScreen && !V().modal && bs.length) { W.done = true; return 'the end'; }
      if (!bs.length) return press($('card'), 'card');
      const bad = /Press it|Make the call|Call it|Tap out|Yes, call|Save this|Delete|Leave the|Throw/i, ok = bs.filter((b) => !bad.test(b.textContent) || R() < 0.06);
      const l = ok.length ? ok : bs, fwd = l.filter((b) => !b.classList.contains('keep'));
      const b = (fwd.length ? fwd : l)[Math.floor(R() * (fwd.length || l.length))];
      return press(b);
    }
    if (!$('aim').hidden) return press($('live'), 'loose');
    if (!$('pop').hidden) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return 'esc pop'; }
    if (!$('hint').hidden) { read($('hint').innerText); return press($('hintOk')); }
    read($('log').innerText);
    if (window.__ow.him.job) return press($('live'), 'hurry');
    const b = plan();
    return b ? press(b) : '';
  };
  W.go = async (ms, reopen) => {
    const end = performance.now() + ms;
    while (performance.now() < end && !W.done && W.trouble.length < 4) {
      const did = W.step();
      (W.trail ??= []).push(did); if (W.trail.length > 14) W.trail.shift();
      if (reopen && !S()?.over && S()?.day && R() < reopen) return { reopen: true };
      await new Promise((r) => (W.steps % 3 ? setTimeout(r, 0) : requestAnimationFrame(() => r())));
    }
    return { done: !!W.done, trouble: W.trouble, steps: W.steps, day: S()?.day, end: W.end, trail: W.trail };
  };
  window.PLAY = W;
}
/** Everything the run holds, except what is only a clock on the wall. */
const moment = () => { const v = window.TAPOUT.session.getView(), s = v?.state; const { day, open, ...land } = JSON.parse(localStorage.getItem('oneWinter.x') || '{}'); return JSON.stringify({ land, s, modal: v.modal ? v.modal.length : 0, card: document.getElementById('modal').hidden ? '' : document.getElementById('card').innerText.trim().slice(0, 200) }, (k, x) => (x instanceof Set ? [...x] : typeof x === 'number' ? Math.round(x * 1e6) / 1e6 : x)); };

// Over http, on this machine only: several windows on file:// at once lose each other's saves on a reload, in the test browser.
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.json': 'application/json' };
const web = http.createServer((q, r) => {
  const f = path.join(path.resolve(dir), decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(path.resolve(dir)) || !fs.existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] ?? 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
});
(async () => {
  await new Promise((r) => web.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(), wrong = [], ends = {}, days = []; let next = 0, reopened = 0, steps = 0; const t0 = Date.now();
  const lane = async () => {
    while (next < RUNS) {
      const n = next++, seed = SEED + n, shape = only || ['wide', 'tall', 'phone'][n % 3], [w, h] = SHAPES[shape], style = n % 4 === 3 ? 'wild' : 'careful', name = `run ${seed} (${shape}, ${style})`; let last = '';
      const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: shape === 'phone', reducedMotion: 'no-preference' }), p = await c.newPage();
      p.on('pageerror', (e) => wrong.push(`${name}: threw ${e.message.split('\n')[0]}`));
      p.on('console', (m) => { if (m.type() === 'error') wrong.push(`${name}: console ${m.text().slice(0, 200)}`); });
      await p.addInitScript(() => { if (!localStorage.getItem('oneWinter.prefs')) localStorage.setItem('oneWinter.prefs', JSON.stringify({ fast: true, sound: false })); });
      const url = `http://127.0.0.1:${web.address().port}/`;
      try {
        await p.goto(url); await p.waitForFunction(() => window.__ow && window.TAPOUT); await p.evaluate(brain, { seed, style });
        const until = Date.now() + LIMIT; let out, part = 0; last = '';
        while (Date.now() < until) {
          out = await p.evaluate(([ms, r]) => window.PLAY.go(ms, r), [Math.min(20_000, until - Date.now()), REOPEN]);
          if (READ) fs.appendFileSync(path.join(READ, `run-${seed}.txt`), (await p.evaluate(() => window.PLAY.log.splice(0))).join('\n') + '\n');
          if (out.reopen) {
            const settled = async () => { let x = '', y = await p.evaluate(moment); const half = (m) => /"modal":[1-9]\d*,"card":""/.test(m); for (let i = 0; i < 20 && (x !== y || half(y)); i++) { x = y; await p.waitForTimeout(180); /* past the flight over the land, as a player would */ if (await p.evaluate(() => { const f = document.getElementById('fly'); if (f.hidden) return false; f.click(); return true; })) { x = ''; continue; } y = await p.evaluate(moment); } return y; };
            const was = await settled(), log = await p.evaluate(() => ({ steps: window.PLAY.steps, trouble: window.PLAY.trouble }));
            if (log.trouble.length) wrong.push(`${name}: ${log.trouble.join('; ')}`);
            steps += log.steps; const held = await p.evaluate(() => { const s = window.TAPOUT.session.getView().state; return `day ${s.day} ${s.hour.toFixed(1)}, keys ${Object.keys(localStorage).map((k) => `${k} ${localStorage[k].length}`).join(', ')}`; }); last = held; await p.reload(); await p.waitForFunction(() => window.__ow && window.TAPOUT);
            const k = p.getByRole('button', { name: /^(Continue|Go on with|Back to the run)/ }).first(); await k.waitFor({ timeout: 4000 }); await k.click();
            const is = await settled(); reopened++;
            if (was !== is) { let i = 0; while (was[i] === is[i]) i++; wrong.push(`${name}: reopened somewhere else: ...${was.slice(Math.max(0, i - 60), i + 60)} | ...${is.slice(Math.max(0, i - 60), i + 60)}`); }
            await p.evaluate(brain, { seed: seed + 1000 * ++part, style }); continue;
          }
          if (out.done || out.trouble.length) break;
        }
        steps += out?.steps ?? 0;
        if (out?.trouble?.length) { wrong.push(`${name}: ${out.trouble.join('; ')} [${out.trail.join(' > ')}]`); if (READ) await p.screenshot({ path: path.join(READ, `run-${seed}.png`) }); }
        const e = out?.end; ends[e ? e.cause : 'still going'] = (ends[e ? e.cause : 'still going'] ?? 0) + 1; days.push(e?.day ?? out?.day ?? 0);
        if (!e && !out?.trouble?.length) console.log(`${name}: day ${out?.day} when the time was up, after ${out?.steps} looks`);
      } catch (e) { wrong.push(`${name}: ${e.message.split('\n')[0]} (${await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 160)).catch(() => 'page gone')}) ${last}`); if (READ) await p.screenshot({ path: path.join(READ, `run-${seed}.png`) }).catch(() => {}); }
      await c.close();
    }
  };
  await Promise.all(Array.from({ length: LANES }, lane)); await b.close(); web.close();
  days.sort((x, y) => x - y);
  console.log(`${RUNS} runs, ${steps} looks, ${((Date.now() - t0) / 1000).toFixed(0)} s. Days ${days[0]} to ${days.at(-1)}, middle ${days[days.length >> 1]}. Endings: ${Object.entries(ends).map(([k, v]) => `${k} ${v}`).join(', ')}.${REOPEN ? ` Closed and opened again ${reopened} times.` : ''}`);
  if (wrong.length) { console.log(`${wrong.length} things wrong:`); for (const x of wrong.slice(0, 30)) console.log(' -', x); process.exit(1); }
  console.log('Nothing wrong.');
})();
