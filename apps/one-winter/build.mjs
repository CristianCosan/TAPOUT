// Builds the game from one source into:
//   dist/page/                 the folder a browser link or the Windows app opens (index.html, game.js, fonts, voice)
//   dist/TAP-OUT-<version>.html   the whole game in one file, voice and fonts included, for a double-click offline
//
//   node build.mjs            both
//   node build.mjs --page     only the folder (what the Windows build needs)
//   node build.mjs --serve    the folder, rebuilt on every change, at http://localhost:5173
import { build, context } from 'esbuild';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const args = new Set(process.argv.slice(2));
const version = JSON.parse(readFileSync(join(here, '../../package.json'), 'utf8')).version;
const page = join(here, 'dist/page');
const options = {
  entryPoints: [join(here, 'src/main.ts')], bundle: true, format: 'iife', target: 'es2022', minify: !args.has('--serve'),
  outfile: join(page, 'game.js'), logLevel: 'warning', charset: 'utf8',
};

function assets() {
  mkdirSync(page, { recursive: true });
  cpSync(join(here, 'public'), page, { recursive: true });
  const css = readFileSync(join(here, 'src/style.css'), 'utf8');
  writeFileSync(join(page, 'game.css'), css);
  writeFileSync(join(page, 'index.html'), html());
}
const html = () => readFileSync(join(here, 'src/index.html'), 'utf8').replaceAll('{{version}}', version);

/** Everything inside one file: the script, the style, the fonts and every recording. */
function oneFile() {
  const data = (file, type) => `data:${type};base64,${readFileSync(file).toString('base64')}`;
  const fonts = readFileSync(join(page, 'fonts/fonts.css'), 'utf8')
    .replace(/url\(["']?([^"')]+)["']?\)/g, (_, f) => `url(${data(join(page, 'fonts', f), 'font/woff2')})`);
  const voice = Object.fromEntries(readdirSync(join(page, 'voice')).filter((f) => f.endsWith('.ogg'))
    .map((f) => [f.slice(0, -4), readFileSync(join(page, 'voice', f)).toString('base64')]));
  const js = readFileSync(join(page, 'game.js'), 'utf8').replaceAll('</script', '<\\/script');
  const put = (text, from, to) => { if (!text.includes(from)) throw new Error(`index.html: ${from} not found`); return text.replace(from, () => to); };
  let out = html();
  out = put(out, 'href="favicon.png"', `href="${data(join(page, 'favicon.png'), 'image/png')}"`);
  out = put(out, '<link rel="stylesheet" href="fonts/fonts.css">', `<style>${fonts}</style>`);
  out = put(out, '<link rel="stylesheet" href="game.css">', `<style>${readFileSync(join(page, 'game.css'), 'utf8')}</style>`);
  out = put(out, '<script src="game.js"></script>', `<script>window.TAPOUT_VOICE=${JSON.stringify(voice)}</script>\n<script>${js}</script>`);
  const file = join(here, `dist/TAP-OUT-${version}.html`);
  writeFileSync(file, out);
  return file;
}

if (args.has('--serve')) {
  const ctx = await context(options);
  assets();
  await ctx.watch();
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css', '.ogg': 'audio/ogg', '.woff2': 'font/woff2' };
  createServer((q, r) => {
    assets();
    const f = join(page, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'));
    if (!f.startsWith(page) || !existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream' });
    r.end(readFileSync(f));
  }).listen(5173, () => console.log('http://localhost:5173'));
} else {
  rmSync(join(here, 'dist'), { recursive: true, force: true });
  await build(options);
  assets();
  console.log(`built ${page}`);
  if (!args.has('--page')) console.log(`built ${oneFile()}`);
}
