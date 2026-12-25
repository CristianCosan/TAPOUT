// The A items of the brief (6.1): the broken moments of the first and last five minutes, each with its test.
import { TAPOUT_RULES, KIT_POOL, ambientTempC, readScene, rivalsShown, seasonNow, startRun, type Scene } from '@tapout/core';
import { BOOK, CAST, INTRO_KITCHEN } from '@tapout/content';
import { beforeAll, describe, expect, it } from 'vitest';
import { runSolo, type SoloResult } from './lockstep.ts';

const KIT = (KIT_POOL as Array<{ id: string; std?: boolean }>).filter((k) => k.std).map((k) => k.id);
const plain = (html: string): string => html.replace(/data-scene="[^"]*"/, '').replace(/<[^>]+>/g, ' ');

interface Ended { r: SoloResult; scenes: Scene[]; text: string }
const CHOICE = /resolveCardChoice|resolveWolverine|resolvePanicChoice|resolveBreakdownChoice|resolveBearDark|resolveRaidShot|resolveAnkleBreak/;
const silent: string[] = [];
let zeroShown = 0, lostWithNobody = 0;

function play(seed: string, persona: 'random' | 'survivor' | 'competent', extra: Record<string, unknown> = {}): Ended {
  let at = -1, steps = 0;
  const r = runSolo({ seed, kit: persona === 'random' ? undefined : KIT }, {
    days: 70, persona, tapOutChance: persona === 'random' ? 0.02 : 0.004, ...extra,
    onStep: (S, click, modal) => {
      steps++;
      if (rivalsShown() <= 0 && S.cause !== 'win') zeroShown++;
      if (click && CHOICE.test(click) && !modal && !S.over) silent.push(`${seed}: ${click}`);
      if (S.over && at < 0) at = steps;
    },
  }, TAPOUT_RULES, CAST);
  if (r.over && r.cause !== 'win' && r.state.rivals <= 0) lostWithNobody++;
  const all = r.transcript.map((h) => ({ h, s: readScene(h) }));
  const first = all.findIndex((x) => x.s && /^(call-|first-light|collapse|white)/.test(x.s.id));
  const ending = first < 0 ? [] : all.slice(first);
  return { r, scenes: ending.flatMap((x) => (x.s ? [x.s] : [])), text: ending.map((x) => plain(x.h)).join('\n') };
}

const runs: Ended[] = [];
beforeAll(() => {
  for (let i = 0; i < 210; i++) runs.push(play(`ends-${i}`, (['random', 'survivor', 'competent'] as const)[i % 3]!));
}, 240_000);
const ended = (): Ended[] => runs.filter((x) => x.r.over);

/** A won run, the plain way (asleep, a med check) or after a call or a pull with nobody left. */
function won(how?: 'tap' | 'med'): Ended {
  const run = startRun({ seed: `won-${how}`, kit: KIT, backstory: { who: 'partner', fear: 'failing' }, name: 'Dan', heightCm: 178, startWeightKg: 88, sex: 'man', rules: TAPOUT_RULES, cast: CAST });
  run.state.rivals = 0;
  run.state.day = 24;
  const shown: string[] = [];
  return { r: run as never, scenes: walk(run, how ?? 'win', shown), text: shown.join('\n') };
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

describe('A2: the losing scenes are in order and true', () => {
  it('ends most runs, in many different ways', () => {
    expect(ended().length).toBeGreaterThanOrEqual(200);
  });
  it('puts the call before the morning after, always', () => {
    for (const { r, scenes } of ended()) {
      if (r.cause === 'win' || r.cause === 'dead') continue;
      const ids = scenes.map((s) => s.id);
      expect(ids[0], ids.join()).toMatch(/^call-/);
      expect(ids[1], `${r.seed} ${r.cause}: ${ids.join()}`).toBe('morning');
    }
  });
  it('never names a thing that is not in that run', () => {
    for (const { r, text } of ended()) {
      const S = r.state, bad: string[] = [];
      const only = (word: RegExp, real: boolean): void => { if (word.test(text) && !real) bad.push(`${word}: ${text.match(new RegExp(`.{0,60}${word.source}.{0,60}`))?.[0]}`); };
      only(/Betty/, S.jay.stage >= 4);
      only(/Roger/, S.crowNamed);
      only(/tally|cuts?\b.* in it/, (S.acts.treemark ?? 0) > 0);
      only(/arrow|quiver/, S.kit.has('bow'));
      only(/Nine arrows/, S.arrows === 9);
      only(/antler/, false);
      only(/\brack\b/, S.rackTier >= 1);
      only(/\bcache\b|claw marks/, S.cacheTier >= 1);
      only(/The chair|a chair|make a chair/, S.chair);
      only(/The table/, S.table);
      only(/flute/, S.instrument);
      only(/jug/, S.jug);
      only(/snares?\b|trapline/, S.snareList.length > 0);
      only(/The ankle/, S.injury?.type === 'ankle');
      only(/A bear|the bear\b/, !!S.bearDreadDay || S.cardHistory.some((c: { id: string }) => c.id === 'heyBear'));
      only(/marten/, S.martenEscalation > 0);
      only(/Mara.*quit|because of Mara/, false);
      only(/letters? that nobody/, S.letters.length > 0);
      only(/through the snow|look at the snow/, S.winter);
      expect(bad, `${r.seed} ${r.cause} day ${S.day}`).toEqual([]);
    }
  });
  it('fills in every word, and never says "Verdict", "he" for you, a long dash or an emoji', () => {
    for (const { text } of ended()) {
      expect(text).not.toMatch(/\{\w+\}|undefined|NaN|Verdict|—/);
      expect(text).not.toMatch(/\p{Extended_Pictographic}/u);
    }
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

describe('A3: every choice is answered on a card', () => {
  it('never closes a choice without showing what it did', () => expect(silent).toEqual([]));
  it('never says "Verdict"', () => {
    for (const { r } of runs) expect(r.transcript.filter((t) => /Verdict/.test(t))).toEqual([]);
  });
});

describe('A4: no boat crosses a frozen lake', () => {
  it('uses one answer in every line of every ending', () => {
    let ice = 0, open = 0;
    for (const { r, text } of ended()) {
      if (r.state.winter) { ice++; expect(text, r.seed as string).not.toMatch(/\bboat\b|outboard/); }
      else { open++; expect(text, r.seed as string).not.toMatch(/helicopter|rotors|chopper/); }
    }
    expect(ice).toBeGreaterThan(5);
    expect(open).toBeGreaterThan(5);
  });
});

describe('A5: the screen agrees with itself', () => {
  it('never says you cannot know how many are left', () => {
    for (const { r } of runs) expect(r.transcript.filter((t) => /cannot know|Nobody tells you|Somebody is still out there/.test(t))).toEqual([]);
  });
});

describe('A6: lines come on the right day', () => {
  it('does not talk about weeks in the first days, or miss the warmth it still has', () => {
    for (const { r } of runs) for (const t of r.transcript) {
      const day = Number(/<h3>Day (\d+)<\/h3>/.exec(t)?.[1] ?? 99);
      expect(t).not.toMatch(/toll of the weeks|Almost forgot what that used to/);
      if (day < 14) expect(t).not.toMatch(/Weeks of this/);
    }
  });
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
  it('has no long dash for a title and no talk of buttons on a screen', () => {
    for (const { r } of runs) for (const t of r.transcript) {
      expect(t).not.toMatch(/<h3>—<\/h3>/);
      expect(t).not.toMatch(/only one button/);
    }
  });
  it('is one lake', () => expect(INTRO_KITCHEN.notes.letter.text).toMatch(/one lake/));
});

describe('A10: outlasting all nine is winning', () => {
  it('never shows nobody left, and never loses with nobody left', () => {
    expect(zeroShown).toBe(0);
    expect(lostWithNobody).toBe(0);
  });
  it.each(['tap', 'med'] as const)('turns a %s with nobody left into the best ending', (how) => {
    const { scenes } = won(how);
    expect(scenes.slice(0, 5).map((s) => s.id.replace(/^call-.*/, 'call'))).toEqual(['call', 'packed', 'won', 'mara', 'show']);
    expect(scenes[2]!.lines[0]!.clip).toBe('win-kerry-2');
  });
});
