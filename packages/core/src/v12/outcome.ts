// The second face of every choice (outcomeCards; brief A3): what happened, what it cost or gave, one button.
// v12 wrote the answer to the biggest choices in one line of the log, starting with "Verdict:". Not in v12.

import { meatCount, berryCount } from './food.ts';
import { showScene } from './scene.ts';
import { S } from './state.ts';

/** What the player can see change. Will is never a number, so it only ever goes up or down. */
export function gauge(): Record<string, number> {
  return {
    meat: meatCount() + S.smoked, berries: berryCount(), water: S.water, firewood: S.stock.firewood, logs: S.stock.wood,
    arrows: S.arrows, health: S.health, food: S.hunger, thirst: S.thirst, warmth: S.warmth, energy: S.energy, morale: S.morale, stress: S.stress, will: S.resolve,
  };
}
/** Signed whole numbers, the biggest first, nothing that rounds away. */
export function changes(before: Record<string, number>): Array<{ what: string; n: number }> {
  const after = gauge();
  return Object.keys(before)
    .map((what) => { const d = after[what]! - before[what]!; return { what, n: what === 'will' ? (Math.abs(d) >= 1 ? Math.sign(d) : 0) : Math.sign(d) * Math.round(Math.abs(d)) }; })
    .filter((c) => c.n !== 0)
    .slice(0, 6);
}
/** v12's own lines, without its word for them. */
export const plainly = (t: string): string => {
  const s = t.replace(/^🌊\s*/u, '').replace(/^Verdict:\s*/, '');
  return s.charAt(0).toUpperCase() + s.slice(1);
};
export function showOutcome(id: string, title: string, text: string, before: Record<string, number>, onclick = 'hideModal()', label = 'Go on'): void {
  showScene({ kind: 'outcome', id, title, lines: [{ text: plainly(text) }], choices: [{ label, onclick }], changes: changes(before) });
}
