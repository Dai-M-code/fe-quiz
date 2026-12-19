import { describe, expect, it } from 'vitest';
import { selectNextQuestion } from '../../src/domain/selector.ts';
import { makeQuestion, makeRecord } from './helpers.ts';

const q1 = makeQuestion({ id: 'Q1' });
const q2 = makeQuestion({ id: 'Q2' });
const q3 = makeQuestion({ id: 'Q3' });

/** 常に候補の先頭を選ぶ乱数 */
const first = () => 0;
/** 常に候補の末尾を選ぶ乱数 */
const last = () => 0.999999;

describe('出題する問題の選択', () => {
  it('候補が0問なら null', () => {
    expect(selectNextQuestion([], [], null, first)).toBeNull();
  });

  it('候補が1問なら、直前と同じでもその問題を出す', () => {
    expect(selectNextQuestion([q1], [], 'Q1', first)?.id).toBe('Q1');
  });

  it('直前に出した問題は続けて出さない', () => {
    for (const random of [first, last, () => 0.5]) {
      expect(selectNextQuestion([q1, q2], [], 'Q1', random)?.id).toBe('Q2');
    }
  });

  it('まだ解いていない問題を優先する', () => {
    const records = [makeRecord({ questionId: 'Q1' }), makeRecord({ questionId: 'Q3' })];
    for (const random of [first, last]) {
      expect(selectNextQuestion([q1, q2, q3], records, null, random)?.id).toBe('Q2');
    }
  });

  it('まだ解いていない問題が複数あれば、その中からランダムに選ぶ', () => {
    const records = [makeRecord({ questionId: 'Q2' })];
    expect(selectNextQuestion([q1, q2, q3], records, null, first)?.id).toBe('Q1');
    expect(selectNextQuestion([q1, q2, q3], records, null, last)?.id).toBe('Q3');
  });

  it('全問解いたあとは、解いた回数が少ない問題を優先する', () => {
    const records = [
      makeRecord({ questionId: 'Q1', answeredAt: '2026-12-01T00:00:00.000Z' }),
      makeRecord({ questionId: 'Q1', answeredAt: '2026-12-02T00:00:00.000Z' }),
      makeRecord({ questionId: 'Q2', answeredAt: '2026-12-03T00:00:00.000Z' }),
      makeRecord({ questionId: 'Q3', answeredAt: '2026-12-04T00:00:00.000Z' }),
      makeRecord({ questionId: 'Q3', answeredAt: '2026-12-05T00:00:00.000Z' }),
    ];
    expect(selectNextQuestion([q1, q2, q3], records, null, last)?.id).toBe('Q2');
  });

  it('解いた回数が同じなら、最後に解いてから時間がたっている問題を優先する', () => {
    const records = [
      makeRecord({ questionId: 'Q1', answeredAt: '2026-12-03T00:00:00.000Z' }),
      makeRecord({ questionId: 'Q2', answeredAt: '2026-12-01T00:00:00.000Z' }),
      makeRecord({ questionId: 'Q3', answeredAt: '2026-12-02T00:00:00.000Z' }),
    ];
    expect(selectNextQuestion([q1, q2, q3], records, null, last)?.id).toBe('Q2');
  });

  it('候補以外の問題の記録は影響しない', () => {
    const records = [makeRecord({ questionId: 'OTHER' })];
    expect(selectNextQuestion([q1], records, null, first)?.id).toBe('Q1');
  });
});
