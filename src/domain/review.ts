// 復習対象の更新（FR-020, FR-021, data-model.md ReviewEntry）
import type { ReviewEntry } from './types.ts';

/** 復習対象から外れるまでに、続けて正解する回数 */
export const GRADUATE_STREAK = 2;

/**
 * 回答結果に合わせて復習対象を更新した、新しい配列を返す。
 * - 間違えた（時間切れを含む）: 復習対象に加える／streak を 0 に戻す
 * - 正解した: 復習対象なら streak を1増やし、2回続けて正解したら外す
 */
export function updateReview(review: ReviewEntry[], questionId: string, correct: boolean): ReviewEntry[] {
  const entry = review.find((e) => e.questionId === questionId);

  if (!correct) {
    if (!entry) return [...review, { questionId, streak: 0 }];
    return review.map((e) => (e.questionId === questionId ? { ...e, streak: 0 } : e));
  }

  if (!entry) return [...review];
  const streak = entry.streak + 1;
  if (streak >= GRADUATE_STREAK) return review.filter((e) => e.questionId !== questionId);
  return review.map((e) => (e.questionId === questionId ? { ...e, streak } : e));
}
