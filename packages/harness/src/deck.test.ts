// One deck (brief 11, rule `oneDeck`): sixty-five cards, in our words, dealt all day by one set of rules.
import { beforeEach, describe, expect, it } from 'vitest';
import { deckIds, setBook, setVoice, setDeck, setPresenter, startRun, TAPOUT_RULES, V12_RULES, type RuleSet, type Run } from '@tapout/core';
import { BOOK, TELLINGS, CAST, DECK, RETOLD } from '@tapout/content';
import { runSolo } from './parity/lockstep.ts';

let modal: string | null = null;
beforeEach(() => {
  modal = null;
  setBook(BOOK);
  setVoice(TELLINGS);
  setDeck(DECK, RETOLD);
  setPresenter({ showModal: (html) => (modal = html), hideModal: () => (modal = null) });
});
const start = (rules: Readonly<RuleSet> = TAPOUT_RULES, seed = 'deck'): Run => startRun({ seed, rules, cast: CAST, kit: ['axe', 'saw', 'ferro', 'pot', 'knife', 'sleeping', 'tarp', 'line', 'snare', 'bow'], backstory: { who: 'partner', fear: 'failing' }, name: 'Dan', heightCm: 178, startWeightKg: 88, sex: 'man' });
const at = (state: Record<string, unknown>, rules: Readonly<RuleSet> = TAPOUT_RULES): Run => {
  const run = start(rules);
  Object.assign(run.state, state);
  return run;
};
const choices = (): string[] => [...(modal ?? '').matchAll(/<button[^>]*>(.*?)<\/button>/g)].map((m) => m[1]!.replace(/<[^>]+>/g, '').trim());

describe('the words on the cards', () => {
  const own = DECK.flatMap((c) => [c.title, ...(typeof c.text === 'string' ? [c.text] : c.text.map((t) => t.text)), ...c.choices.flatMap((ch) => [ch.label, ...ch.outcomes.map((o) => o.text)])]);
  const old = Object.values(RETOLD).flatMap((c) => [c.title, ...(typeof c.text === 'string' ? [c.text] : c.text.map((t) => t.text)), ...c.choices.flatMap((ch) => [ch.label, ...(ch.says ?? []).flat(), ...(ch.outcomes ?? []).map((o) => o.text)])]);
  it('are sixty-five, each with a title of its own and at least two answers', () => {
    expect(deckIds()).toHaveLength(65);
    const titles = [...DECK, ...Object.values(RETOLD)].map((c) => c.title);
    expect(new Set(titles).size).toBe(65);
    // The one without a choice is the moment it all goes over the edge: that is what it is about.
    for (const c of [...DECK, ...Object.values(RETOLD)]) if (c.title !== 'Too much') expect(c.choices.length, c.title).toBeGreaterThanOrEqual(2);
  });
  it('have no emojis, no long dashes, no verdicts and no price in the sentence', () => {
    for (const t of [...own, ...old]) {
      expect(t).not.toMatch(/\p{Extended_Pictographic}|[–—]| - |[+−]\d|Verdict/u);
      expect(t).not.toMatch(/\b(morale|stress|willpower|health bar)\b/i);
    }
  });
  it('nudge him one way or another with every answer', () => {
    for (const c of DECK) for (const ch of c.choices) expect(ch.lean, `${c.id}: ${ch.label}`).toBeTruthy();
  });
  it('are the brief\'s ten, to the letter', () => {
    const text = Object.fromEntries(DECK.map((c) => [c.id, c.text]));
    expect(text['wolves']).toBe('Four of them, maybe five. You only ever see the eyes, and only when the fire jumps. Nobody out there is in a hurry.');
    expect(text['mirror']).toBe('The water is flat enough to show you. It takes a second to work out who that is.');
    for (const id of ['wolves', 'hungTree', 'smoke', 'mirror', 'oneSmoke', 'goodHour', 'redLight', 'redOnes', 'birdBook', 'count']) expect(text[id], id).toBeTruthy();
  });
});

describe('when a card is dealt', () => {
  const runs = Array.from({ length: 8 }, (_, i) => runSolo({ seed: `deal-${i}` }, { days: 40, persona: i % 2 ? 'skilled' : 'competent' }, TAPOUT_RULES, CAST));
  const history = runs.map((r) => (r.state.cardHistory ?? []) as Array<{ id: string; day: number; hour?: number }>);
  it('is at most three times a day, and never two heavy ones', () => {
    const heavy = new Set([...DECK.map((c) => [c.id, c.heavy] as const), ...Object.entries(RETOLD).map(([id, c]) => [id, c.heavy] as const)].filter(([, h]) => h).map(([id]) => id));
    for (const h of history) {
      expect(h.length).toBeGreaterThan(4);
      const days = new Map<number, string[]>();
      for (const c of h) days.set(c.day, [...(days.get(c.day) ?? []), c.id]);
      for (const ids of days.values()) {
        expect(ids.length).toBeLessThanOrEqual(3);
        expect(ids.filter((id) => heavy.has(id) && id !== 'brokenTooth').length).toBeLessThanOrEqual(1);
      }
    }
  });
  it('never repeats a card more often than that card allows', () => {
    for (const h of history) for (const c of DECK) expect(h.filter((x) => x.id === c.id).length, c.id).toBeLessThanOrEqual(c.times ?? 1);
  });
  it('waits three hours after the last one', () => {
    const run = at({ day: 9, hour: 12, lastCardHour: 9 * 24 + 10, quiet: { at: 9 * 24 + 9, loc: 'camp', day: 9 } });
    for (let i = 0; i < 60 && run.state.hour < 12.9; i += 1) {
      run.state.hour += 0.01;
      run.call('nightCheck');
      expect(modal).toBeNull();
    }
  });
  it('does not come from opening and closing things: time has to have passed', () => {
    const run = at({ day: 9, hour: 12, quiet: { at: 9 * 24 + 12, loc: 'camp', day: 9 } });
    for (let i = 0; i < 200; i += 1) run.call('nightCheck');
    expect(modal).toBeNull();
  });
  it('in the night, comes before the morning, and the morning still comes', () => {
    const run = at({ day: 9 });
    let dealt = false;
    for (let i = 0; i < 80 && !dealt; i += 1) {
      Object.assign(run.state, { lastCardHour: 0, cardsToday: 0, heavyDay: 0, cardCooldowns: {}, cardsFiredOnce: {}, cardHistory: [] });
      dealt = run.call('dealNight', ['The kettle froze.']) as boolean;
    }
    expect(dealt).toBe(true);
    expect(run.state.cardHour === 23.5 || run.state.cardHour < 5).toBe(true);
    expect(choices().length).toBeGreaterThanOrEqual(2);
    modal = null;
    run.call('nightCheck');
    expect(modal).not.toBeNull();
    expect(run.state.cardHour).toBeNull();
    expect(run.state.morning).toBeNull();
  });
  it('is never a card of ours in v12', () => {
    const run = at({ day: 9, hour: 12 }, V12_RULES);
    for (const c of DECK) expect((run.call('deckCard', c.id) as { trigger: () => boolean }).trigger(), c.id).toBe(false);
    expect(run.call('deckCheck')).toBe(false);
    expect(run.call('dealNight', [])).toBe(false);
    expect('deckOut' in run.state || 'morning' in run.state).toBe(false);
  });
});

describe('the pack at the edge of the light', () => {
  const trigger = (run: Run): boolean => (run.call('deckCard', 'wolves') as { trigger: () => boolean }).trigger();
  it('never turns up before day 6', () => {
    expect(trigger(at({ day: 9 }))).toBe(true);
    expect(trigger(at({ day: 5 }))).toBe(false);
  });
  it('costs four firewood to keep them off till dawn', () => {
    const run = at({ day: 9 });
    run.state.stock.firewood = 9;
    run.call('resolveCardChoice', 'wolves', 0);
    expect(run.state.stock.firewood).toBe(5);
    expect(modal).toContain('count what');
  });
  it('gets at the rack when there are no walls to trust', () => {
    const run = at({ day: 9, structure: 0, rackTier: 1 });
    run.call('resolveCardChoice', 'wolves', 1);
    expect(run.state.rackTier).toBe(0);
    expect(modal).toContain('taken apart');
  });
  it('does not offer a pot he does not have', () => {
    const run = at({ day: 9 });
    run.state.kit.delete('pot');
    run.call('dealCard', 'wolves');
    expect(choices().join('|')).not.toContain('pot');
    expect(choices()).toHaveLength(2);
  });
});

describe('what an answer leaves behind', () => {
  it('the good light: the next job outside costs half, once', () => {
    const run = at({ day: 6, hour: 10, energy: 100, maxEnergy: 100 });
    const idx = DECK.find((c) => c.id === 'goodHour')!.choices.findIndex((c) => c.outcomes[0]!.fx?.does?.includes('goodLight'));
    expect(idx).toBeGreaterThanOrEqual(0);
    run.call('resolveCardChoice', 'goodHour', idx);
    expect(run.state.goodLight).toBe(true);
    const job = (): number => { Object.assign(run.state, { energy: 100, hour: 10 }); run.call('actWoodCamp'); return 100 - run.state.energy; };
    const half = job();
    expect(run.state.goodLight).toBe(false);
    expect(job()).toBeGreaterThanOrEqual(half * 1.5);
  });
  it('half of everything: a meal takes half the meat for three days', () => {
    const run = at({ day: 21 });
    const idx = DECK.find((c) => c.id === 'count')!.choices.findIndex((c) => c.outcomes[0]!.fx?.does?.includes('halfRations'));
    run.call('resolveCardChoice', 'count', idx);
    expect(run.state.halfUntil).toBe(24);
    expect(run.state.modifiers.some((m: { id: string }) => m.id === 'halfRations')).toBe(true);
  });
  it('a card can hurt, but never kill', () => {
    const run = at({ day: 21, health: 3 });
    for (let i = 0; i < 40; i += 1) { run.state.health = 3; run.call('resolveCardChoice', 'smoke', 1); expect(run.state.health).toBeGreaterThan(0); }
  });
});
