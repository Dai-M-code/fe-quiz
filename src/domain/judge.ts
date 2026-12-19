// 正答判定
import type { Question } from './types.ts';

/** 選んだ記号が正答かどうか。未選択（時間切れ）は不正解 */
export function isCorrect(question: Question, selected: string | null): boolean {
  return selected !== null && selected === question.answer;
}
