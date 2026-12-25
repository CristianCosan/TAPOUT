// Every label, price, reason and small window of the rules, as the page prints it: plain words, no dashes, no decimals.
import { describe, expect, it } from 'vitest';
import { TAPOUT_RULES, actionPanel, liveModifiers } from '@tapout/core';
import { CAST, STATE_TEXT, tidy } from '@tapout/content';
import { runSolo } from './parity/lockstep.ts';

const noPictures = (s: string): string => s.replace(/(\d)\s*⚡/g, '$1 energy').replace(/[\p{Extended_Pictographic}️‍]/gu, '').trim();
const shown = new Set<string>(), states = new Map<string, string>();
const personas = ['skilled', 'competent', 'survivor', 'random'] as const;
for (let i = 0; i < 16; i += 1) runSolo({ seed: `labels-${i}` }, {
  days: 45, persona: personas[i % 4]!,
  onStep: (S, _h, modal) => {
    if (modal && !modal.includes('data-scene')) for (const t of modal.split(/<[^>]+>/)) if (t.trim()) shown.add(tidy(noPictures(t)).replace(/\d+/g, '7'));
    for (const m of [...S.modifiers, ...liveModifiers()]) states.set(m.id, m.label);
    if (S.decisions === undefined || shown.size % 3 === 0) for (const a of actionPanel()) for (const t of [a.label, a.detail]) if (t) shown.add(tidy(noPictures(String(t))).replace(/\d+/g, '7'));
  },
}, TAPOUT_RULES, CAST);

describe('the small print', () => {
  it('has something to look at', () => expect(shown.size).toBeGreaterThan(200));
  it('has no dash between two halves of a sentence', () => expect([...shown].filter((t) => / - |[—–]/.test(t))).toEqual([]));
  it('has no decimals', () => expect([...shown].filter((t) => /\d[.,]\d/.test(t))).toEqual([]));
  it('does not talk like a design document', () => expect([...shown].filter((t) => /draft|session|commitment|regular|actively|relocate|this run|debuff|Verdict|resolve\b/i.test(t))).toEqual([]));
  it('has a name and a sentence of our own for every state the rules name', () =>
    expect([...states].filter(([id, label]) => id !== 'vow' && !STATE_TEXT[id] && /\p{Extended_Pictographic}/u.test(label)).map(([id]) => id)).toEqual([]));
});
