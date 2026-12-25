// Dan's recorded voice. One thing at a time, never over a story card, and everything else goes quieter while he speaks.
import { THOUGHT_TIMING } from '@tapout/content';
import { onOpen, teller } from './dom.ts';
import { duck } from './sound.ts';
import { G } from './state.ts';
import { clipUrl, plainWords } from './voice.ts';

let current: { key: string; el: HTMLAudioElement } | null = null;
let quietSince = -Infinity;
const heard: string[] = [];

export const talking = (): boolean => !!current;
/** Seconds since he last said something. */
export const silence = (): number => performance.now() / 1000 - quietSince;
export const voiceOn = (): boolean => G.PREFS.sound && G.PREFS.voice > 0;

/** Starts a thought. False when he is already speaking or his voice is off. */
export const speak = (id: string, say: string): boolean => play([id], plainWords(say), 0);
/** Several pieces in a row, as one sentence to the camera. It may cut off a thought. */
export function speakPieces(ids: readonly string[], words: string, gap: number = THOUGHT_TIMING.confessGap): boolean {
  stopTalk();
  return ids.length > 0 && play(ids, words, gap);
}
function play(ids: readonly string[], words: string, gap: number): boolean {
  if (current || !voiceOn()) return false;
  const queue = [...ids], el = new Audio(), me = { key: ids.join('+'), el };
  current = me;
  heard.push(me.key);
  const end = (): void => {
    if (current !== me) return;
    current = null;
    quietSince = performance.now() / 1000;
    duck(false);
  };
  const next = (): void => {
    if (current !== me) return;
    const id = queue.shift();
    if (!id) return end();
    el.src = clipUrl(id);
    el.volume = G.PREFS.voice / 100;
    // Not allowed yet: say nothing at all. A missing piece is skipped by the error below.
    el.play().then(() => current === me && duck(true), (e: { name?: string }) => e?.name === 'NotAllowedError' && end());
  };
  el.onended = () => (queue.length ? void setTimeout(next, gap * 1000) : end());
  el.onerror = next;
  if (G.PREFS.subs && words) el.onplaying = () => {
    el.onplaying = null;
    teller.say(`“${words}”`, Math.max(4, words.length * 0.075));
  };
  next();
  return true;
}
export function stopTalk(): void {
  if (!current) return;
  current.el.pause();
  current = null;
  quietSince = performance.now() / 1000;
  duck(false);
}
onOpen.push(stopTalk);
export const TALK = { heard };
