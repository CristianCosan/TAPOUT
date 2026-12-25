import { startCine } from './cine.ts';
import { btn, cardEl, closeModal, openModal } from './dom.ts';
import { forgetFalls } from './fall.ts';
import { flyover } from './fly.ts';
import { refresh } from './hud.ts';
import { KIT_UNLOCK, PICK, kitDo, kitIcon, kitName } from './kit.ts';
import { levelName, levelOf, levelPick, levelRows } from './levels.ts';
import { ensureScene, prefetch } from './map.ts';
import { WINTERS } from './numbers.ts';
import { SES, T, blankS, loadX, saveX, syncS, owDeck } from './run.ts';
import { startSound } from './sound.ts';
import { G, R } from './state.ts';
import { onView } from './view.ts';
import { LEFT, WXL, hhmm } from './words.ts';


export function newRun() {
  const L = levelPick();
  G.OWX = { mapSeed: 1 + ((R() * 999983) | 0), felled: [], flags: {}, season: L.season, winter: L.winter, deck: owDeck(), used: [], events: [] };
  G.S = blankS();
  G.V = null;
  G.VW = null;
  G.ENDSHOWN = false;
}
const SKIP = { saved: false };
export function intro() {
  G.current = ensureScene('camp');
  refresh();
  if (!G.META.kit) G.META.kit = { runs: 0, open: [] };
  if (SES.hasSave() && !SKIP.saved) {
    let day = '';
    try {
      const s = JSON.parse(localStorage.getItem('oneWinter.x') || 'null');
      if (s && s.day) day = ' ' + s.day;
    } catch {
    // Private window or a full disk: play on without it.
  }
    cardEl.innerHTML = `<p class="k">HOLDOUT</p><h2>Your run is waiting</h2><p>Pick up where you left it.</p>`;
    cardEl.appendChild(
      btn(
        `Continue day${day}`,
        () => {
          startSound();
          resume();
        },
        'go',
      ),
    );
    cardEl.appendChild(
      btn(
        'Start a new run',
        () => {
          SKIP.saved = true;
          SES.abandonRun();
          newRun();
          intro();
          prefetch();
        },
        'choice',
      ),
    );
    openModal();
    return;
  }
  const K = G.META.kit,
    std = T.KIT_POOL.filter((k) => k.std),
    opt = T.KIT_POOL.filter((k) => !k.std),
    open = opt.filter((k) => K.open.includes(k.id)),
    locked = opt.filter((k) => !K.open.includes(k.id));
  const choose = open.length > 0,
    pick = new Set(std.map((k) => k.id)),
    best = G.META.best;
  cardEl.innerHTML = `<p class="k">HOLDOUT · Day 1${best ? ` · your best: day ${best.day}` : ''}</p><h2>The boat leaves at dawn</h2><p>Ten people on ten stretches of shore, nobody in sight of anyone. Last one in wins $400,000.</p><p><b>${choose ? `Pick ${PICK} for your pack.` : 'Your pack: the standard ten.'}</b></p>`;
  cardEl.classList.add('wide');
  const grid = document.createElement('div');
  grid.className = 'kit';
  cardEl.appendChild(grid);
  const go = btn(
    'Start the run',
    () => {
      startRun([...pick]);
    },
    'go',
  );
  const upd = () => {
    go.disabled = pick.size !== PICK;
    go.textContent = pick.size === PICK ? 'Start the run' : pick.size < PICK ? `Pick ${PICK - pick.size} more` : `Take ${pick.size - PICK} out`;
  };
  [...std, ...open].forEach((k) => {
    const b = btn(
      `${kitIcon(k.id)}<b>${kitName(k)}</b><small>${kitDo(k)}</small>`,
      () => {
        if (!choose) return;
        if (pick.has(k.id)) pick.delete(k.id);
        else pick.add(k.id);
        b.classList.toggle('on', pick.has(k.id));
        upd();
      },
      'choice' + (pick.has(k.id) ? ' on' : ''),
    );
    if (!choose) b.disabled = false;
    grid.appendChild(b);
  });
  upd();
  const lr = levelRows();
  if (lr) cardEl.appendChild(lr);
  cardEl.appendChild(go);
  if (locked.length) {
    const d = document.createElement('details');
    d.className = 'past';
    d.open = K.runs === 0;
    d.innerHTML = `<summary>More kit to earn (${locked.length})</summary><ol>${locked.map((k) => `<li><b>${kitName(k)}</b>: ${KIT_UNLOCK[k.id] ? KIT_UNLOCK[k.id].how : 'Keep playing.'} <span class="muted">${kitDo(k)}</span></li>`).join('')}</ol>`;
    cardEl.appendChild(d);
  }
  const H = G.META.kit.history || [];
  if (H.length) {
    const d = document.createElement('details');
    d.className = 'past';
    d.innerHTML = `<summary>Your past runs (${H.length})</summary><ol>${H.map((h) => `<li><b>Day ${h.day}</b> · ${h.title}</li>`).join('')}</ol>`;
    cardEl.appendChild(d);
  }
  openModal();
}
export function startRun(kit) {
  startSound();
  closeModal();
  const L = levelPick();
  G.OWX.season = L.season;
  G.OWX.winter = L.winter;
  SES.newRun(kit, String(G.OWX.mapSeed));
  const lv = levelOf(L.season, L.winter);
  if (lv) {
    SES.getView().state.level = lv;
    SES.click('hideModal()');
  }
  syncS();
  forgetFalls();
  saveX();
  refresh();
  const first = [[`Day 1`, `${hhmm(G.V.hour)} · ${WXL()} · ${LEFT()}`]];
  if (lv) first.push([levelName(), '']);
  startCine(() => flyover(first, () => refresh()));
}
export function resume() {
  if (!SES.continueRun()) {
    SKIP.saved = true;
    newRun();
    intro();
    return;
  }
  G.OWX = loadX() || { mapSeed: 1 + ((R() * 999983) | 0), felled: [], flags: {}, season: 1, winter: WINTERS[0].id };
  delete G.OWX.flags.introStage;
  G.S = blankS();
  syncS();
  forgetFalls();
  closeModal();
  // What was open when he left is drawn again from the start, even when it is the very same card.
  cardEl.dataset.v = '';
  G.V12M = false;
  refresh();
  onView();
  if (!G.VW.modal && !G.VW.endScreen) flyover([[`Day ${G.V.day}`, `${hhmm(G.V.hour)} · ${WXL()} · ${LEFT()}`]], () => refresh());
}
