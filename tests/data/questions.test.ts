// 実際の問題データが検証をすべて通ることを確認する（Constitution 原則 II・III）
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateQuestions } from '../../src/data/validate.ts';

const root = join(import.meta.dirname, '..', '..');

function load(file: string): unknown[] {
  return JSON.parse(readFileSync(join(root, file), 'utf8')) as unknown[];
}

describe('問題データ', () => {
  const raw = [...load('data/questions/subject-a.json'), ...load('data/questions/subject-b.json')];
  const result = validateQuestions(raw, {
    imageExists: (src) => existsSync(join(root, 'public', src)),
  });

  it('不備のある問題がない', () => {
    expect(result.errors).toEqual([]);
  });

  it('科目Aの出題できる問題が30問以上ある', () => {
    const usable = result.valid.filter((q) => q.subject === 'A' && q.verified);
    expect(usable.length).toBeGreaterThanOrEqual(30);
  });

  it('exam-config.json に科目A・Bの正しい制限時間がある', () => {
    const config = load('data/exam-config.json') as { subject: string; timeLimitSec: number }[];
    expect(config.find((c) => c.subject === 'A')?.timeLimitSec).toBe(90);
    expect(config.find((c) => c.subject === 'B')?.timeLimitSec).toBe(300);
  });
});
