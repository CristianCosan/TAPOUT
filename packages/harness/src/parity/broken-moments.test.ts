// The A items of the brief (6.1): the broken moments of the first and last five minutes, each with its test.
// What needs whole runs to prove is in broken-runs.ts, played by the four broken-runs-*.test.ts files at once.
import { TAPOUT_RULES, KIT_POOL, ambientTempC, readScene, seasonNow, setBook, setVoice, setDeck, startRun, type Scene } from '@tapout/core';
import { BOOK, TELLINGS, CAST, DECK, RETOLD, INTRO_KITCHEN } from '@tapout/content';
import { describe, expect, it } from 'vitest';

setBook(BOOK);
setVoice(TELLINGS);
setDeck(DECK, RETOLD);

const KIT = (KIT_POOL as Array<{ id: string; std?: boolean }>).filter((k) => k.std).map((k) => k.id);
const plain = (html: string): string => html.replace(/data-scene="[^"]*"/, '').replace(/<[^>]+>/g, ' ');

interface Ended { scenes: Scene[]; text: string }

/** A won run, the plain way (asleep, a med check) or after a call or a pull with nobody left. */
function won(how?: 'tap' | 'med'): Ended {
  const run = startRun({ seed: `won-${how}`, kit: KIT, backstory: { who: 'partner', fear: 'failing' }, name: 'Dan', heightCm: 178, startWeightKg: 88, sex: 'man', rules: TAPOUT_RULES, cast: CAST });
  run.state.rivals = 0;
  run.state.day = 24;
  const shown: string[] = [];
  return { scenes: walk(run, how ?? 'win', shown), text: shown.join('\n') };
}
function walk(run: ReturnType<typeof startRun>, kind: string, shown: string[]): Scene[] {
  const out: Scene[] = [];
  let modal: string | null = null;
  setPresenterFor((h) => { modal = h; });
  run.call('endGame', kind);
  for (let i = 0; i < 30 && modal; i++) {
    const s: Scene | null = readScene(modal);
    shown.push(plain(modal));
    if (!s) break;
    out.push(s);
    modal = null;
    for (const c of parseHandler(s.choices[0]!.onclick)!) if (c.fn !== 'hideModal') run.call(c.fn, ...c.args);
  }
  return out;
}
import { parseHandler, setPresenter } from '@tapout/core';
const setPresenterFor = (showModal: (h: string) => void): void => setPresenter({ showModal, hideModal: () => {} });

describe('A1: you win, and you are told', () => {
  it('plays the arrival, Kerry and Mara, with their voices, before anything else', () => {
    const { scenes } = won();
    expect(scenes.slice(0, 5).map((s) => s.id)).toEqual(['first-light', 'check', 'won', 'mara', 'show']);
    const clips = scenes.slice(0, 4).flatMap((s) => s.lines.map((l) => l.clip).filter(Boolean));
    expect(clips).toEqual(['win-kerry-1', 'win-kerry-2', 'win-mara-1', 'win-mara-2', 'win-kerry-3']);
    expect(scenes[2]!.lines[0]!.hold).toBeGreaterThanOrEqual(3);
  });
});

describe('A2: when he breaks, the words name what broke him', () => {
  it.each([[{ warmth: 10 }, /cold/], [{ hunger: 5 }, /bread/], [{ injury: { type: 'ankle', broken: true, days: 8 } }, /ankle/]] as const)('%o', (setup, word) => {
    const run = startRun({ seed: 'broke', kit: KIT, backstory: { who: 'partner', fear: 'failing' }, name: 'Dan', heightCm: 178, startWeightKg: 88, sex: 'man', rules: TAPOUT_RULES, cast: CAST });
    Object.assign(run.state, setup);
    let modal = '';
    setPresenterFor((h) => { modal = h; });
    run.call('showForcedTapoutCinematic');
    expect(plain(modal)).toMatch(word);
    expect(plain(modal)).not.toMatch(/Mara|partner/);
  });
});

describe('A6: lines come on the right day', () => {
  it('gives every line in the book its own id', () => {
    const seen = new Map<string, string>();
    for (const [name, lines] of Object.entries(BOOK)) for (const l of lines) {
      const id = `${name}/${l.id}`;
      expect(seen.has(id), id).toBe(false);
      seen.set(id, l.text);
    }
  });
});

describe('A7: day 1 is an autumn day', () => {
  it('reads 12 to 16 degrees at noon in any weather, and the land is autumn', () => {
    for (let i = 0; i < 80; i++) {
      const run = startRun({ seed: `noon-${i}`, kit: KIT, backstory: { who: 'partner', fear: 'failing' }, name: 'Dan', heightCm: 178, startWeightKg: 88, sex: 'man', rules: TAPOUT_RULES, cast: CAST });
      run.state.hour = 12.5;
      expect(ambientTempC()).toBeGreaterThanOrEqual(12);
      expect(ambientTempC()).toBeLessThanOrEqual(16);
      expect(seasonNow()).toBe('autumn');
    }
  });
});

describe('A9: nothing left over', () => {
  it('is one lake', () => expect(INTRO_KITCHEN.notes.letter.text).toMatch(/one lake/));
});

describe('A10: outlasting all nine is winning', () => {
  it.each(['tap', 'med'] as const)('turns a %s with nobody left into the best ending', (how) => {
    const { scenes } = won(how);
    expect(scenes.slice(0, 5).map((s) => s.id.replace(/^call-.*/, 'call'))).toEqual(['call', 'packed', 'won', 'mara', 'show']);
    expect(scenes[2]!.lines[0]!.clip).toBe('win-kerry-2');
  });
});
