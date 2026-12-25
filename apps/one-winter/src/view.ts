import { showEnd, showV12, stopScene } from './cards.ts';
import { bedCine } from './cine.ts';
import { closeModal } from './dom.ts';
import { justFell } from './fall.ts';
import { flyover } from './fly.ts';
import { refresh } from './hud.ts';
import { popResult } from './floats.ts';
import { SES, T, save, syncS } from './run.ts';
import { music } from './sound.ts';
import { noticeThoughts } from './think.ts';
import { G } from './state.ts';
import { LEFT, WXL, hhmm } from './words.ts';

export function onView() {
  const before = G.S ? G.S.day : 0;
  syncS();
  if (!G.V) return;
  noticeThoughts();
  if (justFell(onView) || G.FALL) {
    refresh();
    save();
    return;
  }
  if (G.VW.modal && /forcedSleep\(\)/.test(G.VW.modal)) {
    refresh();
    if (!G.CINE) bedCine();
    return;
  }
  if (G.V.day > before && before > 0) {
    G.PENDFLY = true;
  }
  refresh();
  save();
  if (G.VW.modal) {
    const r = G.VW.result;
    if (r && r.id !== G.LASTRES && G.VW.scene?.kind === 'card' && !G.PENDFLY) {
      // What the job gave him goes up first; then whatever happened next.
      G.LASTRES = r.id;
      popResult(r);
      clearTimeout(G.SOON);
      G.SOON = window.setTimeout(() => {
        G.SOON = 0;
        if (G.VW?.modal) showV12();
      }, 1100);
    } else if (!G.SOON) showV12();
  } else if (G.V12M) {
    G.V12M = false;
    stopScene();
    closeModal();
  }
  if (G.VW.result && G.VW.result.id !== G.LASTRES && !G.VW.modal) {
    G.LASTRES = G.VW.result.id;
    popResult(G.VW.result);
  }
  if (G.VW.endScreen && !G.VW.modal) {
    if (!G.ENDSHOWN) showEnd();
    return;
  }
  if (G.PENDFLY && !G.VW.modal && !G.FLY && !G.CINE) {
    G.PENDFLY = false;
    dayFly();
  }
}
SES.subscribe(() => {
  if (G.OWX) onView();
});
// Sir's approved flyover (11-17): the count as it was, each rival who tapped out, then the new count.
// The last one leaving is never shown: Kerry tells it (brief A10).
export function dayFly() {
  const out = (G.V.rivalOrder || []).filter((r) => r.day === G.V.day);
  if (G.V.rivals <= 0) out.pop();
  const lines = [[`Day ${G.V.day}`, `${hhmm(G.V.hour)} · ${WXL()} · ${LEFT(T.rivalsShown() + out.length)}`]];
  if (out.length) {
    out.forEach((r) => lines.push([r.name, 'tapped out']));
    lines.push([LEFT(), '']);
  }
  if (T.iceCm() > 0) lines.push(['Ice on the lake', Math.round(T.iceCm()) + ' cm']);
  if (G.V.weather === 'storm') lines.push(['A storm today', '']);
  closeModal();
  music.mood('day');
  flyover(lines, () => refresh());
}
