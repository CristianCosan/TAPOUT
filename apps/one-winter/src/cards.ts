import { CARD_TEXT } from '@tapout/content';
import { clipUrl } from './voice.ts';
import { btn, cardEl, modalEl, openModal } from './dom.ts';
import { KIT_UNLOCK, kitDo, kitName } from './kit.ts';
import { LV_SEASONS } from './levels.ts';
import { prefetch } from './map.ts';
import { saveMeta } from './prefs.ts';
import { SES, T, vDusk } from './run.ts';
import { pictureFor } from './scene.ts';
import { duck, music, sfx } from './sound.ts';
import { drawBow } from './bow.ts';
import { intro, newRun } from './start.ts';
import { icon } from './icons.ts';
import { G } from './state.ts';
import { inert, noEmo, plain } from './words.ts';

export const VOX = new Audio();
VOX.onplay = () => duck(true);
VOX.onpause = () => duck(false);
export function stopScene() {
  if (G.SCN) {
    clearTimeout(G.SCN.t);
    G.SCN = null;
  }
  VOX.pause();
  modalEl.classList.remove('ending');
}
/** Will is never a number: the page only says which way it went. */
const change = (c: { what: string; n: number }): string => (c.what === 'will' ? CARD_TEXT.will[c.n > 0 ? 0 : 1]! : `${c.n > 0 ? '+' : '−'}${Math.abs(c.n)} ${c.what}`);
/** A morning's gains and losses are pictures, not sentences: what, and how much. What broke stands behind them in two or three words. */
const CHIP: Record<string, string> = { meat: 'meat', berries: 'berries', firewood: 'sticks', health: 'health', morale: 'morale' };
const chips = (s): string => {
  const c = [...(s.changes ?? []).map((x) => `<span class="${x.n > 0 ? 'up' : 'dn'}" title="${x.what}">${icon(CHIP[x.what] ?? 'eye')}${x.n > 0 ? '+' : '−'}${Math.abs(x.n)}<i>${x.what}</i></span>`), ...(s.marks ?? []).map((m) => `<span class="dn">${noEmo(m)}</span>`)];
  return c.length ? `<div class="chg small">${c.join('')}</div>` : '';
};
export function showScene2(s) {
  if (cardEl.dataset.v === G.VW.modal) return;
  stopScene();
  cardEl.dataset.v = G.VW.modal;
  cardEl.classList.remove('wide');
  G.V12M = true;
  modalEl.classList.toggle('ending', !!G.V.over);
  cardEl.innerHTML = `<div class="scene">${s.title ? `<h2>${s.title}</h2>` : ''}${s.lines.map((l) => `<p class="wait">${l.who && l.who !== 'You' ? `<b>${l.who}</b>` : ''}${noEmo(l.text)}</p>`).join('')}${s.kind === 'morning' ? chips(s) : s.changes && s.changes.length ? `<div class="chg">${s.changes.map((c) => `<span class="${(c.what === 'stress' ? -c.n : c.n) > 0 ? 'up' : 'dn'}">${change(c)}</span>`).join('')}</div>` : ''}</div>`;
  const ps = [...cardEl.querySelectorAll('.scene p')],
    me: { t: ReturnType<typeof setTimeout> | number; i: number; end?: boolean } = (G.SCN = { t: 0, i: 0 });
  const done = () => {
    if (G.SCN !== me) return;
    clearTimeout(me.t);
    me.end = true;
    ps.forEach((p) => p.classList.remove('wait'));
    if (cardEl.querySelector('.choice')) return;
    s.choices.forEach((c) => {
      const b = btn(
        `<b>${plain(c.label)}</b>`,
        () => {
          if (G.SCN === me) stopScene();
          cardEl.dataset.v = '';
          SES.click(c.onclick);
        },
        'choice',
      );
      cardEl.appendChild(b);
    });
    const f = cardEl.querySelector<HTMLElement>('.choice');
    if (f) f.focus();
  };
  const step = () => {
    if (G.SCN !== me || me.end) return;
    const l = s.lines[me.i],
      p = ps[me.i];
    if (!l) {
      done();
      return;
    }
    me.i++;
    const say = () => {
      if (G.SCN !== me) return;
      p.classList.remove('wait');
      const read = 900 + l.text.length * 32;
      if (l.clip && G.PREFS.sound) {
        VOX.src = clipUrl(l.clip);
        VOX.volume = G.PREFS.voice / 100;
        VOX.onended = () => {
          if (G.SCN === me && !me.end) {
            clearTimeout(me.t);
            me.t = setTimeout(step, 500);
          }
        };
        VOX.play().catch(() => {});
        me.t = setTimeout(step, Math.max(read, 14000));
      } else me.t = setTimeout(step, G.V.over ? read : 0);
    };
    me.t = setTimeout(say, (l.hold || 0) * 1000);
  };
  pictureFor(cardEl);
  cardEl.onclick = (e) => {
    if (!me.end && G.SCN === me && !(e.target as HTMLElement).closest('button')) done();
  };
  openModal();
  if (G.V.over || s.lines.some((l) => l.clip)) step();
  else done();
}
export function showV12() {
  if (G.VW.scene) {
    showScene2(G.VW.scene);
    return;
  }
  stopScene();
  G.V12M = true;
  const html = inert(G.VW.modal);
  if (cardEl.dataset.v !== html) {
    cardEl.classList.remove('wide');
    cardEl.innerHTML = `<div class="v12">${html}</div>`;
    cardEl.dataset.v = html;
    pictureFor(cardEl);
  }
  for (const [id, el] of G.VW.elements) {
    if (id.startsWith('end')) continue;
    const n = cardEl.querySelector('#' + CSS.escape(id));
    if (!n) continue;
    if (el.innerHTML) n.innerHTML = inert(el.innerHTML);
    else if (el.textContent) n.textContent = plain(el.textContent);
  }
  cardEl.querySelectorAll('.mbtn').forEach((b) => b.classList.add('choice'));
  music.mood(G.V.hour >= vDusk() || G.V.hour < T.dawnHour() ? 'night' : 'day');
  openModal();
}
cardEl.addEventListener('click', (e) => {
  const t = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-handler]');
  if (!t || t.disabled) return;
  e.preventDefault();
  sfx('step');
  cardEl.dataset.v = '';
  const what = t.getAttribute('data-handler') ?? '';
  // The shot itself is his: the card goes, the bow comes up, and the rest follows the arrow.
  if (/^hideModal\(\); ?fireShot\(\)$/.test(what)) {
    SES.click('hideModal()');
    drawBow(() => SES.click('fireShot()'));
  } else SES.click(what);
});
export function showEnd() {
  stopScene();
  G.ENDSHOWN = true;
  const el = (id) => G.VW.elements.get(id) || {},
    tx = (id) => noEmo(el(id).textContent || ''),
    hx = (id) => inert(el(id).innerHTML || '');
  const K = G.META.kit || (G.META.kit = { runs: 0, open: [] });
  K.runs++;
  const fresh = T.KIT_POOL.filter((k) => !k.std && !K.open.includes(k.id) && KIT_UNLOCK[k.id] && KIT_UNLOCK[k.id].test(G.V));
  fresh.forEach((k) => K.open.push(k.id));
  const best = G.META.best,
    isBest = !best || G.V.day > best.day;
  if (isBest) G.META.best = { day: G.V.day, place: best ? best.place : 10 };
  K.history = [{ day: G.V.day, title: tx('endTitle') || 'Run over' }, ...(K.history || [])].slice(0, 10);
  saveMeta(G.META);
  try {
    localStorage.removeItem('oneWinter.x');
  } catch {
    // Private window or a full disk: play on without it.
  }
  let lvUp = '';
  if (G.V.cause === 'win') {
    const mx = Math.max(1, G.META.maxSeason | 0 || 1);
    if (mx < 6) {
      G.META.maxSeason = mx + 1;
      saveMeta(G.META);
      const nx = LV_SEASONS[mx];
      lvUp = `<p style="color:var(--fire)">A harder level is open: <b>${nx.t}</b>. ${nx.d} Pick it, and a kind of winter, before your next run.</p>`;
    }
  }
  const unl = lvUp + fresh.map((k) => `<p style="color:var(--fire)">New kit unlocked: <b>${kitName(k)}</b>. ${kitDo(k)}</p>`).join('');
  cardEl.classList.remove('wide');
  cardEl.dataset.v = '';
  cardEl.innerHTML = `<p class="k">HOLDOUT · Day ${G.V.day}${isBest ? ' · your best yet' : ''}</p><h2>${tx('endTitle')}</h2><p>${tx('endCause')}</p>${unl}<div class="v12 end">${hx('endEpilogue')}${hx('endStats')}</div>`;
  const b = btn(
    'Play again',
    () => {
      SES.leaveRun();
      newRun();
      intro();
      prefetch();
    },
    'go',
  );
  cardEl.appendChild(b);
  openModal();
  b.focus();
}
