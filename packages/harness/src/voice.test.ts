// oneVoice (brief 10): v12's sentences on their way to the player.
import { beforeEach, describe, expect, it } from 'vitest';
import { readScene, setBook, setDeck, setPresenter, setVoice, startRun, TAPOUT_RULES, type RuleSet, type Run } from '@tapout/core';
import { BOOK, CAST, DECK, RETOLD, TELLINGS } from '@tapout/content';
import { resolveRunOptions } from './legacy/legacy-game.ts';

let page = '';
beforeEach(() => {
  setBook(BOOK); setVoice(TELLINGS); setDeck(DECK, RETOLD);
  page = '';
  setPresenter({ showModal: (html) => { page = html; }, hideModal: () => { page = ''; } });
});
const start = (seed: string, off: Partial<RuleSet> = {}): Run => startRun({ ...resolveRunOptions({ seed }), rules: { ...TAPOUT_RULES, ...off }, cast: CAST });
const said = (run: Run): string => run.state.log[0]?.msg ?? '';

describe('one voice', () => {
  it('leaves v12\'s words alone with the switch off', () => {
    const run = start('off', { oneVoice: false });
    run.call('log', 'Empty. Nothing in the snare.', 'sys');
    expect(said(run)).toBe('Empty. Nothing in the snare.');
    run.call('showNightModal', ['🐿 Something was here.']);
    expect(page).toContain('Something was here.');
    expect(readScene(page)).toBeNull();
  });
  it('makes one short morning of a night\'s notes', () => {
    const run = start('on');
    run.state.day = 6;
    run.call('showNightModal', ['🐿 The sassy pine marten got into your stores in the night. −3 food.', '😴 A quiet night. You slept alright.', '🌧 Rain all night.']);
    const m = readScene(page)!;
    expect(m.kind).toBe('morning');
    expect(m.title).toBe('Day 6');
    expect(m.lines.length).toBeGreaterThan(0);
    expect(m.lines.length).toBeLessThanOrEqual(3);
    expect(m.lines.map((l) => l.text).join(' ').split(/\s+/).length).toBeLessThanOrEqual(60);
    expect(m.lines.map((l) => l.text).join(' ')).not.toMatch(/\d/);
  });
  it('changes no number: the same run ends the same way with either set of words', () => {
    const play = (off: Partial<RuleSet>): unknown => {
      const run = start('same', off);
      for (const act of ['actFirewood', 'actBoil', 'actRest', 'actSitWatch']) if (run.call(act) !== undefined) continue;
      const { hunger, thirst, energy, stress, stock } = run.state;
      return { hunger, thirst, energy, stress, stock };
    };
    expect(play({})).toEqual(play({ oneVoice: false }));
  });
  it('gives a job that has used up its lines a word, and then only its picture', () => {
    const run = start('often');
    const heard: string[] = [];
    for (let i = 0; i < 60; i += 1) { run.state.log.length = 0; run.call('log', 'Boiled clean.', 'good'); heard.push(said(run)); }
    const lines = heard.filter(Boolean);
    expect(new Set(lines).size).toBe(lines.length);
    expect(heard.at(-1)).toBe('');
  });
  it('tells a card that comes back in other words', () => {
    const run = start('again');
    const text = (): string => readScene(page)!.lines.at(-1)!.text;
    run.call('dealCard', 'stormPush');
    const first = text();
    run.state.cardHistory.push({ id: 'stormPush', day: run.state.day, choice: '', text: '' });
    run.call('dealCard', 'stormPush');
    expect(text()).not.toBe(first);
  });
});
