// 出題する問題の選択（specs/001-fe-quiz-app/research.md R6）
import type { AnswerRecord, Question } from './types.ts';

function pick<T>(items: T[], random: () => number): T {
  const i = Math.min(items.length - 1, Math.floor(random() * items.length));
  return items[i];
}

/**
 * 次に出題する問題を選ぶ。
 * 1. 直前の問題は除く（候補が1問だけのときは除かない）
 * 2. まだ解いていない問題があれば、その中からランダムに選ぶ
 * 3. 全部解いていれば、解いた回数が最も少ない問題 → その中で最後に解いた日時が最も古い問題を選ぶ
 *
 * @param random 0以上1未満の乱数を返す関数（テストで差し替える）
 */
export function selectNextQuestion(
  candidates: Question[],
  records: AnswerRecord[],
  lastQuestionId: string | null,
  random: () => number = Math.random,
): Question | null {
  if (candidates.length === 0) return null;
  const pool = candidates.length > 1 ? candidates.filter((q) => q.id !== lastQuestionId) : candidates;

  const count = new Map<string, number>();
  const lastAnswered = new Map<string, string>();
  for (const r of records) {
    count.set(r.questionId, (count.get(r.questionId) ?? 0) + 1);
    const prev = lastAnswered.get(r.questionId);
    if (prev === undefined || r.answeredAt > prev) lastAnswered.set(r.questionId, r.answeredAt);
  }

  const unanswered = pool.filter((q) => !count.has(q.id));
  if (unanswered.length > 0) return pick(unanswered, random);

  const minCount = Math.min(...pool.map((q) => count.get(q.id) ?? 0));
  const leastAnswered = pool.filter((q) => (count.get(q.id) ?? 0) === minCount);
  const oldest = leastAnswered.map((q) => lastAnswered.get(q.id) ?? '').sort()[0];
  return pick(
    leastAnswered.filter((q) => (lastAnswered.get(q.id) ?? '') === oldest),
    random,
  );
}
