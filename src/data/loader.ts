// 問題データの読み込み。検証を通り、正答確認済み（verified）の問題だけを出題に使う（FR-026）。
import examConfig from '../../data/exam-config.json';
import subjectA from '../../data/questions/subject-a.json';
import subjectB from '../../data/questions/subject-b.json';
import type { ExamConfig, Question, Subject } from '../domain/types.ts';
import { validateQuestions } from './validate.ts';

export interface QuestionBank {
  /** 出題できる問題（検証済み・正答確認済み） */
  questions: Question[];
  /** 科目ごとの設定 */
  configs: Record<Subject, ExamConfig>;
}

export function loadQuestionBank(): QuestionBank {
  const { valid, errors } = validateQuestions([...subjectA, ...subjectB]);
  if (errors.length > 0) {
    // アプリは止めず、不備のある問題を除いて続ける
    console.warn('問題データに不備があるため、次の問題は出題しません:', errors);
  }
  const configs = Object.fromEntries(
    (examConfig as ExamConfig[]).map((c) => [c.subject, c]),
  ) as Record<Subject, ExamConfig>;
  return { questions: valid.filter((q) => q.verified), configs };
}
