// Intended-difference tests for M8: each deliberate change to v12, shown against v12 itself.
// The parity tests prove everything else is still identical (they run with V12_RULES).

import { beforeEach, describe, expect, it } from 'vitest';
import { actionPanel, hudRecord, setPresenter, startRun, TAPOUT_RULES, V12_RULES, type RuleSet, type Run } from './game.ts';

const CAST = {
  partner: 'Mara',
  prizeLabel: '$400,000',
  rivals: { Dub: 'Doug Harlan', Timber: 'Birch Calloway', William: 'Willem Strand', Roland: 'Ronald Pike', Jordan: 'Jordie Lavelle', Callie: 'Cassie Moreau', Clay: 'Cole Brenner', Lucas: 'Luke Ostrander', Britt: 'Bree Halvorsen' },
};

let modal: string | null = null;
const typed: string[] = [];
beforeEach(() => {
  modal = null;
  typed.length = 0;
  setPresenter({
    showModal: (html) => (modal = html),
    hideModal: () => (modal = null),
    typewriterInto: (_id, text) => typed.push(text),
  });
});

function start(rules: Readonly<RuleSet>, kit: string[] = ['axe', 'saw', 'ferro', 'pot', 'knife', 'sleeping', 'tarp', 'line', 'snare', 'bow'], seed = 'rules'): Run {
  return startRun({ seed, kit, backstory: { who: 'partner', fear: 'failing' }, name: 'Dan', heightCm: 178, startWeightKg: 88, sex: 'man', rules, cast: CAST });
}

function logText(run: Run): string {
  return (run.state.log as Array<{ msg: string }>).map((l) => l.msg).join('\n');
}

describe('content: second person, the authored cast, no orcas', () => {
  it('names the rivals and the prize', () => {
    const v12 = start(V12_RULES);
    expect(v12.state.tapNames).toContain('Roland');
    const ours = start(TAPOUT_RULES);
    expect(ours.state.tapNames).toContain('Ronald Pike');
    expect(ours.state.tapNames).not.toContain('Roland');
  });

  it('tells the ankle break to you, not about him', () => {
    for (const [rules, expected] of [[V12_RULES, 'He asks himself'], [TAPOUT_RULES, 'You ask yourself']] as const) {
      const run = start(rules);
      run.state._pendingAnkleBreakCard = 'warmth';
      run.call('showAnkleBreakCard');
      expect(modal).toContain(expected);
    }
  });

  it('writes the unsent letters to Mara', () => {
    const run = start(TAPOUT_RULES);
    const notes: string[] = [];
    run.call('maybeWriteLetter', 'awe', notes);
    expect(notes[0]).toContain('writes a letter to Mara');
  });

  it('swims a moose through the narrows instead of orcas', () => {
    expect(start(TAPOUT_RULES).call<string>('say', 'orcas', 'moose')).toBe('moose');
    expect(start(V12_RULES).call<string>('say', 'orcas', 'moose')).toBe('orcas');
  });
});

describe('director: a weather front you can see coming, not a soaking', () => {
  for (const [name, rules] of [['v12', V12_RULES], ['TAP / OUT', TAPOUT_RULES]] as const) {
    it(name, () => {
      const run = start(rules);
      Object.assign(run.state, { highCIStreak: 2, warmth: 100, health: 100, morale: 100, smoked: 30, lastSetbackDay: -20, wet: 0 });
      const notes: string[] = [];
      run.call('directorTick', notes);
      if (rules === V12_RULES) {
        expect(run.state.wet).toBe(35);
        expect(run.state.weatherFront).toBeUndefined();
      } else {
        expect(run.state.wet).toBe(0);
        expect(run.state.weatherFront).toBe(true);
        expect(notes.join(' ')).toContain('Something is coming in tomorrow');
      }
    });
  }

  it('the front keeps the worse of two weather rolls', () => {
    const run = start(TAPOUT_RULES);
    expect(run.call('worseWeather', 'clear', 'storm')).toBe('storm');
    expect(run.call('worseWeather', 'rain', 'overcast')).toBe('rain');
  });
});

/** Sleeps through one night and returns the log. */
function night(run: Run, setup: Record<string, unknown>): string {
  Object.assign(run.state, { hour: 21 }, setup);
  run.call('actSleep');
  return logText(run);
}

describe('agency: nothing punishes ignoring a suggestion', () => {
  it('no camera nag or stress for days without a confessional', () => {
    const nag = /camera|lens|confessional/i;
    const setup = { day: 12, daysSinceConfess: 3 };
    // v12 nags on this night; TAP / OUT never does.
    expect(night(start(V12_RULES), setup).split('\n').some((l) => nag.test(l))).toBe(true);
    const ours = start(TAPOUT_RULES);
    night(ours, setup);
    expect(ours.state.daysSinceConfess).toBe(3);
  });

  it('no resolve cost for skipping the tree-mark post', () => {
    const setup = { day: 6, resolveState: 'Wavering', treeMarkedToday: false };
    expect(night(start(V12_RULES), setup)).toContain("You didn't mark the post yesterday");
    expect(night(start(TAPOUT_RULES), setup)).not.toContain("You didn't mark the post yesterday");
  });
});

describe('the medics check before the death verdict', () => {
  const crash = { day: 7, health: 3, hunger: 0, thirst: 0, warmth: 0 };
  it('v12: a crash on a check night is a death', () => {
    const run = start(V12_RULES);
    night(run, crash);
    expect(run.state.cause).toBe('dead');
  });
  it('TAP / OUT: a crash the night before a check ends in a medical pull', () => {
    const run = start(TAPOUT_RULES);
    night(run, { ...crash, day: 13 });
    expect(run.state.cause).toBe('med');
  });
  it('without the medics watching, a crash on any other night is still a death', () => {
    const run = start({ ...TAPOUT_RULES, medicWatch: false });
    night(run, crash);
    expect(run.state.cause).toBe('dead');
  });
  it('rc.6 medicWatch: a crash on any night ends in a medical pull', () => {
    const run = start(TAPOUT_RULES);
    night(run, crash);
    expect(run.state.cause).toBe('med');
  });
  it('rc.7 medicWatch: collapsing during the day ends in a medical pull too', () => {
    for (const [rules, cause] of [[{ ...TAPOUT_RULES, medicWatch: false }, 'dead'], [TAPOUT_RULES, 'med']] as const) {
      const run = start(rules);
      run.state.health = 0;
      run.call('afterAction', 'rest');
      expect(run.state.cause).toBe(cause);
    }
  });
});

describe('legacy defects', () => {
  it('LEG-002: drafted rations are eight uses of +20 hunger', () => {
    const kit = ['axe', 'saw', 'ferro', 'pot', 'knife', 'sleeping', 'tarp', 'line', 'snare', 'rations'];
    const v12 = start(V12_RULES, kit);
    v12.state.hunger = 30;
    v12.call('eatRation');
    expect(v12.state.hunger).toBe(30);

    const ours = start(TAPOUT_RULES, kit);
    expect(ours.call('rationsLeft')).toBe(8);
    ours.state.hunger = 30;
    ours.call('eatRation');
    expect(ours.state.hunger).toBe(50);
    expect(ours.call('rationsLeft')).toBe(7);
    for (let i = 0; i < 10; i += 1) ours.call('eatRation');
    expect(ours.call('rationsLeft')).toBe(0);
  });

  it('LEG-005: one poultice dose is one action', () => {
    for (const [rules, count] of [[V12_RULES, 2], [TAPOUT_RULES, 1]] as const) {
      const run = start(rules);
      run.state.medicalArc = { key: 'infectedCut', stage: 'treatment', dosesGiven: 0, dosesNeeded: 3, daysInStage: 0 };
      run.call('actPoultice');
      expect(run.state.acts.poultice).toBe(count);
      expect(run.state.medicalArc.dosesGiven).toBe(1);
    }
  });

  it('LEG-008: ice-fishing catches count as ice fishing', () => {
    for (const rules of [V12_RULES, TAPOUT_RULES]) {
      const run = start(rules);
      Object.assign(run.state, { winter: true, loc: 'shore', energy: 999, maxEnergy: 999 });
      const spot = run.state.shoreSpots[0];
      spot.q = 1;
      for (let i = 0; i < 6 && !run.state.tot.net && !run.state.tot.iceFish; i += 1) {
        run.state.hour = 8;
        run.call('iceFishAt', spot.id);
      }
      if (rules === V12_RULES) expect(run.state.tot.net).toBeGreaterThan(0);
      else {
        expect(run.state.tot.iceFish).toBeGreaterThan(0);
        expect(run.state.tot.net).toBe(0);
      }
    }
  });
});

describe('partner rule (§8.3)', () => {
  it('a forced tap-out names what broke you, never who is waiting', () => {
    // The words are in the book (packages/content) and read in broken-moments.test.ts; here, the reason.
    for (const [setup, why] of [[{ warmth: 10 }, 'cold'], [{ hunger: 5 }, 'hunger'], [{ injury: { type: 'ankle', broken: true, days: 8 } }, 'ankle'], [{}, 'worn']] as const) {
      const run = start(TAPOUT_RULES);
      Object.assign(run.state, setup);
      run.call('showForcedTapoutCinematic');
      expect(run.state.cause).toBe('tap');
      expect(run.state.farewell).toMatchObject({ how: 'tap', why });
      expect(modal).toContain('call-broke');
    }
  });

  it('v12 named the partner in that moment', () => {
    const run = start(V12_RULES);
    run.call('showForcedTapoutCinematic');
    expect(typed.at(-1)).toContain('You think of my partner');
  });
});

describe('autoUnload: walking into camp empties the pack', () => {
  it('adds the haul to camp stock and says what came back; v12 keeps it in the pack', () => {
    for (const rules of [V12_RULES, TAPOUT_RULES]) {
      const run = start(rules);
      const S = run.state;
      S.loc = 'woods';
      S.hour = 9;
      S.carry.wood = 6;
      S.carry.moss = 2;
      const logs = S.stock.wood;
      run.call('goTo', 'camp');
      expect(S.loc).toBe('camp');
      if (rules === TAPOUT_RULES) {
        expect(S.carry.wood).toBe(0);
        expect(S.stock.wood).toBe(logs + 6);
        expect(logText(run)).toContain('You brought back 6 logs and 2 bundles of moss');
      } else {
        expect(S.carry.wood).toBe(6);
        expect(S.stock.wood).toBe(logs);
      }
    }
  });
});

describe('wholeNumbers: max energy is written as a whole number', () => {
  it('rounds the dawn line and the energy readout', () => {
    for (const [rules, expected] of [[V12_RULES, '/161.6166666'], [TAPOUT_RULES, '/162']] as const) {
      start(rules).state.maxEnergy = 161.6166666;
      expect(hudRecord().get('val-energy')?.text).toContain(expected);
    }
  });
});

describe('rc.3 quiet field: you never learn who is left', () => {
  it('v12 tells you when a rival taps out; TAP / OUT does not', () => {
    const said = (rules: Readonly<RuleSet>) => {
      const run = start(rules);
      for (let d = 1; d <= 12; d++) night(run, { day: d, health: 100, hunger: 100, thirst: 100, warmth: 100, morale: 100, energy: 100 });
      expect(run.state.rivals).toBeLessThan(9);
      return (run.state.log as Array<{ msg: string }>).filter((l) => /tapped out|taps out|left in the field/i.test(l.msg)).length;
    };
    expect(said(V12_RULES)).toBeGreaterThan(0);
    expect(said(TAPOUT_RULES)).toBe(0);
  });

  it('the first med check is day 14, then six to eight days later', () => {
    const run = start(TAPOUT_RULES);
    expect(run.call('medDay')).toBe(14);
    night(run, { day: 13, health: 100, hunger: 100, thirst: 100, warmth: 100, morale: 100 });
    const next = run.call<number>('medDay');
    expect(next).toBeGreaterThanOrEqual(20);
    expect(next).toBeLessThanOrEqual(22);
  });

  it('v12 wins the moment the last rival goes; TAP / OUT waits for a med check', () => {
    const v12 = start(V12_RULES);
    night(v12, { day: 9, rivals: 0, health: 100, hunger: 100, thirst: 100, warmth: 100, morale: 100 });
    expect(v12.state.cause).toBe('win');
    const ours = start(TAPOUT_RULES);
    night(ours, { day: 9, rivals: 0, health: 100, hunger: 100, thirst: 100, warmth: 100, morale: 100 });
    expect(ours.state.over).toBeFalsy();
    expect(ours.state.wonPending).toBe(true);
    for (let d = 10; d < 30 && !ours.state.over; d++) night(ours, { day: d, health: 100, hunger: 100, thirst: 100, warmth: 100, morale: 100 });
    expect(ours.state.cause).toBe('win');
    expect(ours.state.winAtMedCheck).toBe(true);
    // The arrival comes first: first light, and a motor a long way off (brief A1).
    expect(modal).toContain('first-light');
  });
});

describe('last one standing: with every rival gone, he has won', () => {
  it('v12 counts a call or a medical pull in the gap as a loss; TAP / OUT counts it as the win it is', () => {
    for (const kind of ['tap', 'med']) {
      const v12 = start(V12_RULES);
      Object.assign(v12.state, { day: 22, rivals: 0, tapDays: [] });
      v12.call('endGame', kind);
      expect(v12.state.cause).toBe(kind);
      const ours = start(TAPOUT_RULES);
      Object.assign(ours.state, { day: 22, rivals: 0, tapDays: [], wonPending: true });
      ours.call('endGame', kind);
      expect(ours.state.cause).toBe('win');
      expect(ours.state.winAtMedCheck).toBe(true);
    }
  });

  it('with one rival still out there, a call is still a call', () => {
    const ours = start(TAPOUT_RULES);
    Object.assign(ours.state, { day: 22, rivals: 1 });
    ours.call('endGame', 'tap');
    expect(ours.state.cause).toBe('tap');
  });
});

// ---------------------------------------------------------------------------------------------
// What Sir asked for in July 2026 and never got (asks.ts), found on 2026-12-24.
describe('rivalDays: they leave from day 4 on, the last three between day 20 and 30', () => {
  const days = (rules: Readonly<RuleSet>) => Array.from({ length: 200 }, (_, i) => start(rules, undefined, `rivals-${i}`).state.tapDays as number[]);
  it('TAP / OUT keeps to the days he named', () => {
    for (const d of days(TAPOUT_RULES)) {
      expect(d).toHaveLength(9);
      expect([...d].sort((a, b) => a - b)).toEqual(d);
      expect(d[0]).toBeGreaterThanOrEqual(4);
      expect(d[5]).toBeLessThanOrEqual(19);
      for (const last of d.slice(6)) { expect(last).toBeGreaterThanOrEqual(20); expect(last).toBeLessThanOrEqual(30); }
    }
  });
  it('v12 lets them go from day 2 and keeps only one past day 20', () => {
    const all = days(V12_RULES);
    expect(all.some((d) => d[0]! < 4)).toBe(true);
    expect(all.every((d) => d[7]! <= 20)).toBe(true);
  });
});

describe('bearTree: nothing there, so you choose again', () => {
  /** Goes out with the mace on fresh seeds until the dark turns out to be empty. */
  function intoTheDark(from: number): { run: Run; seed: number } {
    for (let i = from; i < from + 200; i += 1) {
      const run = start(TAPOUT_RULES, undefined, `dark-${i}`);
      Object.assign(run.state, { day: 9, smoked: 6 });
      run.call('resolveCardChoice', 'heyBear', 2);
      if (modal?.includes('Nothing there')) return { run, seed: i };
    }
    throw new Error('the dark was never empty');
  }
  it('offers back in, look around, or shout', () => {
    intoTheDark(0);
    for (const how of ['in', 'look', 'shout']) expect(modal).toContain(`resolveBearDark('${how}')`);
  });
  it('v12 just lets the moment pass', () => {
    for (let i = 0; i < 60; i += 1) {
      const run = start(V12_RULES, undefined, `dark-${i}`);
      Object.assign(run.state, { day: 9, smoked: 6 });
      run.call('resolveCardChoice', 'heyBear', 2);
      expect(modal ?? '').not.toContain('Nothing there');
    }
  });
  it('going back in is safe and frightening; looking for it kills about one time in four; shouting never does', () => {
    let looked = 0, killed = 0, seed = 0;
    for (let n = 0; n < 240; n += 1) {
      const found = intoTheDark(seed); seed = found.seed + 1;
      const how = n % 4 === 0 ? 'in' : n % 4 === 1 ? 'shout' : 'look';
      found.run.call('resolveBearDark', how);
      if (how === 'look') { looked += 1; if (found.run.state.over) { killed += 1; expect(found.run.state.cause).toBe('dead'); } }
      else expect(found.run.state.over).toBe(false);
      if (how === 'in') expect(found.run.state.conditions.nightFright.active).toBe(true);
      expect(found.run.state.cardHistory.at(-1).id).toBe('heyBear');
    }
    expect(killed / looked).toBeGreaterThan(0.12);
    expect(killed / looked).toBeLessThan(0.4);
  });
});

describe('goodDays: good things show and last too', () => {
  it('meat three days running puts him on a roll, and an empty day ends it', () => {
    const run = start(TAPOUT_RULES);
    for (let d = 0; d < 3; d += 1) { Object.assign(run.state, { hour: 21, hunger: 80, thirst: 80, warmth: 80, health: 95, anyCatchToday: true, hunt: { state: 'none' } }); run.call('actSleep'); if (run.state._nightNotes) run.call('finishNight', run.state._nightNotes); }
    expect(run.state._meatRun).toBeGreaterThanOrEqual(3);
    expect(run.state.modifiers.map((m: { id: string }) => m.id)).toContain('onARoll');
    expect(run.call('rollEnergy')).toBe(6);
    Object.assign(run.state, { anyCatchToday: false, lastKillDay: 0 });
    run.call('countMeatDay');
    run.call('goodDawn', []);
    expect(run.state.modifiers.map((m: { id: string }) => m.id)).not.toContain('onARoll');
  });
  it('walls after a scare ease the nights, for five days', () => {
    const run = start(TAPOUT_RULES);
    Object.assign(run.state, { day: 9, structure: 2, stress: 60, morale: 40, bearDreadDay: 6 });
    const notes: string[] = [];
    run.call('goodDawn', notes);
    expect(run.state.modifiers.map((m: { id: string }) => m.id)).toContain('wallsAtLast');
    expect(run.state.stress).toBeLessThan(50);
    expect(run.state.morale).toBeGreaterThan(40);
    expect(notes).toHaveLength(1);
    run.state.day = 15;
    run.call('pruneExpiredModifiers');
    expect(run.state.modifiers.map((m: { id: string }) => m.id)).not.toContain('wallsAtLast');
  });
  it('no walls relief when nothing had scared him', () => {
    const run = start(TAPOUT_RULES);
    Object.assign(run.state, { day: 9, structure: 2 });
    run.call('goodDawn', []);
    expect(run.state.modifiers.map((m: { id: string }) => m.id)).not.toContain('wallsAtLast');
  });
});

describe('fearAtDusk: while Night Fright lasts, dusk says so', () => {
  it('speaks only when he is frightened', () => {
    const run = start(TAPOUT_RULES);
    Object.assign(run.state, { day: 8, hour: 21 });
    run.call('nightCheck');
    expect(modal).toContain("It's getting dark");
    expect(modal).not.toContain('duskFear');
    run.call('triggerBearDread');
    Object.assign(run.state, { day: 9, stress: 10 });
    run.call('nightCheck');
    expect(modal).toContain('duskFear');
    expect(run.state.stress).toBeGreaterThan(10);
  });
});

describe('killSiteGuests: something may be at the kill when you go back', () => {
  it('bears and wolves send him home, the others can be faced, and meat never goes below nothing', () => {
    const seen = new Set<string>();
    for (let i = 0; i < 400; i += 1) {
      const run = start(TAPOUT_RULES, undefined, `guest-${i}`);
      Object.assign(run.state, { day: 8, hour: 14, loc: 'camp', energy: 120, killSite: { species: 'deer', loc: 'woods', meatTotal: 32, meatRemaining: 20, carved: true, day: 7, spawnAbs: 0, predatorEvents: 0 } });
      modal = null;
      run.call('haulWalkBack');
      if (run.state.killSite) expect(run.state.killSite.meatRemaining).toBeGreaterThan(0);
      const shown = (modal ?? '') as string;
      if (/grizzly|Four wolves/.test(shown)) { seen.add('sent home'); expect(run.state.loc).toBe('camp'); }
      else if (/wolverine/.test(shown)) { seen.add('wolverine'); expect(run.state.loc).toBe('woods'); }
      else if (/marten/.test(shown)) seen.add('marten');
      else { seen.add('nobody'); expect(run.state.loc).toBe('woods'); }
    }
    expect([...seen].sort()).toEqual(['marten', 'nobody', 'sent home', 'wolverine']);
  });
});

describe('zeroMorale: two days with nothing left, and he stops mid-day', () => {
  it('at most once a day, never before the second day, and never in v12', () => {
    for (const [rules, days, expected] of [[TAPOUT_RULES, 2, true], [TAPOUT_RULES, 1, false], [V12_RULES, 3, false]] as const) {
      const run = start(rules);
      Object.assign(run.state, { day: 10, hour: 10, moraleZeroDays: days, smoked: 3, fireH: 4 });
      let shown = 0;
      for (let i = 0; i < 60; i += 1) { Object.assign(run.state, { morale: 0, health: 90 }); run.call('afterAction', 'tinder'); if (run.call('showZeroMoment')) shown += 1; }
      expect(shown).toBe(expected ? 1 : 0);
    }
  });
});

describe('smallAsks', () => {
  it('he counts what line is left on the first walk to the shore after losing one, once', () => {
    const run = start(TAPOUT_RULES);
    Object.assign(run.state, { day: 6, lineStock: 9 });
    run.call('consumeKitStock', 'line');
    run.call('travelPopup', 'shore');
    expect(modal).toMatch(/\b8\b/);
    run.state.day = 7;
    run.call('travelPopup', 'shore');
    expect(modal).not.toMatch(/Line for|8 more/);
  });
  it('big tracks never suggest a snare', () => {
    for (let i = 0; i < 120; i += 1) {
      const run = start(TAPOUT_RULES, undefined, `tracks-${i}`);
      run.state.day = 5;
      run.call('travelPopup', 'woods');
      expect(modal).not.toContain('setting a snare');
    }
  });
});

// ---------------------------------------------------------------------------------------------
// Troubles that could not end, or never began (2026-12-24).
describe('toothCure: a cracked tooth can be dealt with', () => {
  /** Sleeps n nights well fed, answering the tooth card with the given choice. */
  function nights(rules: Readonly<RuleSet>, n: number, choice: number): { run: Run; asked: number } {
    const run = start(rules);
    run.state.chains.tooth = { day: 6, severity: 1 };
    let asked = 0;
    for (let i = 0; i < n && !run.state.over; i += 1) {
      Object.assign(run.state, { day: Math.max(6, run.state.day), hour: 21, hunger: 80, thirst: 80, warmth: 80, health: 95, morale: 90, resolve: 90, nextMedDay: 99, weight: 88, kcal: 0, weather: 'clear', cardsToday: 0 });
      run.call('actSleep');
      if (run.state._nightNotes) { run.call('finishNight', run.state._nightNotes); run.state._nightNotes = null; }
      if (run.state._pendingCard?.id === 'brokenTooth') { asked += 1; run.state._pendingCard = null; run.call('resolveCardChoice', 'brokenTooth', choice); }
    }
    return { run, asked };
  }
  it('the card always comes, pulling it ends it, and the poultice does too, slower', () => {
    const pulled = nights(TAPOUT_RULES, 3, 0);
    expect(pulled.asked).toBe(1);
    expect(pulled.run.state.chains.tooth).toBeNull();
    const slow = nights(TAPOUT_RULES, 3, 1);
    expect(slow.asked).toBe(1);
    expect(slow.run.state.chains.tooth).not.toBeNull();
    expect(nights(TAPOUT_RULES, 9, 1).run.state.chains.tooth).toBeNull();
  });
  it('left alone it stays, and he is asked again', () => {
    const left = nights(TAPOUT_RULES, 9, 2);
    expect(left.run.state.chains.tooth?.severity).toBe(4);
    expect(left.asked).toBeGreaterThanOrEqual(2);
  });
});

describe('slipByHour: the risk of a fall goes by the time spent, not by the click', () => {
  it('two minutes at a snare is not a morning in the rain', () => {
    const falls = (rules: Readonly<RuleSet>, h: number) => {
      const run = start(rules); let n = 0;
      for (let i = 0; i < 4000; i += 1) { Object.assign(run.state, { weather: 'rain', injury: null, wet: 0, warmth: 80 }); run.call('maybeSlip', false, h); if (run.state.injury || run.state.wet === 100) n += 1; }
      return n / 4000;
    };
    expect(falls(V12_RULES, 1 / 30)).toBeGreaterThan(0.07);
    expect(falls(TAPOUT_RULES, 1 / 30)).toBeLessThan(0.02);
    expect(falls(TAPOUT_RULES, 1)).toBeGreaterThan(0.07);
  });
});

describe('coldFromRain: hours in the rain can mean a cold', () => {
  it('starts some of the time, lasts four or five days, costs energy but does not double every job', () => {
    let caught = 0;
    for (let i = 0; i < 80; i += 1) {
      const run = start(TAPOUT_RULES, undefined, `cold-${i}`);
      Object.assign(run.state, { day: 9, soakedThrough: true, maxEnergy: 110 });
      run.call('noteWetDay');
      run.state.soakedThrough = false; run.state.wet = 0;
      run.call('wetNight', []);
      if (!run.state.conditions.aCold.active) { expect(run.state.maxEnergy).toBe(110); continue; }
      caught += 1;
      expect(run.state.conditions.aCold.daysLeft).toBeGreaterThanOrEqual(4);
      expect(run.state.conditions.aCold.daysLeft).toBeLessThanOrEqual(5);
      expect(run.state.maxEnergy).toBe(100);
      expect(run.call('shiveringActive')).toBe(false);
      expect(run.state.modifiers.map((m: { id: string }) => m.id)).toContain('aCold');
    }
    expect(caught).toBeGreaterThan(3);
    expect(caught).toBeLessThan(28);
  });
  it('a dry day never does', () => {
    const run = start(TAPOUT_RULES);
    run.call('noteWetDay'); run.call('wetNight', []);
    expect(run.state.conditions.aCold.active).toBe(false);
  });
});

describe('gearWears: boots give out inside a run, and can always be mended', () => {
  it('without hide, a strip of tarp and snare wire will do', () => {
    const run = start(TAPOUT_RULES);
    Object.assign(run.state, { day: 14, hour: 9, hide: 0, wireStock: 12, energy: 90 });
    run.call('actBootFailure');
    run.call('actRepairBoots');
    expect(run.state.chains.boot).toBeNull();
    expect(run.state.gear.boots).toBe(60);
    expect(run.state.wireStock).toBe(9);
    const v12 = start(V12_RULES);
    Object.assign(v12.state, { day: 14, hour: 9, hide: 0, wireStock: 12, energy: 90 });
    v12.call('actBootFailure'); v12.call('actRepairBoots');
    expect(v12.state.chains.boot).not.toBeNull();
  });
});

describe('siegeEnds and rotNeedsReal: worries he can end', () => {
  const ledger = (run: Run) => { const notes: string[] = []; run.call('worryLedgerDailyTick', notes); return notes.join(' '); };
  it('a quiet night costs nothing, quiet nights end the siege, a finished cache ends it at once', () => {
    const run = start(TAPOUT_RULES);
    Object.assign(run.state, { day: 9, morale: 60, smoked: 6, _lastRaidDay: 8 });
    Object.assign(run.state.conditions.raiderSiege, { active: true, stacks: 2 });
    expect(ledger(run)).toContain('Raider Siege');
    run.state.day = 10; run.state.morale = 60;
    ledger(run);
    expect(run.state.morale).toBe(60);
    expect(run.state.conditions.raiderSiege.active).toBe(true);
    run.state.day = 11;
    ledger(run);
    expect(run.state.conditions.raiderSiege.active).toBe(false);
    const cached = start(TAPOUT_RULES);
    Object.assign(cached.state, { day: 10, smoked: 6, _lastRaidDay: 8, cacheTier: 3 });
    Object.assign(cached.state.conditions.raiderSiege, { active: true, stacks: 3 });
    ledger(cached);
    expect(cached.state.conditions.raiderSiege.active).toBe(false);
  });
  it('v12 goes on charging for it, raid or no raid', () => {
    const run = start(V12_RULES);
    Object.assign(run.state, { day: 10, morale: 60, smoked: 6 });
    Object.assign(run.state.conditions.raiderSiege, { active: true, stacks: 2 });
    ledger(run);
    expect(run.state.morale).toBeLessThan(60);
    expect(run.state.conditions.raiderSiege.active).toBe(true);
  });
  it('a scrap is not a rot streak; four meat in a day counts', () => {
    const run = start(TAPOUT_RULES);
    run.state.day = 9;
    run.call('spoilageSting');
    run.state.wasteDiscardToday = 1; run.call('countWaste');
    expect(run.state.spoilageDays).toHaveLength(0);
    run.state.wasteDiscardToday = 4; run.call('countWaste');
    expect(run.state.spoilageDays).toEqual([8]);
  });
});

describe('rc.3 soak time: a set trap catches nothing for half a day', () => {
  it('v12 can check a snare the moment it is set; TAP / OUT says too soon', () => {
    for (const rules of [V12_RULES, TAPOUT_RULES]) {
      const run = start(rules);
      Object.assign(run.state, { loc: 'woods', hour: 9, energy: 100, wireStock: 5 });
      run.call('placeSnareAt', (run.state.woodsSpots as Array<{ id: number }>)[0]!.id);
      const snares = run.state.snareList as Array<{ setAbs?: number }>;
      expect(snares.length).toBeGreaterThan(0);
      run.call('checkOneSnare', 0);
      const after = logText(run);
      if (rules === V12_RULES) expect(after).not.toContain('Too soon');
      else expect(after).toContain('Too soon');
    }
  });
});

describe('rc.3 camp harvest: logs and rocks at camp', () => {
  it('only TAP / OUT offers them at camp, straight into the stock', () => {
    const v12 = start(V12_RULES);
    const ours = start(TAPOUT_RULES);
    for (const run of [v12, ours]) Object.assign(run.state, { loc: 'camp', hour: 9, energy: 100 });
    const shown = (run: Run) => run.call<Array<{ id: string; visible: boolean }>>('actionPanel').filter((b) => b.visible).map((b) => b.id);
    expect(shown(v12)).not.toContain('a-rocks');
    expect(shown(ours)).toContain('a-rocks');
    expect(shown(ours)).toContain('a-wood');
    const rocks = ours.state.stock.rocks as number;
    ours.call('actRocks');
    expect(ours.state.stock.rocks).toBe(rocks + 3);
    expect(ours.state.carry.rocks).toBe(0);
  });
});

describe('rc.3 dugout stages: dig, then walls and roof', () => {
  it('v12 spends logs on every dig; TAP / OUT digs first and spends logs and moss on walls and roof', () => {
    const kit = ['shovel', 'saw', 'ferro', 'pot', 'knife', 'sleeping', 'tarp', 'line', 'snare', 'bow'];
    for (const rules of [V12_RULES, TAPOUT_RULES]) {
      const run = start(rules, kit);
      Object.assign(run.state, { loc: 'camp', hour: 8, energy: 120, maxEnergy: 120 });
      run.state.stock.wood = 20; run.state.stock.moss = 10;
      run.call('actDugout');
      expect(run.state.dugoutProg).toBe(1);
      expect(run.state.stock.wood).toBe(rules === V12_RULES ? 18 : 20);
      Object.assign(run.state, { hour: 8, energy: 120, day: run.state.day + 1 }); run.call('actDugout');
      // rc.4 (stepBuilds): the pit is three steps in TAP / OUT, so the walls are the fourth.
      if (rules === TAPOUT_RULES) { Object.assign(run.state, { hour: 8, energy: 120, day: run.state.day + 1 }); run.call('actDugout'); }
      expect(run.state.stock.wood).toBe(rules === V12_RULES ? 16 : 20);
      Object.assign(run.state, { hour: 8, energy: 120, day: run.state.day + 1 }); run.call('actDugout');
      expect(run.state.stock.wood).toBe(rules === V12_RULES ? 14 : 16);
      expect(run.state.stock.moss).toBe(rules === V12_RULES ? 10 : 8);
    }
  });
});

describe('rc.4 step builds', () => {
  it('v12 raises the tripod rack in one session; TAP / OUT in three steps for the same 4 logs', () => {
    for (const rules of [V12_RULES, TAPOUT_RULES]) {
      const run = start(rules);
      Object.assign(run.state, { loc: 'camp', hour: 8, energy: 120, maxEnergy: 120 });
      run.state.stock.wood = 20;
      run.call('actRack');
      expect(run.state.rackTier).toBe(rules === V12_RULES ? 1 : 0);
      if (rules === TAPOUT_RULES) {
        Object.assign(run.state, { energy: 120 }); run.call('actRack');
        Object.assign(run.state, { energy: 120 }); run.call('actRack');
        expect(run.state.rackTier).toBe(1);
      }
      expect(run.state.stock.wood).toBe(16);
    }
  });
});

describe('rc.3 test mode (Settings)', () => {
  it('tops energy back up after each action only while it is on', () => {
    const run = start(TAPOUT_RULES);
    Object.assign(run.state, { loc: 'camp', hour: 9 });
    run.call('actFirewood');
    expect(run.state.energy).toBeLessThan(run.state.maxEnergy);
    run.call('testSetInfinite', true);
    run.call('actFirewood');
    expect(run.state.energy).toBe(run.state.maxEnergy);
  });
});

describe('rc.4 one route and build pace', () => {
  const kit = ['shovel', 'saw', 'ferro', 'pot', 'knife', 'sleeping', 'tarp', 'line', 'snare', 'bow'];
  it('starting the dugout closes the shelter route only in TAP / OUT', () => {
    for (const rules of [V12_RULES, TAPOUT_RULES]) {
      const run = start(rules, kit);
      Object.assign(run.state, { loc: 'camp', hour: 8, energy: 120, maxEnergy: 120 });
      run.state.stock.wood = 30; run.state.stock.moss = 10;
      run.call('actDugout');
      Object.assign(run.state, { hour: 8, energy: 120 });
      run.call('actShelter');
      expect(run.state.buildProg).toBe(rules === V12_RULES ? 1 : 0);
    }
  });
  it('past the lean-to, one session a day only in TAP / OUT', () => {
    for (const rules of [V12_RULES, TAPOUT_RULES]) {
      const run = start(rules);
      Object.assign(run.state, { loc: 'camp', hour: 8, energy: 120, maxEnergy: 120, structure: 1, buildProg: 0 });
      run.state.stock.wood = 40; run.state.stock.moss = 10; run.state.stock.clay = 10;
      run.call('actShelter');
      Object.assign(run.state, { hour: 8, energy: 120 });
      run.call('actShelter');
      expect(run.state.buildProg).toBe(rules === V12_RULES ? 2 : 1);
    }
  });
});

describe('rc.4 real times', () => {
  it('foraging takes 15 minutes in v12, 30 with rc.4 times and 20 with Sir\'s rc.8 times, for the same energy', () => {
    for (const [rules, h] of [[V12_RULES, 0.25], [{ ...TAPOUT_RULES, sirTimes: false }, 0.5], [TAPOUT_RULES, 1 / 3]] as const) {
      const run = start(rules);
      Object.assign(run.state, { loc: 'woods', hour: 9, energy: 120, maxEnergy: 120 });
      run.call('actForage');
      expect(run.state.hour - 9).toBeCloseTo(h, 5);
    }
  });
  it('lighting a fire with the ferro rod is free of time in v12 and takes 1 to 30 minutes in TAP / OUT', () => {
    for (const rules of [V12_RULES, TAPOUT_RULES]) {
      const run = start(rules);
      Object.assign(run.state, { loc: 'camp', hour: 9, fireH: 0, tinder: 3, weather: 'clear' });
      run.state.stock.firewood = 5;
      run.call('actFire');
      const took = run.state.hour - 9;
      if (rules === V12_RULES) expect(took).toBe(0);
      else { expect(took).toBeGreaterThanOrEqual(1 / 60 - 1e-9); expect(took).toBeLessThanOrEqual(0.5 + 1e-9); }
    }
  });
});

describe('rc.5 clothing', () => {
  it('changing takes a minute in TAP / OUT and does nothing in v12', () => {
    for (const rules of [V12_RULES, TAPOUT_RULES]) {
      const run = start(rules);
      Object.assign(run.state, { loc: 'camp', hour: 9 });
      run.call('wear', 'shell');
      expect(run.call('wearing', 'shell')).toBe(rules !== V12_RULES);
      expect(run.state.hour - 9).toBeCloseTo(rules === V12_RULES ? 0 : 1 / 60, 5);
    }
  });
  it('the shell keeps rain out and the jacket keeps warmth in, away from camp', () => {
    const away = (rules: Readonly<RuleSet>, shell: boolean, jacket: boolean) => {
      const run = start(rules);
      Object.assign(run.state, { loc: 'woods', hour: 9, weather: 'rain', wet: 0, warmth: 80, hoursOutsideStreak: 0, clothes: { jacket, shell } });
      run.call('tickHours', 2, true, '');
      return { wet: run.state.wet as number, warmth: run.state.warmth as number };
    };
    const bare = away(TAPOUT_RULES, false, false);
    expect(away(TAPOUT_RULES, true, false).wet).toBeLessThan(bare.wet);
    expect(away(TAPOUT_RULES, false, true).warmth).toBeGreaterThan(bare.warmth);
    expect(away(V12_RULES, true, true)).toEqual(away(V12_RULES, false, false));
  });
  it('heavy work in the jacket makes you sweat', () => {
    const work = (jacket: boolean) => {
      const run = start(TAPOUT_RULES);
      Object.assign(run.state, { loc: 'camp', hour: 9, weather: 'clear', wet: 20, fireH: 0, clothes: { jacket, shell: false } });
      run.call('tickHours', 2, false, 'w');
      return run.state.wet as number;
    };
    expect(work(true)).toBeGreaterThan(work(false));
  });
});

describe('rc.5 stove', () => {
  it('is only built in TAPOUT, once the hut is framed', () => {
    for (const rules of [V12_RULES, TAPOUT_RULES]) {
      const run = start(rules);
      Object.assign(run.state, { loc: 'camp', hour: 9, energy: 120, maxEnergy: 120, structure: 1 });
      Object.assign(run.state.stock, { rocks: 20, clay: 10 });
      run.call('actStove');
      expect(!!run.state.stove).toBe(false);
      run.state.structure = 2;
      run.call('actStove');
      expect(!!run.state.stove).toBe(rules !== V12_RULES);
    }
  });
  it('keeps a banked fire going longer through the night', () => {
    const night = (stove: boolean) => {
      const run = start(TAPOUT_RULES);
      // A cold night: with warmBalance a mild one is warm enough either way.
      Object.assign(run.state, { loc: 'camp', day: 16, hour: 21, fireH: 6, structure: 2, stove, weather: 'cold' });
      run.state.stock.firewood = 0;
      run.call('actSleep');
      return run.state.warmth as number;
    };
    expect(night(true)).toBeGreaterThan(night(false));
  });
});

describe('rc.6 second tarp in every stage', () => {
  it('helps more the bigger the shelter, only in TAP / OUT', () => {
    const ins = (rules: Readonly<RuleSet>, structure: number) => {
      const run = start(rules, ['axe', 'saw', 'ferro', 'pot', 'bag', 'tarp']);
      Object.assign(run.state, { structure, wet: 0, fireH: 0, day: 10 });
      return run.call<number>('effectiveInsulation', true);
    };
    expect(ins(V12_RULES, 2) - ins(V12_RULES, 0)).toBeCloseTo(2.6, 5);
    expect(ins(TAPOUT_RULES, 2) - ins(TAPOUT_RULES, 0)).toBeCloseTo(2.6 + 0.7, 5);
  });
});

describe('rc.6 late upgrades', () => {
  it('an idea comes after day 20 in TAP / OUT only, and the reflector warms the fire', () => {
    for (const rules of [V12_RULES, TAPOUT_RULES]) {
      const run = start(rules);
      run.state.day = 22;
      for (let i = 0; i < 40; i++) run.call('lateTick', []);
      expect(run.call('lateKnown', 'reflector')).toBe(rules !== V12_RULES);
    }
    const run = start(TAPOUT_RULES);
    Object.assign(run.state, { loc: 'camp', hour: 9, day: 22, fireH: 4, lateKnown: ['reflector'] });
    Object.assign(run.state.stock, { wood: 10, rocks: 10 });
    const before = run.call<number>('effectiveInsulation', true);
    run.call('actReflector');
    expect(run.call<number>('effectiveInsulation', true) - before).toBeCloseTo(0.8, 5);
  });
});

describe('rc.6 more choices', () => {
  it('ten more cards, offered only in TAP / OUT', () => {
    expect(startRun && start(TAPOUT_RULES).call('moreCardCount')).toBe(10);
    for (const rules of [V12_RULES, TAPOUT_RULES]) {
      const run = start(rules);
      Object.assign(run.state, { loc: 'camp', day: 8, weather: 'clear', morale: 40, stress: 60 });
      const offered = Object.values(run.call<Record<string, { trigger: () => boolean; id: string }>>('moreCardDeck')).filter((c) => c.trigger());
      expect(offered.length > 0).toBe(rules !== V12_RULES);
    }
  });
});

describe('rc.6 winter ice and wet rocks', () => {
  it('thin ice is slow and can give in TAP / OUT; v12 never', () => {
    let fell = 0;
    for (let i = 0; i < 40; i++) {
      const run = start(TAPOUT_RULES, undefined, `ice${i}`);
      Object.assign(run.state, { loc: 'shore', hour: 9, winter: true, iceFrom: run.state.day, energy: 120, maxEnergy: 120, warmth: 80 });
      run.call('iceFishAt', run.state.shoreSpots[0].id);
      if (run.state.fell) fell++;
      if (!run.state.fell) expect(run.state.hour - 9).toBeCloseTo(3, 5);
    }
    expect(fell).toBeGreaterThan(3);
    expect(fell).toBeLessThan(20);
    const v12 = start(V12_RULES);
    Object.assign(v12.state, { loc: 'shore', hour: 9, winter: true, energy: 120, maxEnergy: 120 });
    v12.call('iceFishAt', v12.state.shoreSpots[0].id);
    expect(v12.state.hour - 9).toBeCloseTo(2, 5);
    expect(v12.state.fell).toBeUndefined();
  });
  it('the ice thickens day by day', () => {
    const run = start(TAPOUT_RULES);
    Object.assign(run.state, { winter: true, iceFrom: 10, day: 10 });
    expect(run.call('thinIce')).toBe(true);
    run.state.day = 14;
    expect(run.call('thinIce')).toBe(false);
  });
  it('storm-day shore jobs put you in off the rocks now and then', () => {
    let fell = 0;
    for (let i = 0; i < 60; i++) {
      const run = start(TAPOUT_RULES, undefined, `rock${i}`);
      Object.assign(run.state, { loc: 'shore', hour: 9, weather: 'storm', energy: 120, maxEnergy: 120 });
      run.state.carry.rocks = 0;
      run.call('actRocks');
      if (run.state.fell) fell++;
    }
    expect(fell).toBeGreaterThan(6);
    expect(fell).toBeLessThan(30);
  });
});

describe('honest buttons: moss, boot repair, wood and cooking say what the action costs', () => {
  const detail = (id: string) => actionPanel().find((e) => e.id === id)?.detail ?? '';
  it('moss: v12 said 15 min for a 30 min job; TAP / OUT says 30', () => {
    for (const [rules, said] of [[V12_RULES, '15'], [TAPOUT_RULES, '30']] as const) {
      const run = start(rules);
      run.state.loc = 'woods';
      run.state.hour = 9;
      expect(detail('a-moss')).toContain(said + 'min');
      const h = run.state.hour;
      run.call('actMoss');
      expect(Math.round((run.state.hour - h) * 60)).toBe(30);
    }
  });
  it('boots: the button gives the repair time the action takes', () => {
    for (const [rules, said, took] of [[V12_RULES, '1h30m', 90], [TAPOUT_RULES, '3h', 180]] as const) {
      const run = start(rules);
      const S = run.state;
      S.hour = 9;
      S.chains.boot = { day: 1 };
      S.hide = 2;
      expect(detail('a-repairBoots')).toContain(said);
      run.call('actRepairBoots');
      expect(Math.round((S.hour - 9) * 60)).toBe(took);
    }
  });
  it('wood: with axe and saw the button gives the faster time; v12 gave the plain one', () => {
    for (const [rules, said, took] of [[V12_RULES, '1h', 48], [TAPOUT_RULES, '32min', 32]] as const) {
      const run = start(rules);
      run.state.loc = 'woods';
      run.state.hour = 9;
      expect(detail('a-wood')).toContain(said);
      run.call('actWood');
      expect(Math.round((run.state.hour - 9) * 60)).toBe(took);
    }
  });
  it('cook: with the knife the button gives the faster time', () => {
    for (const [rules, said] of [[V12_RULES, '15min'], [TAPOUT_RULES, '11min']] as const) {
      const run = start(rules);
      const S = run.state;
      S.hour = 9;
      S.fireH = 3;
      S.water = 4;
      S.meatQ.push({ n: 2, abs: 8 * 60 });
      expect(detail('a-cook')).toContain(said);
    }
  });
  it('fishing: the line and net cards give the times the choices take', () => {
    for (const [rules, line, net] of [[V12_RULES, '15min', '15min'], [TAPOUT_RULES, '20min', '30min']] as const) {
      const run = start(rules);
      const S = run.state;
      S.loc = 'shore';
      S.hour = 9;
      run.call('openLineModal');
      expect(modal).toContain('−4⚡ · ' + line);
      S.net.built = true;
      expect(actionPanel().find((e) => e.id === 'a-net')?.detail).toContain(net + ' to relocate');
    }
  });
  it('explore new grounds: TAP / OUT shows its cost on the button', () => {
    for (const [rules, shown] of [[V12_RULES, false], [TAPOUT_RULES, true]] as const) {
      const run = start(rules);
      const S = run.state;
      S.loc = 'shore';
      S.hour = 9;
      S.shoreSpots[0].noLuck = 3;
      run.call('openLineModal');
      expect(modal).toContain('Explore new grounds');
      expect((modal ?? '').includes('Explore new grounds · −3⚡ · 15min')).toBe(shown);
    }
  });
  it('fishing cards name the night surcharge, as the buttons do', () => {
    for (const [rules, shown] of [[V12_RULES, false], [TAPOUT_RULES, true]] as const) {
      const run = start(rules);
      const S = run.state;
      S.loc = 'shore';
      S.hour = 21;
      run.call('openLineModal');
      expect((modal ?? '').includes('· night +')).toBe(shown);
    }
  });
});


describe('more than twelve meat needs a food cache (D-145)', () => {
  const at = (run: Run, day: number, hour: number) => Object.assign(run.state, { day, hour });
  const meat = (run: Run) => (run.state.meatQ as Array<{ n: number }>).reduce((a, e) => a + e.n, 0);
  it('counts what lies on the ground, and only without a cache', () => {
    // One run at a time: the rules hold a single state.
    const v12 = start(V12_RULES);
    v12.call('addMeat', 18);
    expect(v12.call('looseMeat')).toBe(0);
    const run = start(TAPOUT_RULES);
    run.call('addMeat', 18);
    expect(run.call('looseMeat')).toBe(6);
    run.state.cacheTier = 1;
    expect(run.call('looseMeat')).toBe(0);
  });
  it('is said once, at camp, and never again', () => {
    const run = start(TAPOUT_RULES);
    at(run, 3, 10);
    run.call('addMeat', 15);
    run.call('nightCheck');
    expect(modal).toContain('More than you can hang');
    expect(modal).toContain('The other 3 lies');
    modal = null;
    run.call('nightCheck');
    expect(modal).toBeNull();
  });
  it('goes off in half the time on the ground, while the rest keeps', () => {
    const run = start(TAPOUT_RULES);
    at(run, 3, 8);
    run.call('addMeat', 20);
    at(run, 3, 21);
    const notes: string[] = [];
    expect(run.call('spoilLoose', notes)).toBe(8);
    expect(meat(run)).toBe(12);
    expect(notes.join()).toContain('8 of the meat on the ground');
    expect(run.call('spoilLoose', notes)).toBe(0);
  });
  it('is what a visitor takes first', () => {
    const run = start(TAPOUT_RULES);
    at(run, 5, 8);
    run.call('addMeat', 12);
    at(run, 5, 20);
    run.call('addMeat', 5);
    const notes: string[] = [];
    run.call('applyRaid', 5, 'a wolverine', notes);
    const q = run.state.meatQ as Array<{ n: number; abs: number }>;
    expect(q).toHaveLength(1);
    expect(q[0]!.n).toBe(12);
    expect(notes.join()).toContain('what lay on the ground');
  });
});

describe('the pack at the edge of the light (D-146)', () => {
  const night = (rules: Readonly<RuleSet>) => {
    const run = start(rules);
    Object.assign(run.state, { day: 9, hour: 22 });
    return run;
  };
  it('never turns up in v12, nor before day 6', () => {
    const card = (run: Run) => (run.call('deckCard', 'wolves') as { trigger: () => boolean }).trigger();
    expect(card(night(V12_RULES))).toBe(false);
    const run = night(TAPOUT_RULES);
    expect(card(run)).toBe(true);
    run.state.day = 5;
    expect(card(run)).toBe(false);
  });
  it('costs four firewood to keep them off till dawn', () => {
    const run = night(TAPOUT_RULES);
    run.state.stock.firewood = 9;
    run.call('resolveCardChoice', 'wolves', 0);
    expect(run.state.stock.firewood).toBe(5);
    expect(modal).toContain('count what');
  });
  it('gets at the rack when there are no walls to trust', () => {
    const run = night(TAPOUT_RULES);
    Object.assign(run.state, { structure: 0, rackTier: 1 });
    run.call('resolveCardChoice', 'wolves', 1);
    expect(run.state.rackTier).toBe(0);
    expect(modal).toContain('taken apart');
  });
});
