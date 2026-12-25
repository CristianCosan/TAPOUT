// Short words that rise from him when something was gained. Only gains: what it cost is on the button.
import type { Loose } from './loose.ts';
import { G } from './state.ts';
import { INK, SNOW, css, type Pen } from './world/ink.ts';

interface Pop { t: string; b: number; i: number }
const pops: Pop[] = [];
let at: () => readonly [number, number, number] = () => [780, 560, 1];
/** Where they rise from, and how big a letter is in the drawing. */
export const popsFrom = (f: typeof at): void => {
  at = f;
};
export function drawPops(g: Pen): void {
  const now = performance.now() / 1000;
  for (let i = pops.length - 1; i >= 0; i--) if (now - pops[i]!.b > 2.4) pops.splice(i, 1);
  if (!pops.length) return;
  const [x, y, k] = at();
  g.save();
  g.font = `700 ${30 * k}px "Barlow Condensed",sans-serif`;
  g.textAlign = 'center';
  g.lineJoin = 'round';
  for (const p of pops) {
    const age = now - p.b;
    if (age < 0) continue;
    const a = age < 0.2 ? age / 0.2 : 1 - Math.max(0, age - 1.6) / 0.8;
    g.lineWidth = 6 * k;
    g.strokeStyle = css(INK, 0.75 * a);
    g.strokeText(p.t, x, y - p.i * 36 * k - age * 24 * k);
    g.fillStyle = css(SNOW, a);
    g.fillText(p.t, x, y - p.i * 36 * k - age * 24 * k);
  }
  g.restore();
}
const STORE: Record<string, string> = { wood: 'logs', raw: 'lake water', water: 'clean water' };
const BAR: Record<string, string> = { energy: 'energy', health: 'health', hunger: 'food', thirst: 'water', warmth: 'warmth', morale: 'morale', stress: 'stress' };
export function popResult(r: Loose): void {
  const parts: string[] = [];
  for (const [k, v] of Object.entries((r.bars || {}) as Record<string, number>)) {
    const d = Math.round(v);
    if (BAR[k] && (k === 'stress' ? d < 0 : d > 0)) parts.push(k === 'stress' ? 'less stress' : `+${d} ${BAR[k]}`);
  }
  for (const [k0, v] of Object.entries((r.stores || {}) as Record<string, number>)) {
    const d = Math.round(v), k = k0.replace(/^inv-/, '');
    if (d > 0) parts.push(`+${d} ${STORE[k] || k}`);
  }
  const now = performance.now() / 1000;
  // Above whatever is still in the air, so two quick jobs never print over each other. The oldest go when it gets crowded.
  const up = pops.filter((p) => now - p.b < 1.8);
  pops.splice(0, pops.length, ...up.slice(-3).map((p, i) => ({ ...p, i })));
  const from = pops.length;
  parts.slice(0, 5).forEach((t, i) => pops.push({ t: t.toUpperCase(), b: now + i * 0.12, i: from + i }));
}
export const popsUp = (): number => (G.S ? pops.length : 0);
