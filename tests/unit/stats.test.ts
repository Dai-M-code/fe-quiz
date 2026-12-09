import { describe, expect, it } from 'vitest';
import { computeStats } from '../../src/domain/stats.ts';
import { makeRecord } from './helpers.ts';

describe('科目別の集計', () => {
  it('記録がなければ解答数0・正答率 null', () => {
    const stats = computeStats([]);
    expect(stats.A).toEqual({ subject: 'A', answered: 0, correct: 0, rate: null });
    expect(stats.B).toEqual({ subject: 'B', answered: 0, correct: 0, rate: null });
  });

  it('20問中15問正解なら正答率 75%', () => {
    const records = [
      ...Array.from({ length: 15 }, () => makeRecord({ correct: true })),
      ...Array.from({ length: 5 }, () => makeRecord({ correct: false })),
    ];
    expect(computeStats(records).A).toEqual({ subject: 'A', answered: 20, correct: 15, rate: 75 });
  });

  it('科目ごとに分けて数える', () => {
    const records = [
      makeRecord({ subject: 'A', correct: true }),
      makeRecord({ subject: 'B', correct: false }),
      makeRecord({ subject: 'B', correct: true }),
    ];
    const stats = computeStats(records);
    expect(stats.A.answered).toBe(1);
    expect(stats.B).toEqual({ subject: 'B', answered: 2, correct: 1, rate: 50 });
  });

  it('正答率は小数点以下を四捨五入する', () => {
    // 2/3 = 66.66… → 67、1/3 = 33.33… → 33
    const twoOfThree = [makeRecord({ correct: true }), makeRecord({ correct: true }), makeRecord({ correct: false })];
    expect(computeStats(twoOfThree).A.rate).toBe(67);
    const oneOfThree = [makeRecord({ correct: true }), makeRecord({ correct: false }), makeRecord({ correct: false })];
    expect(computeStats(oneOfThree).A.rate).toBe(33);
  });

  it('時間切れは不正解として数える', () => {
    const records = [makeRecord({ correct: false, timedOut: true, selected: null }), makeRecord({ correct: true })];
    expect(computeStats(records).A).toEqual({ subject: 'A', answered: 2, correct: 1, rate: 50 });
  });
});
