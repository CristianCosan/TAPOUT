// Pictures of the drawing itself: every pose of the man, and each place in five seasons at four hours.
//   node scripts/sheets.cjs <output folder> [one of them]
const path = require('path'), fs = require('fs');
const { chromium } = require('playwright'), { build } = require('esbuild');

(async () => {
  const out = process.argv[2];
  if (!out) throw new Error('usage: node scripts/sheets.cjs <output folder>');
  fs.mkdirSync(out, { recursive: true });
  const js = await build({ entryPoints: [path.join(__dirname, '../apps/one-winter/src/world/sheets.ts')], bundle: true, format: 'iife', write: false });
  const browser = await chromium.launch(), page = await browser.newPage(), errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setContent('<body style="margin:0"></body>');
  await page.addScriptTag({ content: js.outputFiles[0].text });
  const only = process.argv[3];
  for (const [name, call] of [['poses', 'poses()'], ['beasts', 'beasts()'], ['camp', "places('camp')"], ['shore', "places('shore')"], ['woods', "places('woods')"]].filter((q) => !only || q[0] === only)) {
    const url = await page.evaluate(`SHEETS.${call}.toDataURL('image/jpeg', 0.86)`);
    fs.writeFileSync(path.join(out, name + '.jpg'), Buffer.from(url.split(',')[1], 'base64'));
    console.log(name + '.jpg');
  }
  await browser.close();
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
})().catch((e) => { console.error(e); process.exit(1); });
