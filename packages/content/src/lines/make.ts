import type { Line, When } from '@tapout/core';

/** A pool, written as short as it can be: the words, and when they are true. */
export type Row = string | readonly [string, When];
export const lines = (id: string, rows: readonly Row[]): Line[] =>
  rows.map((r, i) => (typeof r === 'string' ? { id: `${id}.${i + 1}`, text: r } : { id: `${id}.${i + 1}`, text: r[0], when: r[1] }));
