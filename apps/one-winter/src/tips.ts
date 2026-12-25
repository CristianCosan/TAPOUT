import { $, modalEl, onOpen } from './dom.ts';
import { saveMeta } from './prefs.ts';
import { G } from './state.ts';

export const TIPS = {
  start: 'Outlast the other nine. Every hour costs food and warmth; sitting at camp by a lit fire, warmth goes up instead.',
  dusk: 'After dark you can only work at camp. You fall asleep at 22:00. A fire still burning when you sleep makes the night much warmer.',
  shore: 'Fish bite less as the water gets colder. A night line fishes while you sleep.',
  woods: 'Snares catch hares overnight. Foxes find a catch that sits too long. Click any tree to fell it.',
  night: 'Every night is colder than the one before. Shelter, a blanket and a lit fire each take some of the cold off.',
  low: 'When any bar reaches zero, the run ends. Body drops while Food is empty or Warmth is under 20.',
  build: 'You have enough wood to improve your shelter. Click the tarp. A better shelter makes every night warmer.',
  glow: 'Anything you can do right now glows softly on the map. Click it, or use the list on the right.',
};
export const hintEl = $('hint');
export function showHint() {
  if (G.hintKey || !modalEl.hidden) return;
  const k = hintFor();
  if (!k) return;
  G.hintKey = k;
  G.META.tipsSeen = [...(G.META.tipsSeen || []), k];
  saveMeta(G.META);
  $('hintT').textContent = TIPS[k];
  hintEl.hidden = false;
}
export function hideHint() {
  G.hintKey = null;
  hintEl.hidden = true;
}
$('hintOk').onclick = () => {
  hideHint();
  showHint();
};
$('hintOff').onclick = () => {
  G.META.tipsOff = true;
  saveMeta(G.META);
  hideHint();
};
// First-run tips (Playtest 2: fading tips for discoverability). Each shows once, says how the screen works and
// never what to do next; Settings or "No more tips" turns them off.
Object.assign(TIPS, {
  start:
    'Last one in wins. Your actions are in the list on the right: click a group to open it, or click things in the picture. Every action takes time and energy.',
  places: 'Camp, Shore and Woods are along the top (or press C, S, W). Walking there takes time.',
  bars: 'Food, water and warmth fall by the hour. If health runs out, the run ends.',
  pack: 'Your pack at camp holds your food, water and clothes. Click it to look inside.',
});
export function hintFor() {
  if (!G.V || G.V.over || G.META.tipsOff || G.FLY || G.CINE || G.VW.modal || G.OWCARD) return null;
  const no = (k) => !(G.META.tipsSeen || []).includes(k);
  if (no('start')) return 'start';
  if (no('places') && (G.V.day > 1 || G.V.hour >= 7)) return 'places';
  if (no('bars') && (G.V.hunger < 50 || G.V.thirst < 50 || G.V.warmth < 50)) return 'bars';
  if (no('pack') && G.V.loc === 'camp' && (G.V.day > 1 || G.V.hour >= 9)) return 'pack';
  return null;
}
setInterval(() => {
  if (modalEl.hidden) showHint();
}, 1500);
onOpen.push(() => {
  if (G.hintKey) hideHint();
});
