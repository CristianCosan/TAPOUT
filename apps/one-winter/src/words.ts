import { T } from './engine.ts';
import { noEmo, plain } from './plain.ts';
import { G } from './state.ts';

export { noEmo, plain };

export const deg = (v) => (v < 0 ? '−' + -v : v) + ' °C';
export const dusk = () => (G.VW ? T.duskHour() : 19);
export const dark = () => G.S.hour >= dusk();
export const partOfDay = () =>
  dark() ? 'Evening' : G.S.hour < 11 ? 'Morning' : G.S.hour < 14 ? 'Midday' : G.S.hour < dusk() - 1.5 ? 'Afternoon' : 'Dusk';
export const hhmm = (h) => {
  const m = Math.round(h * 60) % 1440;
  return `${(m / 60) | 0}:${String(m % 60).padStart(2, '0')}`;
};
export const clockStr = () => `${hhmm(G.S.hour)} · ${partOfDay()}`;
export const durStr = (h) => (h < 1 ? `${Math.round(h * 60)} min` : `${h % 1 ? (h | 0) + '½' : h} h`);
/** A window of v12's, made safe to draw: its clicks are kept as data, and the words between the tags are made plain. */
export const inert = (h) => noEmo(h).replace(/\sonclick="/g, ' data-handler="').replace(/(^|>)([^<>]+)(?=<|$)/g, (_, a, t) => a + plain(t));
export const WXL = () => {
  if (!G.V) return '';
  const t = Math.round(T.ambientTempC()),
    W = T.WEATHER_TEXT;
  let l = noEmo(T.WEATHER[G.V.weather].label);
  if (W && t > W.coldSnapAtOrBelow) l = l.replace(W.coldSnap, W.rawChill);
  return l + ' · ' + deg(t);
};
export const LEFT = (n?: number) => `${n === undefined ? T.rivalsShown() : n} remaining`;
export const CARRYW = { '\u{1FAB5}': 'logs', '\u{1FAA8}': 'rocks', '\u{1F33F}': 'moss', '\u{1F9F1}': 'clay' };
export const carryWords = (t) =>
  t
    .replace(/(\u{1FAB5}|\u{1FAA8}|\u{1F33F}|\u{1F9F1})\s*(\d+\/\d+)/gu, (m, e, n) => n + ' ' + CARRYW[e])
    .replace(/\u{1F33F}\u00D7(\d+)/gu, 'insulated ×$1');
