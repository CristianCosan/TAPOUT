// Puts the built page (apps/one-winter) where the Electron window loads it: apps/desktop/renderer.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const game = path.resolve(__dirname, '../../one-winter');
const target = path.resolve(__dirname, '../renderer');
execFileSync(process.execPath, [path.join(game, 'build.mjs'), '--page'], { stdio: 'inherit' });
fs.rmSync(target, { recursive: true, force: true });
fs.cpSync(path.join(game, 'dist/page'), target, { recursive: true });
console.log('renderer built from apps/one-winter');
