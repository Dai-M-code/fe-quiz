import { describe, expect, it } from 'vitest';
import { isCorrect } from '../../src/domain/judge.ts';
import { makeQuestion } from './helpers.ts';

describe('正答判定', () => {
  const q = makeQuestion({ id: 'A-1', answer: 'ウ' });

  it('正答の記号を選ぶと正解', () => {
    expect(isCorrect(q, 'ウ')).toBe(true);
  });

  it('正答以外の記号を選ぶと不正解', () => {
    expect(isCorrect(q, 'ア')).toBe(false);
    expect(isCorrect(q, 'エ')).toBe(false);
  });

  it('未選択（時間切れ）は不正解', () => {
    expect(isCorrect(q, null)).toBe(false);
  });

  it('選択肢にない記号は不正解', () => {
    expect(isCorrect(q, 'オ')).toBe(false);
  });
});
