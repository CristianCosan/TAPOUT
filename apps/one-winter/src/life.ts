// Who else is about. The run decides who can be here; this decides when they show themselves and what they do.
// Nothing in it is a rule: they are company, and they leave when he comes too near.
import { LIFE_TEXT, type Neighbour } from '@tapout/content';
import { calm, cast, him, stage } from './scene.ts';
import { G } from './state.ts';
import { ROOM, beastShadow, carcass, drawBeast, type Act, type Beast } from './world/beasts.ts';
import { clamp, type Pen } from './world/ink.ts';
import { SPOT } from './world/land.ts';
import { night, type Look } from './world/look.ts';
import { TRAIL } from './world/sign.ts';
import type { Actor } from './world/stage.ts';

interface Step {
  /** Go there. Without it: stay for `secs`. */
  to?: readonly [number, number];
  gait?: 1 | 2;
  secs?: number;
  /** Do its own thing meanwhile, this many times. */
  habit?: number;
  /** Come up from behind something (0) or go down behind it (1). */
  sink?: 0 | 1;
}
interface Guest { b: Beast; who: Neighbour | null; x: number; y: number; face: 1 | -1; k: number; steps: Step[]; t0: number; gone: number; sink: number; shy: number; shot?: boolean; bolted?: boolean; born: number }
const SPEED: Record<Beast, number> = { marten: 210, raven: 230, jay: 220, wolverine: 90, fox: 130, hare: 330, grouse: 150, duck: 34, beaver: 38, squirrel: 190, deer: 420, moose: 330, wolves: 0, grizzly: 60, owl: 160, lynx: 120 };
let guests: Guest[] = [], at = '', nextAt = 0, before = 0;
/** Chance here is only for looks. */
const R = Math.random;
const some = <X>(xs: readonly X[]): X => xs[Math.floor(R() * xs.length)]!;

const guest = (b: Beast, x: number, y: number, steps: Step[], o: Partial<Guest> = {}): Guest => ({ b, who: b in LIFE_TEXT ? (b as Neighbour) : null, x, y, face: 1, k: 1, steps, t0: 0, gone: 0, sink: 0, shy: 0, born: 0, ...o });

/** How high the woodpile stands, for whoever sits on it. */
const pileTop = (L: Look): number => {
  const c = L.camp, logs = Math.min(3, Math.floor(Math.max(0, Math.ceil(c.logs / 1.4) - 1) / 4)), sticks = c.firewood > 0 ? Math.min(4, Math.floor((Math.min(33, c.firewood) - 1) / 8)) : 0;
  return SPOT.camp.pile[1] - (c.logs > 0 ? 18 + logs * 14 : c.firewood > 0 ? sticks * 10 - 8 : -4);
};
const roof = (L: Look): number => (L.camp.cache >= 3 ? SPOT.camp.cache[1] - 172 : 0);
const PERCH = [SPOT.camp.snag[0] + 52, SPOT.camp.snag[1] - 180] as const, LOW = [SPOT.camp.snag[0] - 38, SPOT.camp.snag[1] - 125] as const;

/** Roger on his branch every morning, before he has a name and after. */
function roger(L: Look): Guest | null {
  const V = G.V;
  if (L.site !== 'camp' || L.sky === 'storm' || night(L) > 0.25 || !(V.ravenSeen > 0 || V.crowNamed) || L.hour > L.dawn + (V.crowNamed ? 5 : 3)) return null;
  return guest('raven', 1000, 330, [{ to: PERCH, gait: 2 }], { who: V.crowNamed ? 'roger' : 'raven', face: 1, k: 0.92 });
}
/** Betty: a branch at the trees, then the edge of camp, then the woodpile, then him. */
function betty(L: Look): Guest | null {
  const j = G.V.jay;
  if (L.site !== 'camp' || !j?.appeared || j.gone || L.sky === 'storm' || night(L) > 0.3) return null;
  const c = L.camp, seat: readonly [number, number] = j.stage <= 1 ? LOW : j.stage === 2 ? [SPOT.camp.crate[0] + 22, SPOT.camp.crate[1] - 49] : [SPOT.camp.pile[0] + (c.logs > 0 ? 18 : 0), pileTop(L)];
  return guest('jay', seat[0] - 260, seat[1] - 190, [{ to: seat, gait: 2 }], { who: j.stage >= 4 ? 'betty' : 'jay', k: j.stage <= 1 ? 1 : 1.12 });
}
const over = (x0: number, x1: number): 1 | -1 => (x1 >= x0 ? 1 : -1);

/** Someone passing through. Only who could be here today, and never on top of him. */
function passer(L: Look): Guest | null {
  const V = G.V, n = night(L), wild = L.sky === 'storm', rain = L.sky === 'rain', store = L.camp.raw + L.camp.smoked + L.camp.loose, iced = L.ice > 0, white = L.season === 'snow' || L.season === 'deep' ? 1 : L.season === 'frost' ? 0.55 : 0;
  const can: Array<() => Guest> = [], side = R() < 0.5;
  if (wild) return null;
  if (L.site === 'camp') {
    if (V.day >= 2 && n < 0.9 && store > 0) {
      // Up over the edge of whatever holds the food, a small dance, gone.
      const spots: Array<readonly [number, number]> = [[SPOT.camp.pile[0] - 34, pileTop(L) + 2], [SPOT.camp.crate[0] + 26, SPOT.camp.crate[1] - 47]];
      if (L.camp.cache >= 3) spots.push([SPOT.camp.cache[0] + 14, roof(L)]);
      const s = some(spots), g = (): Guest => guest('marten', s[0], s[1], [{ sink: 0 }, { secs: 1.8 }, { secs: 2.6, habit: 1 }, { secs: 0.7 }, { sink: 1 }], { sink: 1, face: s[0] < 760 ? 1 : -1, shy: 0, k: 0.86 });
      can.push(g, g);
    }
    if (n < 0.5 && !rain) can.push(() => guest('squirrel', side ? 540 : 1240, 748, [{ to: [side ? 470 : 1290, 752], gait: 1 }, { secs: 2.4, habit: 1 }, { to: [side ? 330 : 1500, 730], gait: 2 }], { shy: 130, face: side ? -1 : 1 }));
    if (L.hour < L.dawn + 2.5 || L.hour > L.dusk - 1.5) can.push(() => guest('hare', side ? 250 : 1340, 806, [{ to: [side ? 352 : 1262, 812], gait: 1 }, { secs: 7 }, { to: [side ? 120 : 1560, 790], gait: 2 }], { shy: 260, face: side ? 1 : -1 }));
  } else if (L.site === 'woods') {
    if (n < 0.4 && !rain) can.push(() => guest('squirrel', 700, 727, [{ secs: 2.6, habit: 1 }, { to: [560, 726], gait: 2 }, { secs: 1.6 }, { to: [420, 734], gait: 2 }, { to: [300, 660], gait: 2 }], { shy: 150, face: -1 }));
    if (n < 0.7) can.push(() => guest('hare', 1330, 812, [{ to: [1236, 818], gait: 1 }, { secs: 8 }, { to: [1640, 770], gait: 2 }], { shy: 290, face: -1 }));
    if (n < 0.4 && !rain) can.push(() => guest('grouse', 1390, 758, [{ to: [1250, 764], gait: 1 }, { secs: 5, habit: 1 }, { to: [1180, 768], gait: 1 }, { secs: 2 }, { to: [1650, 420], gait: 2 }], { shy: 200, face: -1 }));
    if (V.day >= 4 && n < 0.8) can.push(() => guest('fox', 1660, 742, [{ to: [1290, 748], gait: 1 }, { secs: 2.2, habit: 1 }, { to: [1660, 726], gait: 1 }], { shy: 210, face: -1, k: 0.92 }));
    if (V.ravenSeen > 0 && n < 0.3) can.push(() => guest('raven', 1400, 300, [{ to: [SPOT.woods.snag[0] - 42, SPOT.woods.snag[1] - 170], gait: 2 }, { secs: 9, habit: 2 }, { to: [200, 200], gait: 2 }], { who: V.crowNamed ? 'roger' : 'raven', face: -1, k: 0.9 }));
  } else if (!iced) {
    if (n < 0.6) can.push(() => guest('duck', 1560, 652, [{ to: [1330, 640], gait: 1 }, { secs: 2.6, habit: 1 }, { to: [1190, 652], gait: 1 }, { secs: 2.8, habit: 1 }, { to: [1660, 636], gait: 1 }], { shy: 130, face: -1 }));
    if (L.hour > L.dusk - 1.6 || L.hour < L.dawn + 1) can.push(() => guest('beaver', 1660, 588, [{ to: [820, 604], gait: 1 }], { face: -1, k: 0.8 }));
  } else if (V.day >= 4 && n < 0.8) can.push(() => guest('fox', 1660, 640, [{ to: [1180, 668], gait: 1 }, { secs: 2.4, habit: 1 }, { to: [620, 660], gait: 1 }, { to: [340, 640], gait: 1 }], { shy: 150, face: -1, k: 0.8 }));
  if (!can.length) return null;
  const g = some(can)();
  if (Math.abs(g.x - him.x) < 180) return null;
  return Object.assign(g, { white });
}

/** Off it goes: birds up and away, the rest along the ground, away from him. */
function bolt(q: Guest, from = him.x): void {
  if (q.bolted) return;
  const dir = q.x >= from ? 1 : -1, bird = q.b === 'raven' || q.b === 'jay' || q.b === 'grouse' || q.b === 'duck';
  q.bolted = true;
  q.steps = q.sink > 0 || q.b === 'marten' ? [{ sink: 1 }] : [{ to: bird ? [q.x + dir * 700, q.y - 420] : [dir > 0 ? 1760 : -160, q.y - 14], gait: 2 }];
  q.t0 = 0;
}

/** One step of whatever it is doing. False when it has left. */
function live(q: Guest, dt: number, perched: boolean): boolean {
  const s = q.steps[0];
  q.born += dt;
  if (!s) {
    q.t0 += dt;
    return perched;
  }
  q.t0 += dt;
  let done: boolean;
  if (s.sink !== undefined) {
    q.sink = clamp(q.sink + (s.sink ? dt : -dt) * 3.4, 0, 1);
    done = q.sink === s.sink;
  } else if (s.to) {
    const dx = s.to[0] - q.x, dy = s.to[1] - q.y, d = Math.hypot(dx, dy), v = Math.min(d, SPEED[q.b] * (s.gait === 2 && !['duck', 'beaver'].includes(q.b) ? 1.5 : s.gait === 2 ? 9 : 0.55) * dt * (0.6 + q.k * 0.4));
    if (Math.abs(dx) > 2) q.face = over(q.x, s.to[0]);
    if (d > 0.5) {
      q.x += (dx / d) * v;
      q.y += (dy / d) * v;
      q.gone += v / q.k;
    }
    done = d <= v + 0.5;
  } else done = q.t0 >= (s.secs ?? 1);
  if (done) {
    q.steps.shift();
    q.t0 = 0;
    if (!q.steps.length && !perched) return false;
  }
  return q.x > -240 && q.x < 1840 && q.y > -100;
}
const actOf = (q: Guest, t: number): Act => {
  const s = q.steps[0], habit = s?.habit && s.secs ? ((q.t0 / s.secs) * s.habit) % 1 : !s && (q.b === 'raven' || q.b === 'jay') ? Math.max(0, ((q.t0 % 7) - 5) / 2) : 0;
  return { t: t + q.k * 7, gait: s?.to ? s.gait ?? 1 : 0, gone: q.gone, habit, white: (q as Guest & { white?: number }).white ?? 0, ...(q.shot ? { shot: true } : {}) };
};
function actor(q: Guest, t: number): Actor {
  const [w, h] = ROOM[q.b], k = q.k;
  return {
    x: q.x, y: q.y, r: w * k + 8, h: h * k + 30, unlit: q.b === 'wolves',
    draw: (g: Pen) => {
      if (q.sink > 0 || q.steps.some((s) => s.sink !== undefined)) {
        // Behind something: only what is above its edge.
        g.beginPath();
        g.rect(-w * k - 8, -h * k - 30, (w * k + 8) * 2, h * k + 30);
        g.clip();
        g.translate(0, h * 0.62 * q.sink * k + 4);
      }
      g.scale(q.face * k, k);
      if (q.sink === 0 && !(q.steps[0]?.gait === 2 && ['raven', 'jay', 'grouse', 'duck'].includes(q.b))) beastShadow(g, q.b);
      drawBeast(g, q.b, actOf(q, t));
    },
  };
}

/** Whoever a card is about stands in the picture while it is open. */
const ON_CARD: ReadonlyArray<readonly [RegExp, (L: Look) => Guest]> = [
  [/bear|cubs/i, () => guest('grizzly', 1236, 752, [], { face: -1, k: 0.92 })],
  [/^wolves|^pack/i, () => guest('wolves', 1116, 700, [])],
  [/wolverine/i, (L) => guest('wolverine', L.camp.cache >= 3 ? 404 : SPOT.camp.cache[0] + 84, 764, [], { face: -1 })],
  [/^fox/i, () => guest('fox', 1090, 800, [], { face: -1 })],
  [/marten|scratching/i, () => guest('marten', 1090, 806, [], { face: -1 })],
  [/^moose/i, () => guest('moose', 1190, 628, [], { face: -1, k: 0.56, sink: 0.3 })],
  [/^owl/, () => guest('owl', SPOT.camp.snag[0] + 52, SPOT.camp.snag[1] - 180, [], { face: 1 })],
  [/^lynx/, () => guest('lynx', 1130, 772, [], { face: -1 })],
  [/^grouse/, () => guest('grouse', 1096, 640, [], { face: -1, k: 1.15 })],
  [/^button/, () => guest('raven', PERCH[0], PERCH[1], [], { who: 'roger', k: 0.92 })],
  [/raven|roger|crow/i, () => guest('raven', PERCH[0], PERCH[1], [], { k: 0.92 })],
  [/jay|betty|birdBook/i, (L) => guest('jay', SPOT.camp.pile[0] + 18, pileTop(L), [], { who: 'betty', k: 1.12 })],
];
const pinned = { key: '', q: null as Guest | null };
function onCard(L: Look): Guest | null {
  const s = G.VW?.scene, key = s && !G.V?.over ? `${s.art ?? s.id}` : '';
  if (key !== pinned.key) Object.assign(pinned, { key, q: ON_CARD.find(([re]) => re.test(key))?.[1](L) ?? null });
  return pinned.q;
}
/** Where the one on the card stands, and how much room it takes. */
export const onCardAt = (): { x: number; y: number; w: number; h: number } | null => {
  const q = pinned.q;
  return q ? { x: q.x, y: q.y, w: ROOM[q.b][0] * q.k, h: ROOM[q.b][1] * q.k } : null;
};
/** The picture leans towards whoever a card is about, so a narrow screen shows both of them. */
const lean = (q: Guest | null): void => {
  if (q && ['grizzly', 'moose', 'wolverine', 'wolves'].includes(q.b)) him.eye = (him.x + q.x) / 2;
};

/** The animal he has found. It stands there until he does something about it. */
const quarry = { q: null as Guest | null, state: '' };
function hunted(L: Look): Guest | null {
  const h = L.hunt, w = TRAIL[L.site], key = h ? `${h.state}${h.beast ?? ''}${L.site}` : '';
  if (key === quarry.state) return quarry.q;
  const was = quarry.q;
  quarry.state = key;
  if (h?.state === 'spotted' && h.beast) {
    const b = h.beast, big = b === 'deer' || b === 'moose', s = b === 'duck' ? ([1150, 664] as const) : b === 'squirrel' && L.site === 'woods' ? ([700, 727] as const) : big ? w.stand : w.small, face = s[0] < him.x ? 1 : -1;
    const q = guest(b, s[0], s[1], [], { face, k: b === 'moose' ? 0.86 : b === 'deer' ? 0.94 : 1.1 });
    // He stops where he can see it, and so can you.
    him.tx = clamp(s[0] + face * 380, 260, 1240);
    quarry.q = Object.assign(q, { white: L.season === 'snow' || L.season === 'deep' ? 1 : 0 });
  } else {
    quarry.q = null;
    him.eye = null;
    // Hit or missed, it is gone from there.
    if (was && !calm()) {
      was.bolted = false;
      if (h?.state === 'trailing') was.shot = true;
      bolt(was, was.x < him.x ? was.x + 1 : was.x - 1);
      guests.push(was);
    }
  }
  return quarry.q;
}
/** Where the animal he has found stands, for the bow. */
export const target = (): { x: number; y: number; b: Beast } | null => {
  const q = quarry.q;
  return q ? { x: q.x, y: q.y - ROOM[q.b][1] * q.k * (q.b === 'deer' || q.b === 'moose' ? 0.4 : 0.32), b: q.b } : null;
};

cast.push((L, t) => {
  if (!G.V || L.arrived < 4) return [];
  const dt = clamp(t - before, 0, 0.1), key = `${L.site}`;
  before = t;
  const fresh = at !== key;
  if (fresh) {
    // A new place: whoever lives there is already sitting where they sit.
    at = key;
    guests = [];
    quarry.state = '';
    quarry.q = null;
    him.eye = null;
    nextAt = t + 6 + R() * 14;
  }
  const had = pinned.q, out: Actor[] = [], card = onCard(L), n = night(L);
  if (had !== card) {
    if (!quarry.q && !him.hold) him.eye = null;
    lean(card);
  }
  const residents: Array<readonly [string, Guest | null]> = [['raven', roger(L)], ['jay', betty(L)]];
  for (const [b, want] of residents) {
    const have = guests.find((q) => q.b === b && !q.bolted && q.shy === 0 && q.steps.length < 2);
    if (want && !have) {
      const seat = want.steps[0]!.to!;
      if (fresh || calm()) Object.assign(want, { x: seat[0], y: seat[1], steps: [], face: b === 'jay' ? 1 : -1 });
      guests.push(want);
    } else if (!want && have) bolt(have);
    else if (want && have) {
      have.who = want.who;
      const seat = want.steps[0]!.to!;
      if (!have.steps.length && Math.hypot(have.x - seat[0], have.y - seat[1]) > 6) have.steps = [{ to: seat, gait: 2 }];
    }
  }
  if (!calm() && t > nextAt && !G.CINE && !G.FLY) {
    nextAt = t + 22 + R() * 45;
    const p = L.hunt || card ? null : passer(L);
    if (p) guests.push(p);
  }
  guests = guests.filter((q) => {
    if (q.shy > 0 && !q.bolted && Math.hypot(q.x - him.x, (q.y - him.y) * 0.8) < q.shy) bolt(q);
    return live(q, calm() ? 0 : dt, q.b === 'raven' || q.b === 'jay' ? !q.bolted && q.shy === 0 && q.steps.length < 2 : false);
  });
  // Betty lands on him now and then, once they know each other that well.
  const j = guests.find((q) => q.b === 'jay' && !q.bolted);
  if (j && G.V.jay?.stage >= 4 && !j.steps.length && !calm()) {
    const seat = him.pose === 'sit' && Math.floor(t / 26) % 3 === 0;
    if (seat && Math.abs(him.x - j.x) > 30) j.steps = [{ to: [him.x - 10 * him.face, him.y - 134], gait: 2 }];
  }
  for (const q of guests) out.push(actor(q, t));
  const h = hunted(L);
  if (h && h !== card) {
    h.t0 += dt;
    if (!him.hold) him.eye = (him.x + h.x) / 2;
    out.push(actor(h, t));
  }
  if (card) out.push(actor(card, t));
  else if (L.site === 'camp' && n > 0.8 && (G.V.predatorNearby || G.V.predatorPending) && G.V.day >= 3) out.push(actor(guest('wolves', 1180, 690, [], { k: 0.9 }), t));
  const k = L.kill;
  if (k) {
    const [x, y] = TRAIL[L.site].kill;
    out.push({ x, y, r: 190, h: 110, draw: (g) => carcass(g, k.beast, k.left, k.carved) });
  }
  return out;
});

/** Who is under the finger, if anybody. */
export function beastAt(x: number, y: number): { who: Neighbour; x: number; y: number } | null {
  for (const q of guests) {
    const [w, h] = ROOM[q.b];
    if (q.who && !q.bolted && Math.abs(x - q.x) < Math.max(26, w * q.k * 0.6) && y < q.y + 14 && y > q.y - Math.max(40, h * q.k * 0.9)) return { who: q.who, x: q.x, y: q.y - h * q.k * 0.7 };
  }
  return null;
}
/** What he thinks when he looks at it, a different one each time. */
const told = new Map<string, number>();
export function lookAt(who: Neighbour): string {
  const ls = LIFE_TEXT[who].lines, i = told.get(who) ?? Math.floor(R() * ls.length);
  told.set(who, i + 1);
  return ls[i % ls.length]!;
}
/** For the tests and the pictures: who is here now, and somebody new on demand. */
export const LIFE = {
  who: (): string[] => [...guests.map((q) => `${q.b}${q.bolted ? ' leaving' : ''}`), ...(quarry.q ? [`${quarry.q.b} found`] : []), ...(pinned.q ? [`${pinned.q.b} on the card`] : [])],
  soon: (): void => {
    nextAt = 0;
  },
};
export const viewOf = (): typeof stage.view => stage.view;
