// A few words the first time you meet something. Each shows once and says how the screen works, never what to do next.
import { SCREEN_TEXT, TIP_TEXT } from '@tapout/content';
import { $, modalEl, onOpen } from './dom.ts';
import { saveMeta } from './prefs.ts';
import { G } from './state.ts';

type Tip = keyof typeof TIP_TEXT;
const box = $('hint') as HTMLElement;
$('hintK').textContent = SCREEN_TEXT.tip;
$('hintOk').textContent = SCREEN_TEXT.gotIt;
$('hintOff').textContent = SCREEN_TEXT.noTips;

const seen = (k: Tip): boolean => (G.META.tipsSeen || []).includes(k);
function due(): Tip | null {
  if (!G.V || G.V.over || G.META.tipsOff || G.FLY || G.CINE || G.VW.modal || G.OWCARD) return null;
  if (!seen('start')) return 'start';
  if (!seen('places') && (G.V.day > 1 || G.V.hour >= 7)) return 'places';
  if (!seen('bars') && (G.V.hour >= 10 || G.V.day > 1 || G.V.hunger < 50 || G.V.thirst < 50 || G.V.warmth < 50)) return 'bars';
  if (!seen('phone') && (G.V.day > 1 || G.V.hour >= 14)) return 'phone';
  if (!seen('pack') && G.V.loc === 'camp' && (G.V.day > 1 || G.V.hour >= 9)) return 'pack';
  return null;
}
export function showHint(): void {
  if (G.hintKey || !modalEl.hidden) return;
  const k = due();
  if (!k) return;
  G.hintKey = k;
  G.META.tipsSeen = [...(G.META.tipsSeen || []), k];
  saveMeta(G.META);
  $('hintT').textContent = TIP_TEXT[k];
  box.hidden = false;
  $('game').classList.add('hinted');
}
export function hideHint(): void {
  G.hintKey = null;
  box.hidden = true;
  $('game').classList.remove('hinted');
}
$('hintOk').onclick = hideHint;
$('hintOff').onclick = () => {
  G.META.tipsOff = true;
  saveMeta(G.META);
  hideHint();
};
setInterval(() => {
  if (modalEl.hidden) showHint();
}, 1500);
onOpen.push(() => {
  if (G.hintKey) hideHint();
});
