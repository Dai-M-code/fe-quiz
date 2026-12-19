import { describe, expect, it } from 'vitest';
import { updateReview } from '../../src/domain/review.ts';

describe('復習対象の更新（data-model.md ReviewEntry の状態の変化）', () => {
  it('対象外の問題を間違えると、streak 0 で復習対象に加わる', () => {
    expect(updateReview([], 'Q1', false)).toEqual([{ questionId: 'Q1', streak: 0 }]);
  });

  it('streak 0 の問題に正解すると streak 1 になる', () => {
    expect(updateReview([{ questionId: 'Q1', streak: 0 }], 'Q1', true)).toEqual([{ questionId: 'Q1', streak: 1 }]);
  });

  it('streak 1 の問題に正解すると（2回続けて正解）、復習対象から外れる', () => {
    expect(updateReview([{ questionId: 'Q1', streak: 1 }], 'Q1', true)).toEqual([]);
  });

  it('streak 1 の問題を間違えると streak 0 に戻る', () => {
    expect(updateReview([{ questionId: 'Q1', streak: 1 }], 'Q1', false)).toEqual([{ questionId: 'Q1', streak: 0 }]);
  });

  it('streak 0 の問題を間違えても streak 0 のまま（重複して加わらない）', () => {
    expect(updateReview([{ questionId: 'Q1', streak: 0 }], 'Q1', false)).toEqual([{ questionId: 'Q1', streak: 0 }]);
  });

  it('対象外の問題に正解しても、復習対象には加わらない', () => {
    expect(updateReview([], 'Q1', true)).toEqual([]);
  });

  it('ほかの問題の復習対象には影響しない', () => {
    const review = [
      { questionId: 'Q1', streak: 1 },
      { questionId: 'Q2', streak: 0 },
    ];
    expect(updateReview(review, 'Q1', true)).toEqual([{ questionId: 'Q2', streak: 0 }]);
  });

  it('元の配列を書き換えない', () => {
    const review = [{ questionId: 'Q1', streak: 0 }];
    updateReview(review, 'Q1', true);
    expect(review).toEqual([{ questionId: 'Q1', streak: 0 }]);
  });
});
