import { describe, expect, it } from 'vitest';
import {
  confettiCount,
  countdownNumber,
  currentStreak,
  isSpeedAnswer,
  pressureLevel,
  timeBarHue,
} from '../../src/domain/effects.ts';
import { makeRecord } from './helpers.ts';

describe('pressureLevel（焦らし演出の段階）', () => {
  it.each([
    [90_000, 'calm'],
    [45_001, 'calm'],
    [45_000, 'tense'],
    [10_001, 'tense'],
    [10_000, 'panic'],
    [0, 'panic'],
  ])('科目A（90秒）で残り %d ミリ秒 → %s', (remaining, expected) => {
    expect(pressureLevel(remaining, 90_000)).toBe(expected);
  });

  it('科目B（300秒）では残り150秒から緊張、10秒から危険', () => {
    expect(pressureLevel(150_001, 300_000)).toBe('calm');
    expect(pressureLevel(150_000, 300_000)).toBe('tense');
    expect(pressureLevel(10_000, 300_000)).toBe('panic');
  });
});

describe('countdownNumber（残り5秒以下の大きな数字）', () => {
  it.each([
    [5_001, null],
    [5_000, 5],
    [4_200, 5],
    [4_000, 4],
    [1, 1],
    [0, null],
  ])('残り %d ミリ秒 → %s', (remaining, expected) => {
    expect(countdownNumber(remaining)).toBe(expected);
  });
});

describe('timeBarHue（時間バーの色）', () => {
  it('残りが多いと緑（120）、少ないと赤（0）', () => {
    expect(timeBarHue(90_000, 90_000)).toBe(120);
    expect(timeBarHue(45_000, 90_000)).toBe(60);
    expect(timeBarHue(0, 90_000)).toBe(0);
  });
});

describe('currentStreak（連続正解数）', () => {
  it('記録がなければ0', () => {
    expect(currentStreak([])).toBe(0);
  });

  it('最後の回答から続けて正解した数を数える', () => {
    const records = [
      makeRecord({ correct: true }),
      makeRecord({ correct: false }),
      makeRecord({ correct: true }),
      makeRecord({ correct: true }),
      makeRecord({ correct: true }),
    ];
    expect(currentStreak(records)).toBe(3);
  });

  it('最後が不正解・時間切れなら0', () => {
    expect(currentStreak([makeRecord({ correct: true }), makeRecord({ correct: false, timedOut: true })])).toBe(0);
  });
});

describe('isSpeedAnswer（スピード正解）', () => {
  it('制限時間の3分の1未満ならスピード正解', () => {
    expect(isSpeedAnswer(29_999, 90_000)).toBe(true);
    expect(isSpeedAnswer(30_000, 90_000)).toBe(false);
  });

  it('制限時間なしならスピード正解にしない', () => {
    expect(isSpeedAnswer(1_000, null)).toBe(false);
  });
});

describe('confettiCount（紙吹雪の量）', () => {
  it('連続正解が増えるほど多く、上限は300', () => {
    expect(confettiCount(1)).toBe(140);
    expect(confettiCount(2)).toBe(180);
    expect(confettiCount(3)).toBeGreaterThan(confettiCount(2));
    expect(confettiCount(100)).toBe(300);
  });
});
