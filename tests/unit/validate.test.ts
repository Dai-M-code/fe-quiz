import { describe, expect, it } from 'vitest';
import { validateQuestions } from '../../src/data/validate.ts';

/** 検証を通る科目Aの問題 */
function questionA(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: 'A-TEST-001',
    subject: 'A',
    field: 'テクノロジ系',
    body: [{ type: 'text', text: '問題文' }],
    choices: ['ア', 'イ', 'ウ', 'エ'].map((label) => ({
      label,
      content: [{ type: 'text', text: `選択肢${label}` }],
    })),
    answer: 'ウ',
    explanation: [{ type: 'text', text: '解説' }],
    explanationAuthor: 'self',
    source: { type: 'original', label: '自作' },
    verified: true,
    ...overrides,
  };
}

function questionB(overrides: Record<string, unknown> = {}): Record<string, unknown> {
  return questionA({
    id: 'B-TEST-001',
    subject: 'B',
    field: 'アルゴリズムとプログラミング',
    choices: ['a', 'b', 'c', 'd', 'e', 'f'].map((label) => ({
      label,
      content: [{ type: 'text', text: label }],
    })),
    answer: 'e',
    ...overrides,
  });
}

function messagesFor(result: ReturnType<typeof validateQuestions>, id: string): string[] {
  return result.errors.filter((e) => e.questionId === id).map((e) => e.message);
}

describe('validateQuestions', () => {
  it('正しい問題はエラーなしで valid に入る', () => {
    const result = validateQuestions([questionA(), questionB()]);
    expect(result.errors).toEqual([]);
    expect(result.valid.map((q) => q.id)).toEqual(['A-TEST-001', 'B-TEST-001']);
  });

  describe('ルール1: 必須項目', () => {
    it.each(['id', 'subject', 'field', 'body', 'choices', 'answer', 'explanation', 'explanationAuthor', 'source', 'verified'])(
      '%s がない問題はエラー',
      (key) => {
        const q = questionA();
        delete q[key];
        const result = validateQuestions([q]);
        expect(result.valid).toEqual([]);
        expect(result.errors.length).toBeGreaterThan(0);
      },
    );

    it('問題文が空の配列はエラー', () => {
      const result = validateQuestions([questionA({ body: [] })]);
      expect(messagesFor(result, 'A-TEST-001').join()).toContain('問題文');
    });

    it('解説が空の配列はエラー', () => {
      const result = validateQuestions([questionA({ explanation: [] })]);
      expect(messagesFor(result, 'A-TEST-001').join()).toContain('解説');
    });

    it('問題でないもの（null）はエラー', () => {
      const result = validateQuestions([null]);
      expect(result.valid).toEqual([]);
      expect(result.errors).toHaveLength(1);
    });
  });

  describe('ルール2: ID の重複', () => {
    it('同じ ID の問題は両方ともエラー', () => {
      const result = validateQuestions([questionA(), questionA()]);
      expect(result.valid).toEqual([]);
      expect(result.errors.filter((e) => e.message.includes('重複'))).toHaveLength(2);
    });
  });

  describe('ルール3: 正答が選択肢にある', () => {
    it('正答の記号が選択肢にないとエラー', () => {
      const result = validateQuestions([questionA({ answer: 'オ' })]);
      expect(messagesFor(result, 'A-TEST-001').join()).toContain('正答');
    });
  });

  describe('ルール4: 選択肢の数と記号', () => {
    it('科目Aで選択肢が3つはエラー', () => {
      const q = questionA();
      q.choices = (q.choices as unknown[]).slice(0, 3);
      const result = validateQuestions([q]);
      expect(messagesFor(result, 'A-TEST-001').join()).toContain('4つ');
    });

    it('科目Bで選択肢が1つはエラー', () => {
      const result = validateQuestions([
        questionB({ choices: [{ label: 'a', content: [{ type: 'text', text: 'a' }] }], answer: 'a' }),
      ]);
      expect(messagesFor(result, 'B-TEST-001').join()).toContain('2つ以上');
    });

    it('科目Bで選択肢が6つは正常', () => {
      expect(validateQuestions([questionB()]).errors).toEqual([]);
    });

    it('記号が重複しているとエラー', () => {
      const q = questionA();
      const choices = q.choices as { label: string }[];
      choices[3].label = 'ア';
      const result = validateQuestions([q]);
      expect(messagesFor(result, 'A-TEST-001').join()).toContain('記号');
    });
  });

  describe('ルール5: 出典', () => {
    it('出典の表示名が空だとエラー', () => {
      const result = validateQuestions([questionA({ source: { type: 'ipa', label: ' ' } })]);
      expect(messagesFor(result, 'A-TEST-001').join()).toContain('出典');
    });

    it('出典の種類が不正だとエラー', () => {
      const result = validateQuestions([questionA({ source: { type: 'web', label: 'どこか' } })]);
      expect(messagesFor(result, 'A-TEST-001').join()).toContain('出典');
    });
  });

  describe('ルール6: 画像', () => {
    const image = { type: 'image', src: 'images/questions/A-TEST-001-1.png', alt: '図1' };

    it('alt が空だとエラー', () => {
      const result = validateQuestions([questionA({ body: [{ ...image, alt: '' }] })]);
      expect(messagesFor(result, 'A-TEST-001').join()).toContain('alt');
    });

    it('画像ファイルが存在しないとエラー', () => {
      const result = validateQuestions([questionA({ body: [image] })], { imageExists: () => false });
      expect(messagesFor(result, 'A-TEST-001').join()).toContain('画像');
    });

    it('画像ファイルが存在すれば正常', () => {
      const result = validateQuestions([questionA({ body: [image] })], { imageExists: () => true });
      expect(result.errors).toEqual([]);
    });

    it('選択肢・解説の中の画像も検査する', () => {
      const q = questionA({ explanation: [{ ...image, alt: '' }] });
      expect(validateQuestions([q]).errors.length).toBeGreaterThan(0);
    });
  });

  describe('ルール7: 分野', () => {
    it('決められた値以外の分野はエラー', () => {
      const result = validateQuestions([questionA({ field: '数学' })]);
      expect(messagesFor(result, 'A-TEST-001').join()).toContain('分野');
    });
  });

  describe('ブロックの形', () => {
    it('code の lines が文字列の配列でないとエラー', () => {
      const result = validateQuestions([questionA({ body: [{ type: 'code', lines: 'x ← 1' }] })]);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('未知の種類のブロックはエラー', () => {
      const result = validateQuestions([questionA({ body: [{ type: 'video', src: 'a.mp4' }] })]);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('table は正常に扱える', () => {
      const table = { type: 'table', header: ['a', 'b'], rows: [['1', '2']] };
      expect(validateQuestions([questionA({ body: [table] })]).errors).toEqual([]);
    });
  });

  it('verified が false の問題は検証エラーではない（出題の除外は loader が行う）', () => {
    const result = validateQuestions([questionA({ verified: false })]);
    expect(result.errors).toEqual([]);
    expect(result.valid).toHaveLength(1);
  });
});
