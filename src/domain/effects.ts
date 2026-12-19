// 演出の強さを決めるロジック（specs/002-quiz-effects/spec.md）
import type { AnswerRecord } from './types.ts';
import { WARNING_MS } from './timer.ts';

/** 焦らし演出の段階: 通常 / 緊張（残り半分以下）/ 危険（残り10秒以下） */
export type PressureLevel = 'calm' | 'tense' | 'panic';

/** 大きなカウントダウンを出し始める残り時間 */
export const COUNTDOWN_MS = 5_000;

export function pressureLevel(remainingMs: number, limitMs: number): PressureLevel {
  if (remainingMs <= WARNING_MS) return 'panic';
  if (remainingMs <= limitMs / 2) return 'tense';
  return 'calm';
}

/** 残り5秒以下のときに表示する数字（5〜1）。それ以外は null */
export function countdownNumber(remainingMs: number): number | null {
  if (remainingMs <= 0 || remainingMs > COUNTDOWN_MS) return null;
  return Math.ceil(remainingMs / 1000);
}

/** 時間バーの色相（120: 緑 → 60: 黄 → 0: 赤） */
export function timeBarHue(remainingMs: number, limitMs: number): number {
  const ratio = Math.min(1, Math.max(0, remainingMs / limitMs));
  return Math.round(ratio * 120);
}

/** 最後の回答から続けて正解した数 */
export function currentStreak(records: AnswerRecord[]): number {
  let streak = 0;
  for (let i = records.length - 1; i >= 0 && records[i].correct; i--) streak++;
  return streak;
}

/** 制限時間の3分の1未満で答えたか（制限時間なしでは常に false） */
export function isSpeedAnswer(elapsedMs: number, limitMs: number | null): boolean {
  return limitMs !== null && elapsedMs < limitMs / 3;
}

/** 紙吹雪の数（連続正解が多いほど増やす。上限300） */
export function confettiCount(streak: number): number {
  return Math.min(300, 100 + Math.max(1, streak) * 40);
}
