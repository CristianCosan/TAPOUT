import type { Loose } from './loose.ts';
import { clamp } from './art.ts';
import { $ } from './dom.ts';
import { iced, wxNow } from './run.ts';
import { G, R } from './state.ts';

export const vm = $('vm');
export const va = $('va');
export const sndBtn = $('snd');
export const music = {
  mood(m) {
    if (!G.A || !G.A.wind) return;
    const t = G.A.ac.currentTime,
      w = G.S ? wxNow() : 'clear';
    G.A.wind.gn.gain.setTargetAtTime(m === 'night' ? 0.03 : { clear: 0.035, over: 0.05, wind: 0.08, snow: 0.05, storm: 0.11 }[w], t, 1.5);
  },
};
export function startSound() {
  if (G.A || !G.soundOn) return;
  try {
    G.A = build();
    G.A.running = true;
    drone();
    chordLoop();
    setTimeout(melodyLoop, 2500);
    ambience();
    music.mood('day');
  } catch {
    G.A = null;
  }
}
sndBtn.onclick = () => {
  G.soundOn = !G.soundOn;
  sndBtn.textContent = G.soundOn ? 'Sound off' : 'Sound on';
  if (!G.A) {
    if (G.soundOn) startSound();
    return;
  }
  if (G.soundOn) {
    G.A.ac.resume();
    G.A.running = true;
    chordLoop();
    melodyLoop();
    ambTimers();
  } else {
    G.A.running = false;
    G.A.ac.suspend();
  }
};
export const muteBtn = $('mute');
export const _snd = sndBtn.onclick;
sndBtn.onclick = () => {
  _snd();
  muteBtn.textContent = G.soundOn ? 'Sound off' : 'Sound on';
};
muteBtn.onclick = () => sndBtn.onclick();
export function build() {
  const ac = new (window.AudioContext || (window as Loose).webkitAudioContext)();
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -20;
  comp.ratio.value = 3;
  comp.connect(ac.destination);
  const master = ac.createGain();
  master.gain.value = 0.9;
  master.connect(comp);
  const music = ac.createGain();
  music.gain.value = vm.value / 100;
  music.connect(master);
  const amb = ac.createGain();
  amb.gain.value = va.value / 100;
  amb.connect(master);
  const rev = ac.createConvolver();
  const len = (ac.sampleRate * 4.8) | 0,
    b = ac.createBuffer(2, len, ac.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (R() * 2 - 1) * Math.pow(1 - i / len, 2.8);
  }
  rev.buffer = b;
  const revOut = ac.createGain();
  revOut.gain.value = 0.55;
  rev.connect(revOut);
  revOut.connect(music);
  const noise = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate);
  const nd = noise.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = R() * 2 - 1;
  return { ac, music, amb, rev, noise };
}
export const NOTES = [146.83, 174.61, 196, 220, 261.63, 293.66, 349.23, 392, 440, 523.25, 587.33];
export const bufs = {};
export function pluckBuf(ac, f) {
  if (bufs[f]) return bufs[f];
  const sr = ac.sampleRate,
    len = Math.floor(sr * 4.5),
    P = Math.round(sr / f),
    b = ac.createBuffer(1, len, sr),
    d = b.getChannelData(0);
  for (let i = 0; i <= P; i++) d[i] = R() * 2 - 1;
  for (let k = 0; k < 3; k++) for (let i = 1; i <= P; i++) d[i] = (d[i] + d[i - 1]) * 0.5;
  for (let i = P + 1; i < len; i++) d[i] = 0.4983 * (d[i - P] + d[i - P - 1]);
  let m = 0;
  for (let i = 0; i < len; i++) m = Math.max(m, Math.abs(d[i]));
  for (let i = 0; i < len; i++) d[i] /= m || 1;
  return (bufs[f] = b);
}
export function pluck(f, when, vel) {
  const { ac, music, rev } = G.A,
    s = ac.createBufferSource();
  s.buffer = pluckBuf(ac, f);
  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1700;
  const gn = ac.createGain();
  gn.gain.setValueAtTime(0, when);
  gn.gain.linearRampToValueAtTime(vel, when + 0.006);
  gn.gain.setTargetAtTime(0, when + 2.6, 0.9);
  s.connect(lp);
  lp.connect(gn);
  const dry = ac.createGain();
  dry.gain.value = 0.5;
  gn.connect(dry);
  dry.connect(music);
  gn.connect(rev);
  s.start(when);
  s.stop(when + 4.6);
}
export function padVoice(f, when, dur) {
  const { ac, music, rev } = G.A,
    lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 620;
  lp.Q.value = 0.4;
  const gn = ac.createGain();
  gn.gain.setValueAtTime(0, when);
  gn.gain.linearRampToValueAtTime(0.016, when + 3.5);
  gn.gain.setValueAtTime(0.016, when + dur - 4.5);
  gn.gain.linearRampToValueAtTime(0, when + dur);
  [-7, 7].forEach((c) => {
    const o = ac.createOscillator();
    o.type = 'sawtooth';
    o.frequency.value = f;
    o.detune.value = c;
    o.connect(lp);
    o.start(when);
    o.stop(when + dur + 0.1);
  });
  lp.connect(gn);
  const dry = ac.createGain();
  dry.gain.value = 0.35;
  gn.connect(dry);
  dry.connect(music);
  gn.connect(rev);
}
export const CHORDS = [
  [146.83, 220, 349.23],
  [116.54, 174.61, 220, 293.66],
  [87.31, 130.81, 220, 261.63],
  [110, 164.81, 261.63],
];
export let ci = 0;
export let mi = 5;
export const CHORDS_LATE = [
  [146.83, 220, 293.66, 329.63],
  [98, 146.83, 233.08],
  [116.54, 174.61, 293.66],
  [110, 164.81, 220, 329.63],
];
export function chordLoop() {
  if (!G.A.running) return;
  const t = G.A.ac.currentTime + 0.1;
  (G.S && G.S.day >= 12 ? CHORDS_LATE : CHORDS)[ci % 4].forEach((f) => padVoice(f, t, 14));
  ci++;
  setTimeout(chordLoop, 11000);
}
export function melodyLoop() {
  if (!G.A.running) return;
  const t = G.A.ac.currentTime + 0.05,
    st = [-2, -1, -1, 0, 1, 1, 2];
  mi = clamp(mi + st[(R() * st.length) | 0], 1, 10);
  pluck(NOTES[mi], t, 0.2 + R() * 0.16);
  const sparse = G.S ? Math.min(1, G.S.day / 16) : 0;
  if (R() < 0.3 - sparse * 0.15) pluck(NOTES[clamp(mi + [1, 2, -1][(R() * 3) | 0], 0, 10)], t + 0.42 + R() * 0.3, 0.13);
  if (R() < 0.18) pluck(NOTES[0], t + 0.02, 0.12);
  setTimeout(melodyLoop, (R() < 0.12 ? 7500 + R() * 3000 : 2300 + R() * 4300) * (1 + sparse * 0.6));
}
export function drone() {
  const { ac, music } = G.A,
    lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 260;
  const gn = ac.createGain();
  gn.gain.value = 0;
  gn.gain.linearRampToValueAtTime(0.06, ac.currentTime + 6);
  [
    [73.42, 1],
    [110, 0.5],
    [73.6, 0.7],
  ].forEach(([f, a]) => {
    const o = ac.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    const og = ac.createGain();
    og.gain.value = a;
    o.connect(og);
    og.connect(lp);
    o.start();
  });
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.05;
  const lg = ac.createGain();
  lg.gain.value = 0.02;
  lfo.connect(lg);
  lg.connect(gn.gain);
  lfo.start();
  lp.connect(gn);
  gn.connect(music);
}
export function loopNoise(type, freq, q, gain) {
  const { ac, amb, noise } = G.A,
    s = ac.createBufferSource();
  s.buffer = noise;
  s.loop = true;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const gn = ac.createGain();
  gn.gain.value = gain;
  s.connect(f);
  f.connect(gn);
  gn.connect(amb);
  s.start(0, R() * 2.5);
  return { f, gn };
}
export function ambience() {
  const { ac } = G.A;
  G.A.wind = loopNoise('bandpass', 480, 0.55, 0.05);
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.06;
  const lg = ac.createGain();
  lg.gain.value = 220;
  lfo.connect(lg);
  lg.connect(G.A.wind.f.frequency);
  lfo.start();
  G.A.roar = loopNoise('lowpass', 200, 0.3, 0.05);
  G.A.water = loopNoise('lowpass', 520, 0.6, 0);
  ambTimers();
}
export function ambTimers() {
  const { ac } = G.A;
  (function lap() {
    if (!G.A.running) return;
    const t = ac.currentTime,
      g = G.A.water.gn.gain,
      pk = !G.S || iced() || G.S.site === 'woods' ? 0.01 : G.S.site === 'shore' ? 0.11 : 0.045;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(pk + R() * 0.02, t + 1.1);
    g.setTargetAtTime(0.003, t + 1.3, 0.7);
    setTimeout(lap, 3000 + R() * 3500);
  })();
  (function crackle() {
    if (!G.A.running) return;
    const lit = G.S && G.S.site === 'camp' && G.S.fire > 0;
    if (lit) {
      const t = ac.currentTime + 0.01,
        s = ac.createBufferSource();
      s.buffer = G.A.noise;
      const hp = ac.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1500 + R() * 2000;
      const gn = ac.createGain(),
        pk = R() < 0.08 ? 0.16 : 0.03 + R() * 0.06,
        d = 0.006 + R() * 0.025;
      gn.gain.setValueAtTime(pk, t);
      gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(hp);
      hp.connect(gn);
      gn.connect(G.A.amb);
      s.start(t, R() * 2.5, d + 0.02);
    }
    G.A.roar.gn.gain.setTargetAtTime(lit ? 0.05 : 0, ac.currentTime, 0.8);
    setTimeout(crackle, 60 + R() * 480);
  })();
  (function loon() {
    if (!G.A.running) return;
    setTimeout(
      () => {
        if (!G.A.running) return;
        if (G.S && iced()) {
          loon();
          return;
        }
        const t = ac.currentTime + 0.1,
          o = ac.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(560, t);
        o.frequency.linearRampToValueAtTime(820, t + 0.9);
        o.frequency.linearRampToValueAtTime(790, t + 1.9);
        o.frequency.linearRampToValueAtTime(600, t + 2.6);
        const vib = ac.createOscillator();
        vib.frequency.value = 5.5;
        const vg = ac.createGain();
        vg.gain.value = 6;
        vib.connect(vg);
        vg.connect(o.frequency);
        const gn = ac.createGain();
        gn.gain.setValueAtTime(0, t);
        gn.gain.linearRampToValueAtTime(0.018, t + 0.5);
        gn.gain.setValueAtTime(0.018, t + 2);
        gn.gain.linearRampToValueAtTime(0, t + 2.7);
        o.connect(gn);
        gn.connect(G.A.amb);
        gn.connect(G.A.rev);
        o.start(t);
        vib.start(t);
        o.stop(t + 2.8);
        vib.stop(t + 2.8);
        loon();
      },
      18000 + R() * 40000,
    );
  })();
}
export function burst(t, dur, type, freq, peak) {
  const { ac } = G.A,
    s = ac.createBufferSource();
  s.buffer = G.A.noise;
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = ac.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f);
  f.connect(g);
  g.connect(G.A.amb);
  s.start(t, R() * 2, dur + 0.05);
}
export function sfx(kind) {
  if (!G.A || !G.A.running) return;
  const t = G.A.ac.currentTime + 0.02;
  if (kind === 'chop') [0, 0.42, 0.86].forEach((d) => burst(t + d, 0.12, 'lowpass', 900, 0.35));
  if (kind === 'splash') {
    burst(t, 0.7, 'bandpass', 1100, 0.22);
    burst(t + 0.05, 0.3, 'lowpass', 400, 0.2);
  }
  if (kind === 'fire') burst(t, 1.1, 'lowpass', 500, 0.25);
  if (kind === 'step') for (let i = 0; i < 4; i++) burst(t + i * 0.32, 0.09, 'lowpass', 700, 0.12);
}
