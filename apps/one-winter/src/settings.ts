import type { Loose } from './loose.ts';
import { desktop } from './desktop.ts';
import { $, btn } from './dom.ts';
import { saveMeta } from './prefs.ts';
import { SES, T } from './run.ts';
import { muteBtn, sndBtn, va, vm } from './sound.ts';
import { G } from './state.ts';
import { hideHint } from './tips.ts';
import { onView } from './view.ts';

try {
  G.PREFS = JSON.parse(localStorage.getItem('oneWinter.prefs') || '{}') || {};
} catch {
    // Private window or a full disk: play on without it.
  }
export function savePrefs() {
  G.PREFS = { music: +vm.value, amb: +va.value, sound: G.soundOn, big: document.body.classList.contains('big') };
  try {
    localStorage.setItem('oneWinter.prefs', JSON.stringify(G.PREFS));
  } catch {
    // Private window or a full disk: play on without it.
  }
}
if (G.PREFS.music != null) vm.value = G.PREFS.music;
if (G.PREFS.amb != null) va.value = G.PREFS.amb;
if (G.PREFS.big) document.body.classList.add('big');
if (G.PREFS.sound === false) {
  G.soundOn = false;
  sndBtn.textContent = muteBtn.textContent = 'Sound on';
}
export const _tog = sndBtn.onclick;
sndBtn.onclick = () => {
  _tog();
  savePrefs();
  if (!optsM.hidden) openOpts();
};
vm.oninput = () => {
  if (G.A) G.A.music.gain.setTargetAtTime(vm.value / 100, G.A.ac.currentTime, 0.1);
  savePrefs();
};
va.oninput = () => {
  if (G.A) G.A.amb.gain.setTargetAtTime(va.value / 100, G.A.ac.currentTime, 0.1);
  savePrefs();
};
export const optsM = $('optsM');
export const optsC = $('optsC');
const SAID: { text: string | null } = { text: null };
export function openOpts() {
  const slider = (lab, src) => {
    const l = document.createElement('label');
    l.innerHTML = `<span>${lab}</span>`;
    const r: Loose = document.createElement('input');
    r.type = 'range';
    r.min = 0;
    r.max = 100;
    r.value = src.value;
    r.oninput = () => {
      src.value = r.value;
      src.oninput();
    };
    l.appendChild(r);
    return l;
  };
  optsC.innerHTML = '<p class="k">Settings</p><h2>Settings</h2>';
  optsC.append(slider('Music', vm), slider('Camp sounds', va));
  const row = document.createElement('div');
  row.className = 'kit';
  row.append(
    btn(
      `<b>Sound</b><small>${G.soundOn ? 'On. Click to turn it off.' : 'Off. Click to turn it on.'}</small>`,
      () => sndBtn.onclick(),
      'choice' + (G.soundOn ? ' on' : ''),
    ),
    btn(
      '<b>Bigger text</b><small>Larger words in the lists and cards.</small>',
      () => {
        document.body.classList.toggle('big');
        savePrefs();
        openOpts();
      },
      'choice' + (document.body.classList.contains('big') ? ' on' : ''),
    ),
    btn(
      `<b>Tips</b><small>${G.META.tipsOff ? 'Off. Click to show them again from the start.' : 'On. Click to turn them off.'}</small>`,
      () => {
        G.META.tipsOff = !G.META.tipsOff;
        if (!G.META.tipsOff) G.META.tipsSeen = [];
        else hideHint();
        saveMeta(G.META);
        openOpts();
      },
      'choice' + (G.META.tipsOff ? '' : ' on'),
    ),
  );
  if (desktop && desktop.store && desktop.store.openFolder)
    row.append(
      btn(
        '<b>Save folder</b><small>Opens the folder with your saves and crash.log.</small>',
        () => {
          try {
            desktop.store.openFolder();
          } catch {
    // Private window or a full disk: play on without it.
  }
        },
        'choice',
      ),
    );
  optsC.appendChild(row);
  const k = document.createElement('div');
  k.className = 'keys';
  k.innerHTML =
    '<b>1 to 9</b><span>do an action, or pick a choice on a card</span><b>↑ ↓</b><span>open the next or previous group of actions</span><b>C · S · W</b><span>walk to Camp, Shore or Woods</span><b>I</b><span>open your pack (at camp)</span><b>M</b><span>sound on or off</span>' +
    (desktop ? '<b>F or F11</b><span>full screen on or off</span>' : '') +
    '<b>O or Esc</b><span>open or close settings; Esc also closes a card with Back</span>' +
    (desktop ? '<b>F</b><span>full screen</span>' : '');
  optsC.appendChild(k);
  // Test mode (Sir's ask, D-086): shortcuts that change the run you are in. Each is a core function.
  const X = T.TEST_TEXT,
    run = SES.getView(),
    st = run && run.state;
  if (X) {
    const h = document.createElement('p');
    h.className = 'k';
    h.style.marginTop = '10px';
    h.textContent = X.section;
    optsC.appendChild(h);
    const note = document.createElement('p');
    note.className = 'muted';
    note.style.fontSize = '13px';
    note.textContent = st && !st.over ? SAID.text || X.hint : X.outside;
    optsC.appendChild(note);
    SAID.text = null;
    if (st && !st.over) {
      const press = (hd: string, after?: string) => {
        SES.click(hd);
        SAID.text = after || null;
        onView();
        openOpts();
      };
      const tr = document.createElement('div');
      tr.className = 'kit';
      tr.append(
        btn(
          `<b>${X.infinite.label}</b><small>${X.infinite.hint}</small>`,
          () => press(`testSetInfinite(${!st.testInfinite})`),
          'choice' + (st.testInfinite ? ' on' : ''),
        ),
        ...[
          ['testMaterials()', X.materials],
          ['testRestore()', X.restore],
          ['testTrapsReady()', X.traps],
          ['testWinNext()', X.win, X.winDone],
        ].map(([hd, t, after]: (string | undefined)[]) => {
          const x = btn(`<b>${t}</b>`, () => press(hd!, after), 'choice');
          x.style.display = 'block';
          x.style.textAlign = 'left';
          return x;
        }),
      );
      optsC.appendChild(tr);
    }
  }
  const cr = document.createElement('p');
  cr.className = 'muted';
  cr.style.fontSize = '13px';
  cr.textContent =
    'TAP / OUT · One Winter, build ' +
    T.GAME_VERSION +
    '. Fonts: Barlow Condensed and Atkinson Hyperlegible, SIL Open Font License. The pictures, music and sounds are all made in code.';
  optsC.appendChild(cr);
  const c = btn('Back to the game', closeOpts, 'go');
  optsC.appendChild(c);
  optsM.hidden = false;
  c.focus();
}
export function closeOpts() {
  optsM.hidden = true;
}
optsM.onclick = (e) => {
  if (e.target === optsM) closeOpts();
};
$('optBtn').onclick = openOpts;
