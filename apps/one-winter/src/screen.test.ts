import { describe, expect, it } from 'vitest';
import { costLine, costOf } from './cost.ts';
import { screenOf } from './shape.ts';

describe('one screen in three shapes', () => {
  it.each([[1600, 900, 'wide'], [1366, 768, 'wide'], [1080, 1920, 'tall'], [820, 1180, 'tall'], [390, 844, 'phone'], [844, 390, 'wide']] as const)('%i x %i is %s', (w, h, shape) => expect(screenOf(w, h).shape).toBe(shape));
  it('knows a phone held sideways is low, and grows with a big window', () => {
    expect(screenOf(844, 390).low).toBe(true);
    expect(screenOf(1600, 900)).toMatchObject({ low: false, u: 1 });
    expect(screenOf(2560, 1440).u).toBeCloseTo(1.6);
  });
});

describe('what an action costs', () => {
  it('is taken out of the words of the rules, in one order', () => {
    expect(costOf('\u22125⚡ · 30min · 3-5 firewood')).toEqual({ energy: 5, time: '30 min', rest: '3-5 firewood', why: [] });
    expect(costLine(costOf('−4 energy · 2h30m · 2 logs'))).toBe('2 h 30 min · 4 energy · 2 logs');
  });
  it('keeps why it is dearer apart, to be said once', () => {
    expect(costOf('−9 energy · 1h · night +30% · Shivering').why).toEqual(['night', 'shiver']);
  });
});
