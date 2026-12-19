import { describe, expect, it } from 'vitest';
import { QuestionTimer, formatElapsed, formatRemaining, isWarning, isWithinLimit } from '../../src/domain/timer.ts';

describe('QuestionTimer', () => {
  it('開始前は経過0、残りは制限時間そのもの', () => {
    const t = new QuestionTimer(90_000);
    expect(t.elapsed(1000)).toBe(0);
    expect(t.remaining(1000)).toBe(90_000);
  });

  it('開始後は時刻の差で経過時間を計算する', () => {
    const t = new QuestionTimer(90_000);
    t.start(1000);
    expect(t.elapsed(31_000)).toBe(30_000);
    expect(t.remaining(31_000)).toBe(60_000);
  });

  it('一時停止中は時間が進まない', () => {
    const t = new QuestionTimer(90_000);
    t.start(0);
    t.pause(20_000);
    expect(t.elapsed(500_000)).toBe(20_000);
    expect(t.running).toBe(false);
  });

  it('再開すると一時停止した時点の続きから進む', () => {
    const t = new QuestionTimer(90_000);
    t.start(0);
    t.pause(20_000);
    t.start(100_000);
    expect(t.elapsed(110_000)).toBe(30_000);
  });

  it('途中までの経過時間から始められる（アプリに戻ったとき）', () => {
    const t = new QuestionTimer(90_000, 45_000);
    t.start(0);
    expect(t.remaining(5000)).toBe(40_000);
  });

  it('start を2回呼んでも二重に数えない', () => {
    const t = new QuestionTimer(90_000);
    t.start(0);
    t.start(10_000);
    expect(t.elapsed(20_000)).toBe(20_000);
  });

  it('制限時間に達したら時間切れ。残りは0未満にならない', () => {
    const t = new QuestionTimer(90_000);
    t.start(0);
    expect(t.isTimedOut(89_999)).toBe(false);
    expect(t.isTimedOut(90_000)).toBe(true);
    expect(t.remaining(120_000)).toBe(0);
  });

  it('制限時間なし（null）のときは時間切れにならず、残りは null', () => {
    const t = new QuestionTimer(null);
    t.start(0);
    expect(t.isTimedOut(10_000_000)).toBe(false);
    expect(t.remaining(10_000)).toBeNull();
    expect(t.elapsed(10_000)).toBe(10_000);
  });
});

describe('isWithinLimit（回答確定時の判定。research.md R5）', () => {
  it('制限時間より前に確定すれば時間内', () => {
    expect(isWithinLimit(89_999, 90_000)).toBe(true);
  });

  it('制限時間ちょうど以降の確定は時間切れ', () => {
    expect(isWithinLimit(90_000, 90_000)).toBe(false);
  });

  it('制限時間なしなら常に時間内', () => {
    expect(isWithinLimit(1_000_000, null)).toBe(true);
  });
});

describe('isWarning（残り10秒以下）', () => {
  it.each([
    [10_001, false],
    [10_000, true],
    [3_000, true],
    [0, true],
  ])('残り %d ミリ秒 → %s', (ms, expected) => {
    expect(isWarning(ms)).toBe(expected);
  });
});

describe('formatRemaining（残り時間の表示）', () => {
  it.each([
    [90_000, '1:30'],
    [89_001, '1:30'],
    [89_000, '1:29'],
    [300_000, '5:00'],
    [9_500, '0:10'],
    [500, '0:01'],
    [0, '0:00'],
  ])('%d ミリ秒 → %s', (ms, expected) => {
    expect(formatRemaining(ms)).toBe(expected);
  });
});

describe('formatElapsed（かかった時間の表示）', () => {
  it.each([
    [0, '0秒'],
    [42_400, '42秒'],
    [42_600, '43秒'],
    [65_000, '1分05秒'],
    [300_000, '5分00秒'],
  ])('%d ミリ秒 → %s', (ms, expected) => {
    expect(formatElapsed(ms)).toBe(expected);
  });
});
