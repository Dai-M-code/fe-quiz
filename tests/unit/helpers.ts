// テスト用のデータを作る補助関数
import type { AnswerRecord, Question } from '../../src/domain/types.ts';

export function makeQuestion(overrides: Partial<Question> = {}): Question {
  return {
    id: 'A-TEST',
    subject: 'A',
    field: 'テクノロジ系',
    body: [{ type: 'text', text: '問題文' }],
    choices: ['ア', 'イ', 'ウ', 'エ'].map((label) => ({ label, content: [{ type: 'text', text: label }] })),
    answer: 'ウ',
    explanation: [{ type: 'text', text: '解説' }],
    explanationAuthor: 'self',
    source: { type: 'original', label: '自作' },
    verified: true,
    ...overrides,
  };
}

export function makeRecord(overrides: Partial<AnswerRecord> = {}): AnswerRecord {
  return {
    questionId: 'A-TEST',
    subject: 'A',
    selected: 'ウ',
    correct: true,
    timedOut: false,
    elapsedMs: 10000,
    answeredAt: '2026-12-09T00:00:00.000Z',
    mode: 'normal',
    ...overrides,
  };
}
