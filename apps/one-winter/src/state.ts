import type { Loose } from './loose.ts';
// What the page is showing right now. One object, so every module sees the same thing.
import { loadMeta, loadPrefs, type Prefs } from './prefs.ts';

export const R = Math.random;
export function shuffle<T>(a: T[]): T[] {
  for (let i = a.length - 1; i > 0; i--) {
    const j = (R() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

export type { Loose } from './loose.ts';
interface Shown {
  SEED: number;
  META: Loose;
  /** The run as the picture needs it, taken from V after every change. */
  S: Loose;
  /** The run itself, as the rules hold it. Read only. */
  V: Loose;
  /** What the session shows: panel, bars, the card on top. */
  VW: Loose;
  /** Things that belong to the picture of this run and not to its rules: the map, the felled trees. */
  OWX: Loose;
  PREFS: Prefs;
  current: Loose;
  hover: string | null;
  hoverTree: number | null;
  hintKey: string | null;
  FLY: Loose;
  CINE: Loose;
  /** He has gone through the ice, or off a rock. */
  FALL: Loose;
  SCN: Loose;
  /** The sound engine, once a click has allowed it. */
  A: Loose;
  lastPuff: number;
  PENDFLY: boolean;
  V12M: boolean;
  LASTRES: number;
  ENDSHOWN: boolean;
  OWCARD: boolean;
  NIGHTCH: number;
}

export const G: Shown = {
  SEED: 20261029,
  META: loadMeta(),
  S: null,
  V: null,
  VW: null,
  OWX: null,
  PREFS: loadPrefs(),
  current: null,
  hover: null,
  hoverTree: null,
  hintKey: null,
  FLY: null,
  CINE: null,
  FALL: null,
  SCN: null,
  A: null,
  lastPuff: 0,
  PENDFLY: false,
  V12M: false,
  LASTRES: 0,
  ENDSHOWN: false,
  OWCARD: false,
  NIGHTCH: 0,
};
