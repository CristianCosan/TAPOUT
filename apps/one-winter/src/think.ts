// When Dan thinks out loud (D-067, D-068). A thought is due every four to five days, every two to three while he
// is low, and waits for a quiet moment. Firsts and big days may speak in between. What he says to the camera is
// always heard. Each line at most once a run. Reads the run to choose a line; nothing here changes the run.
import { BUILD_TASKS, HUNT_VOICE, THOUGHTS, THOUGHT_TIMING as D, confessionClips, type Thought, type ThoughtWhen } from '@tapout/content';
import { modalEl } from './dom.ts';
import { SES, T } from './run.ts';
import { G } from './state.ts';
import { silence, speak, speakPieces, stopTalk, talking } from './talk.ts';

/** Only ever one of these a run, however often it happens. */
const ONCE = new Set<ThoughtWhen>(['campSpot', 'arriveShore', 'arriveWoods', 'firstNight', 'firstFire', 'firstFish', 'firstSnare', 'firstKill', 'wavering']);
const pick = <X>(xs: readonly X[]): X | undefined => xs[Math.floor(Math.random() * xs.length)];

interface Marks { loc: string; day: number; frost: boolean; winter: boolean; storm: boolean; two: boolean; rivals: number; fires: number; fish: number; snared: number; kills: number; predator: boolean; wavering: boolean; talks: number; hunt: string }
function marks(): Marks {
  const V = G.V, t = V.tot ?? {};
  return {
    loc: V.loc, day: V.day, frost: !!V.firstFrostHit, winter: !!V.winter, storm: V.weather === 'storm', two: !!V.finalTwoAnnounced, rivals: T.rivalsShown(), fires: t.fires ?? 0,
    fish: (t.lines ?? 0) + (t.net ?? 0), snared: t.snared ?? 0, kills: t.animalsKilled ?? 0, predator: !!V.predatorNearby, wavering: !!V.resolveState && V.resolveState !== 'Steady',
    talks: V.confessionals?.length ?? 0, hunt: V.hunt?.state ?? 'none',
  };
}
function moments(p: Marks, n: Marks): ThoughtWhen[] {
  const out: ThoughtWhen[] = [];
  if (n.loc === 'shore' && p.loc !== 'shore') out.push('arriveShore');
  if (n.loc === 'woods' && p.loc !== 'woods') out.push('arriveWoods');
  if (n.day === 2 && p.day === 1) out.push('firstNight');
  if (n.frost && !p.frost) out.push('frost');
  if (n.winter && !p.winter) out.push('snow');
  if (n.storm && !p.storm) out.push('storm');
  if (n.two && !p.two) out.push('finalTwo');
  else if (n.rivals < p.rivals) out.push('rivalGone');
  if (n.fires > 0 && p.fires === 0) out.push('firstFire');
  if (n.fish > 0 && p.fish === 0) out.push('firstFish');
  if (n.snared > 0 && p.snared === 0) out.push('firstSnare');
  if (n.kills > 0 && p.kills === 0) out.push('firstKill');
  if (n.predator && !p.predator) out.push('predator');
  if (n.wavering && !p.wavering) out.push('wavering');
  return out;
}
function fits(t: Thought): boolean {
  const V = G.V, h = ((V.hour % 24) + 24) % 24, night = h < T.dawnHour() || h > T.duskHour();
  if (t.area && t.area !== V.loc) return false;
  if (t.night !== undefined && t.night !== night) return false;
  if (t.winter !== undefined && t.winter !== !!V.winter) return false;
  if (t.fromDay && V.day < t.fromDay) return false;
  if (t.weather && !t.weather.includes(V.weather)) return false;
  if (t.morning && !(h >= T.dawnHour() && h < T.dawnHour() + 3)) return false;
  return true;
}
function body(): ThoughtWhen[] {
  const V = G.V, out: ThoughtWhen[] = [];
  if (V.warmth <= D.low) out.push('cold');
  if (V.hunger <= D.low) out.push('hungry');
  if (V.thirst <= D.low) out.push('thirsty');
  if (V.energy < V.maxEnergy * D.tired) out.push('tired');
  if (V.wet >= D.wet) out.push('wet');
  return out;
}
const hours = (): number => (G.V.day - 1) * 24 + G.V.hour;
const low = (): boolean => G.V.morale <= D.lowMorale || (!!G.V.resolveState && G.V.resolveState !== 'Steady') || body().length > 0;
function due(): boolean {
  const [at, roll] = SES.lastThought(), [from, to] = low() ? D.lowStretch : D.steady;
  return hours() - at >= from + (to - from) * roll;
}
const quiet = (): boolean => !!G.V && !G.V.over && modalEl.hidden && !G.FLY && !G.CINE && !G.OWCARD && !G.FALL && !document.hidden && !talking();

function think(when: ThoughtWhen): boolean {
  const had = SES.heardThoughts();
  if (ONCE.has(when) && THOUGHTS.some((t) => t.when === when && had.includes(t.id))) return false;
  const line = pick(THOUGHTS.filter((t) => t.when === when && !had.includes(t.id) && fits(t)));
  if (!line || !speak(line.id, line.say)) return false;
  SES.markThought(line.id, hours());
  return true;
}

let prev: Marks | null = null, run: unknown = null, dueAt: number | null = null, lastBuild = -99;
/** Waiting for a quiet moment. Hunting lines are short and go first; they go stale quickly. */
let held: Array<{ say: () => boolean; until: number }> = [];
const now = (): number => performance.now() / 1000;
const hunting = (key: keyof typeof HUNT_VOICE): void => {
  held = held.filter((h) => h.until - now() > 26);
  held.unshift({ until: now() + 14, say: () => {
    const l = pick(HUNT_VOICE[key])!;
    return speak(l.id, l.say);
  } });
};

/** After every change in the run. */
export function noticeThoughts(): void {
  if (!G.V) return;
  const n = marks();
  if (run !== G.V) {
    run = G.V;
    prev = null;
    held = [];
    dueAt = null;
    lastBuild = -99;
  }
  const p = prev;
  prev = n;
  if (!p) {
    if (n.day === 1 && G.V.hour < 7.5) held.push({ until: now() + 150, say: () => think('campSpot') });
    return;
  }
  if (G.V.over) {
    held = [];
    return;
  }
  if (n.talks > p.talks) {
    const text = G.V.confessionals.at(-1)?.text ?? '', ids = confessionClips(text).map((c) => c.id);
    held.unshift({ until: now() + 20, say: () => speakPieces(ids, '') });
  }
  if (n.hunt !== p.hunt) {
    if (n.hunt === 'tracks' || n.hunt === 'hot' || n.hunt === 'spotted') hunting(n.hunt);
    else if (n.hunt === 'trailing') hunting('hit');
    else if (n.hunt === 'none' && n.kills === p.kills) {
      if (p.hunt === 'spotted' && n.day === p.day) hunting(/You've got it/.test(String(G.V.log?.[0]?.msg)) ? 'hit' : 'miss');
      else if (p.hunt !== 'spotted' && n.day === p.day) hunting('lost');
    }
  }
  for (const when of moments(p, n)) held.push({ until: now() + 90, say: () => hours() - SES.lastThought()[0] >= D.momentGap && think(when) });
}
/** Halfway through a build he says one of his lines about it. */
export function buildingAloud(key: string, done: number): void {
  const spec = BUILD_TASKS[key];
  if (!spec || done !== Math.max(1, Math.floor(spec.jobs.length / 2)) || hours() - lastBuild < 10) return;
  const had = SES.heardThoughts(), i = Math.floor(Math.random() * spec.say.length), id = `b-${key}-${i}`;
  if (spec.say.some((_, k) => had.includes(`b-${key}-${k}`)) || !speakPieces([id], spec.say[i]!, 0)) return;
  lastBuild = hours();
  SES.markThought(id, SES.lastThought()[0]);
}
/** He looks at something. If a thought is due anyway, it is about that. */
export function lookingAt(what: string): void {
  if (quiet() && due() && silence() > 6) think(`look:${what}`);
}
/** Looking closely at one of the three things from home: heard once, whatever the clock says. */
export function aboutKeepsake(id: string): void {
  const t = THOUGHTS.find((x) => x.id === id);
  if (!t || SES.heardThoughts().includes(id)) return;
  stopTalk();
  if (speak(id, t.say)) SES.markThought(id, SES.lastThought()[0]);
}
setInterval(() => {
  held = held.filter((h) => h.until > now());
  if (!quiet()) return;
  if (held.length) {
    if (silence() > 1.5) held.shift()!.say();
    return;
  }
  if (!due()) {
    dueAt = null;
    return;
  }
  dueAt ??= now();
  // A little while first, for him to look at something worth a line.
  if (now() - dueAt < D.lookWait || silence() < D.minGap) return;
  const pools: ThoughtWhen[] = low() ? ['low', ...body().sort(() => Math.random() - 0.5), 'quiet'] : [...(Math.random() < 0.5 ? body() : []), 'quiet'];
  for (const when of pools) if (think(when)) return;
}, 1000);
