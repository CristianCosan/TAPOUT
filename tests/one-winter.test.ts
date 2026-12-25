import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// The three builds come from one source: a folder for the web page and the Windows app, and one file that holds everything.
const app = new URL('../apps/one-winter/', import.meta.url);
const version = (JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')) as { version: string }).version;

describe('the builds', () => {
  execFileSync(process.execPath, [new URL('build.mjs', app).pathname]);
  const page = readFileSync(new URL('dist/page/index.html', app), 'utf8');
  const one = readFileSync(new URL(`dist/TAP-OUT-${version}.html`, app), 'utf8');

  it('make a page that loads only its own files', () => {
    expect(page.startsWith('<!doctype html>')).toBe(true);
    const asks = [...page.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
    expect(asks.sort()).toEqual(['favicon.png', 'fonts/fonts.css', 'game.css', 'game.js']);
    for (const f of asks) expect(existsSync(new URL(`dist/page/${f}`, app)), f).toBe(true);
    for (const f of ['BarlowCondensed-500', 'BarlowCondensed-700', 'AtkinsonHyperlegible-400', 'AtkinsonHyperlegible-700']) {
      expect(existsSync(new URL(`dist/page/fonts/${f}.woff2`, app))).toBe(true);
    }
  });

  it('make one file that asks for nothing outside itself, with every recording in it', () => {
    const outside = one.replace(/<script>[\s\S]*?<\/script>/g, '').match(/(?:src|href)="(?!data:)[^"]*"|url\((?!["']?data:)[^)]*\)/g);
    expect(outside).toBeNull();
    const clips = readdirSync(new URL('public/voice/', app)).filter((f) => f.endsWith('.ogg'));
    expect(clips.length).toBeGreaterThan(300);
    for (const f of clips) expect(one.includes(`"${f.slice(0, -4)}":"`), f).toBe(true);
  });

  it('ship no outside library, only the two fonts with their licences', () => {
    const pkg = JSON.parse(readFileSync(new URL('package.json', app), 'utf8')) as { dependencies: Record<string, string> };
    expect(Object.keys(pkg.dependencies).every((n) => n.startsWith('@tapout/'))).toBe(true);
    expect(readdirSync(new URL('public/fonts/', app)).filter((f) => f.startsWith('OFL-'))).toHaveLength(2);
  });
});
