// The endings (trueEndings; brief 12). Not in v12, whose order was wrong and whose one fixed paragraph named a bird,
// an antler and arrows whether or not the run had them. Every scene here is put together from facts.ts, so an
// ending can only touch what is really there. The words are in packages/content/src/farewell.ts.

import { weightLossPct } from './cost.ts';
import { fill, fits, pool, sayLine, type Line } from './book.ts';
import { iceOnLake, vehicle } from './facts.ts';
import { showFinalStatsScreen } from './endings.ts';
import { pick, shuffle } from './helpers.ts';
import { showCallHome } from './letters.ts';
import { showScene, type SceneChoice, type SceneLine } from './scene.ts';
import { computeBMI } from './setup.ts';
import { S } from './state.ts';
import { GAME, TUNING } from './tuning.ts';

type How = 'tap' | 'med' | 'win' | 'dead';
const SMALL = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const count = (n: number, one: string, many: string): string => `${SMALL[n] ?? n} ${n === 1 ? one : many}`;
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

/** The words a line can borrow from the run. */
function vars(): Record<string, string | number> {
  const marks = S.acts?.treemark ?? 0;
  return {
    day: S.day,
    marks,
    marksWord: count(marks, 'cut', 'cuts'),
    arrows: capital(count(S.arrows ?? 0, 'arrow', 'arrows')),
    snares: capital(count(S.snareList?.length ?? 0, 'snare', 'snares')),
    letters: capital(count(S.letters?.length ?? 0, 'letter', 'letters')),
    animal: S.firstKill ? (GAME[S.firstKill.species]?.label ?? 'an animal').replace(/^an? /, '') : '',
    killDay: S.firstKill?.day ?? '',
    lost: Math.max(0, Math.round(S.startWeight - S.weight)),
    outlasted: 9 - S.rivals,
    ride: vehicle(),
    prize: S.cast?.prizeLabel ?? '',
    partner: S.cast?.partner ?? '',
  };
}

/** What ended it. Never Mara. */
function whyItEnded(how: How): string {
  if (how === 'med'){
    if (S.fell?.kind === 'ice' && S.fell.day === S.day) return 'ice';
    if (S.medicalArc) return 'ill';
    if (S.warmth <= 5) return 'cold';
    if (S.thirst <= 2) return 'thirst';
    if (weightLossPct() >= TUNING.medic.forcedPullWeightLossPct || computeBMI() <= TUNING.medic.bmiPullThreshold) return 'weight';
    if (S.hunger <= 5) return 'hunger';
    return 'worn';
  }
  if (S.injury?.type === 'ankle' && S.injury.broken) return 'ankle';
  if (S.medicalArc) return 'ill';
  if (S.forcedTapout && S.home?.forced) return 'home';
  if (S.warmth < 30 || S.soakedThrough) return 'cold';
  if (S.hunger < 30 || (S.hungerStreakDays ?? 0) > 2) return 'hunger';
  if (S.conditions.bearDread.active) return 'bear';
  if (S.conditions.raiderSiege.active) return 'raids';
  return 'worn';
}

const next = (step: string, arg?: string): string => `hideModal(); farewell('${step}'${arg === undefined ? '' : `,'${arg.replace(/'/g, "\\'")}'`})`;
const go = (step: string, label = 'Go on'): SceneChoice[] => [{ label, onclick: next(step) }];
const say1 = (name: string): SceneLine[] => { const t = sayLine(name, { vars: vars() }); return t ? [{ text: t }] : []; };
const can = (name: string): Line[] => pool(name).filter((l) => fits(l.when));
const byId = (name: string, id?: string): Line | undefined => pool(name).find((l) => l.id === id);
/** What fits, the weightiest first, ties shuffled. */
function best(name: string, n: number): Line[] {
  return shuffle([...can(name)]).sort((a: Line, b: Line) => (b.weight ?? 1) - (a.weight ?? 1)).slice(0, n);
}
const text = (l: Line): string => fill(l.text, vars());

export function startFarewell(kind: How, from?: 'tap' | 'med'): void {
  S.farewell = { how: from ?? kind, why: kind === 'win' && !from ? 'won' : whyItEnded(from ?? kind), won: kind === 'win' };
  if (kind === 'win' && !from){ S.farewell.how = 'win'; farewell('first'); return; }
  farewell('call');
}

export function farewell(step?: string, arg?: string): void {
  const F = S.farewell;
  if (!F) return;
  const heli = iceOnLake();
  switch (step){
    case 'call': {
      // You pressed it, he broke, or they came for you. If nobody else is left out there it still starts like this (A10).
      const how = F.how === 'med' ? 'pulled' : S.forcedTapout || S._ankleInevitable ? 'broke' : 'chose';
      showScene({ kind: 'scene', id: `call-${how}`, art: how === 'pulled' ? 'pulled' : 'call',
        lines: [...say1(`end.${how}.open`), ...say1(`end.${how}.why`), ...say1(`end.${how}.close`)],
        choices: go(F.won ? 'packed' : 'morning') });
      return;
    }
    case 'morning': {
      const touched = best('end.touch', 4);
      F.touched = touched.map((l) => l.id);
      showScene({ kind: 'scene', id: 'morning', art: 'morning', title: 'The morning after', data: { touched: F.touched },
        lines: [...say1('end.morning.open'), ...touched.map((l) => ({ text: text(l) })), ...say1('end.morning.close')],
        choices: go('motor') });
      return;
    }
    case 'motor': {
      const choices = can('end.motor').map((l) => ({ label: l.label!, onclick: next('waited', l.id) }));
      showScene({ kind: 'scene', id: 'motor', art: heli ? 'rotors' : 'motor', title: heli ? 'The rotors' : 'The motor', lines: say1('end.motor.open'), choices });
      return;
    }
    case 'waited': {
      const l = byId('end.motor', arg);
      F.waited = arg;
      showScene({ kind: 'scene', id: `wait-${arg}`, art: `wait-${arg}`, lines: l ? [{ text: text(l) }] : [], choices: go('why') });
      return;
    }
    case 'why': {
      const answers = best('end.why', 4);
      const nothing = byId('end.why.nothing', 'why-nothing');
      const all = [...answers, ...(nothing ? [nothing] : [])];
      showScene({ kind: 'scene', id: 'why', art: 'why', lines: say1('end.why.open'),
        choices: all.map((l) => ({ label: l.label!, onclick: next('answered', l.id) })) });
      return;
    }
    case 'answered': {
      const l = byId('end.why', arg) ?? byId('end.why.nothing', arg);
      S.endingChoices.why = l && arg !== 'why-nothing' ? l.label : null;
      showScene({ kind: 'scene', id: 'answered', art: 'why', lines: l ? [{ text: text(l) }] : [], choices: go('look') });
      return;
    }
    case 'look': {
      showScene({ kind: 'scene', id: 'look', art: 'look', title: 'The last look', lines: say1('end.look.open'),
        choices: best('end.look', 5).map((l) => ({ label: l.label!, onclick: next('looked', l.id) })) });
      return;
    }
    case 'looked': {
      const l = byId('end.look', arg);
      S.endingChoices.lastLook = l?.label ?? null;
      F.looked = arg;
      showScene({ kind: 'scene', id: 'looked', art: `look-${arg}`, lines: l ? [{ text: text(l) }] : [], choices: go(F.won ? 'leave' : 'away') });
      return;
    }
    case 'away': {
      showScene({ kind: 'scene', id: 'away', art: heli ? 'away-air' : 'away-water', lines: [...say1('end.away'), ...say1('end.away.others')], choices: go('home') });
      return;
    }
    case 'home': showCallHome(S.cause); return;

    // ---- You won (12.1).
    case 'first':
      showScene({ kind: 'scene', id: 'first-light', art: 'first-light', lines: [...say1('win.first'), ...say1('win.motor'), { who: 'You', text: 'The medics. They come every week or so.' }], choices: go('check') });
      return;
    case 'packed':
      // The best ending in the game: he has quit, or been told to stop, and the boat comes to say otherwise.
      showScene({ kind: 'scene', id: 'packed', art: 'packed', lines: [...say1('win.packed'), ...say1('win.sorry')], choices: go('won') });
      return;
    case 'check':
      showScene({ kind: 'scene', id: 'check', art: 'check', lines: [
        ...say1('win.check'), { who: 'The medic', text: 'Morning, Dan. Sit down for me.' }, ...say1('win.kerry'),
        { who: 'Kerry', text: 'This one is not a check, Dan. Well, it is. You pass.', clip: 'win-kerry-1' }], choices: go('won') });
      return;
    case 'won':
      showScene({ kind: 'scene', id: 'won', art: 'won', data: { silence: true }, lines: [
        { who: 'Kerry', text: 'The last of the others went home a few days ago. You are the only one left out here. You won.', clip: 'win-kerry-2', hold: 3 },
        ...say1(F.how === 'win' ? 'win.still' : 'win.stillPacked')], choices: go('mara') });
      return;
    case 'mara':
      showScene({ kind: 'scene', id: 'mara', art: 'mara', data: { theme: true }, lines: [
        ...say1('win.mara'), { who: 'Mara', text: 'Hey, you. You look terrible.', clip: 'win-mara-1' },
        { who: 'Mara', text: 'I said come home skinny and rich. You did both.', clip: 'win-mara-2' }, ...say1('win.hold'),
        heli ? { who: 'Kerry', text: `Take your time. ${S.cast?.prizeLabel ?? ''}, Dan.` }
          : { who: 'Kerry', text: `Take your time. The plane is waiting at the narrows. ${S.cast?.prizeLabel ?? ''}, Dan.`, clip: 'win-kerry-3' }], choices: go('show') });
      return;
    case 'show':
      showScene({ kind: 'scene', id: 'show', art: 'show', title: 'Showing her', lines: say1('win.show.open'),
        choices: best('win.show', 5).map((l) => ({ label: l.label!, onclick: next('shown', l.id) })) });
      return;
    case 'shown': {
      const l = byId('win.show', arg);
      F.shown = arg;
      showScene({ kind: 'scene', id: 'shown', art: `show-${arg}`, lines: l ? [{ text: text(l) }] : [], choices: go('look') });
      return;
    }
    case 'leave':
      showScene({ kind: 'scene', id: 'leave', art: heli ? 'away-air' : 'away-water', data: { flyover: true }, lines: [...say1('win.leave'), { text: 'Every one of them home.' }], choices: go('home') });
      return;

    // ---- It stopped by itself, or something stopped it (12.3).
    case 'collapse':
      showScene({ kind: 'scene', id: 'collapse', art: 'collapse', lines: [...say1('end.collapse')], choices: go('dark') });
      return;
    case 'dark':
      showScene({ kind: 'scene', id: 'dark', art: 'dark', data: { silence: true }, lines: say1('end.dark'), choices: go('ceiling') });
      return;
    case 'ceiling':
      showScene({ kind: 'scene', id: 'ceiling', art: 'ceiling', lines: [...say1('end.ceiling')], choices: go('home') });
      return;
    case 'white':
      showScene({ kind: 'scene', id: 'white', art: 'white', data: { silence: true, seconds: 8 }, lines: [{ text: 'White.' }], choices: go('after') });
      return;
    case 'after':
      showScene({ kind: 'scene', id: 'days-later', art: 'days-later', title: 'Four days later', lines: [...say1('end.after.crew'), ...best('end.after.camp', 3).map((l) => ({ text: text(l) })), ...say1('end.after.close')],
        choices: [{ label: 'Go on', onclick: "hideModal(); showFinalStatsScreen('dead')" }] });
      return;
    default: showFinalStatsScreen(S.cause);
  }
}

export function startDeath(violent: boolean): void {
  S.farewell = { how: 'dead', why: violent ? 'killed' : whyItEnded('med'), won: false };
  farewell(violent ? 'white' : 'collapse');
}

/** The one sentence about who he was. The only place in the game that says "he" (12.4). */
export function whoHeWas(): string {
  return sayLine('end.who', { vars: vars() }) ?? `He lasted ${S.day} days.`;
}
/** Six months later, in short paragraphs. Every fact in it is true. */
export function sixMonths(): string[] {
  const F = S.farewell ?? {};
  const out: string[] = [];
  const add = (name: string): void => { const t = sayLine(name, { vars: vars() }); if (t) out.push(t); };
  add('later.open');
  add('later.food');
  add('later.beasts');
  add('later.body');
  if (S.letters.length){
    const l = pick(S.letters) as { day: number; text: string };
    out.push(`A letter from day ${l.day}, never sent: <span class="equote">"${l.text}"</span>`);
  } else if (S.confessionals.length){
    const q = pick(S.confessionals) as { day: number; text: string };
    out.push(`Day ${q.day}, to the camera: <span class="equote">"${q.text}"</span> They left that bit in.`);
  }
  if (S.endingChoices?.why) out.push(`People ask why you stopped. "${S.endingChoices.why}" is what you say. It is still true.`);
  const look = byId('later.look', `later-${F.looked}`);
  if (look) out.push(text(look));
  add(F.won ? 'later.close.won' : 'later.close');
  return out;
}
