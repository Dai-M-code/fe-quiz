// 科目別の解答数・正答率の集計（FR-019, data-model.md「集計」）
import type { AnswerRecord, Subject } from './types.ts';

export interface SubjectStats {
  subject: Subject;
  answered: number;
  correct: number;
  /** 正答率（%、四捨五入）。解答数0のときは null */
  rate: number | null;
}

export function computeStats(records: AnswerRecord[]): Record<Subject, SubjectStats> {
  const result = {} as Record<Subject, SubjectStats>;
  for (const subject of ['A', 'B'] as const) {
    const list = records.filter((r) => r.subject === subject);
    const correct = list.filter((r) => r.correct).length;
    result[subject] = {
      subject,
      answered: list.length,
      correct,
      rate: list.length === 0 ? null : Math.round((correct / list.length) * 100),
    };
  }
  return result;
}
