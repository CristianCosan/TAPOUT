import { $, closeModal } from './dom.ts';
import { endFall } from './fall.ts';
import { him as P } from './scene.ts';
import { refresh } from './hud.ts';
import { LAKES, ensureScene } from './map.ts';
import { SPOT } from './world/land.ts';
import { saveMeta } from './prefs.ts';
import { SES, save } from './run.ts';
import { music, sfx } from './sound.ts';
import { G } from './state.ts';

export const cineEl = $('cine');
export const INTRO = [
  {
    sx: 1390,
    at: [930, 600],
    k: 'Day 1 · Holdout',
    t: () =>
      `The boat pulls away. ${LAKES[(G.S.mapSeed | 0) % LAKES.length].toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())} goes quiet. You have a pack the size of a fridge and a crate of cameras.`,
    dur: 4.5,
  },
  {
    sx: 1010,
    at: [790, 500],
    t: () => 'Close enough to the water to fetch it. Thick spruce all round to break the wind off the lake. This is the spot.',
    dur: 4.5,
  },
  { sx: 1108, at: [742, 362], stage: 1, t: () => 'The camera crate goes under the big spruce, out of the snow. The show needs its footage.', dur: 4 },
  {
    sx: 716,
    at: [700, 470],
    stage: 2,
    t: () => 'A ridge pole across, the tarp pegged low on the lake side. Its open side faces where the fire will go.',
    dur: 4.5,
  },
  {
    sx: 824,
    at: [660, 470],
    stage: 3,
    t: () => 'A ring of stones a metre and a half from the tarp. Close enough to feel the heat, far enough not to burn it.',
    dur: 4.5,
  },
  {
    sx: 470,
    at: [700, 520],
    stage: 4,
    t: () => 'A chopping stump, a rack for drying fish, the pot. Home, for as long as you can stand it.',
    dur: 4,
  },
];
export function startCine(done?: () => void) {
  G.S.flags.introStage = 0;
  P.site = 'camp';
  P.x = 1610;
  P.y = SPOT.camp.ground + 48;
  P.face = -1;
  P.tx = P.x;
  P.ty = P.y;
  G.S.site = 'camp';
  G.current = ensureScene('camp');
  G.CINE = { i: -1, done, b: 0 };
  refresh();
  cineEl.hidden = false;
  $('game').classList.add('cine-on');
  $('cineSkip').hidden = false;
  $('cineSkip').textContent = G.META.introSeen ? 'Skip' : 'Skip intro';
  nextCine();
}
export function nextCine() {
  if (!G.CINE) return;
  G.CINE.i++;
  const st = (G.CINE.steps || INTRO)[G.CINE.i];
  if (!st) {
    endCine();
    return;
  }
  G.CINE.b = performance.now() / 1000;
  if (st.site && G.S.site !== st.site) {
    G.S.site = st.site;
    G.current = ensureScene(st.site);
    P.site = st.site;
    P.x = P.tx = st.from;
    P.y = P.ty = SPOT.camp.ground + 48;
      refresh();
  }
  P.face = st.sx > P.x ? 1 : -1;
  P.tx = st.sx;
  P.ty = SPOT.camp.ground + 48;
  if (st.stage != null) {
    G.S.flags.introStage = st.stage;
    sfx(st.stage === 2 || st.stage === 4 ? 'chop' : 'step');
    refresh();
  }
  $('cineK').textContent = st.k || '';
  $('cineT').textContent = st.t();
}
export function endCine() {
  if (!G.CINE) return;
  const d = G.CINE.done;
  G.CINE = null;
  G.S.flags.introStage = null;
  delete G.S.flags.introStage;
  G.META.introSeen = true;
  saveMeta(G.META);
  cineEl.hidden = true;
  $('game').classList.remove('cine-on');
  P.site = 'camp';
  P.x = P.tx = 760;
  P.y = P.ty = SPOT.camp.ground + 48;
  P.face = 1;
  refresh();
  save();
  if (d) d();
}
cineEl.addEventListener('click', (e) => {
  if (G.FALL) {
    endFall();
    return;
  }
  if (G.CINE && G.CINE.locked) return;
  if ((e.target as HTMLElement).id === 'cineSkip') {
    endCine();
    return;
  }
  nextCine();
});
export function tickCine() {
  if (!G.CINE) return;
  const st = (G.CINE.steps || INTRO)[G.CINE.i];
  if (st && performance.now() / 1000 - G.CINE.b > st.dur) nextCine();
}
// sirNights (Sir 2026-11-20): at midnight there is no choice. Dan walks back to the shelter on his own, the words on
// screen, and only then does the run go to sleep.
export function bedCine() {
  if (G.CINE) return;
  closeModal();
  G.V12M = false;
  const from = G.V.loc,
    txt = 'With the last bits of energy you drag your tired body back to the shelter and fall asleep.';
  const steps = [];
  if (from !== 'camp') steps.push({ sx: -60, k: 'Midnight', t: () => txt, dur: 3.5 });
  steps.push({
    site: 'camp',
    from: from === 'shore' ? 1500 : from === 'woods' ? 110 : P.x,
    sx: SPOT.camp.shelter[0] + 70,
    k: 'Midnight',
    t: () => txt,
    dur: 5,
  });
  P.face = -1;
  G.CINE = { i: -1, b: 0, steps, locked: true, done: () => SES.click('hideModal(); forcedSleep()') };
  music.mood('night');
  cineEl.hidden = false;
  $('game').classList.add('cine-on');
  $('cineSkip').hidden = true;
  nextCine();
}
