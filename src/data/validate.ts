// 問題データの検証（specs/001-fe-quiz-app/contracts/question-data.md の検証ルール 1〜7）
import { FIELDS } from '../domain/types.ts';
import type { Question } from '../domain/types.ts';

export interface ValidationError {
  /** 問題ID（読み取れない場合は「#番号」） */
  questionId: string;
  message: string;
}

export interface ValidationResult {
  /** 検証を通った問題 */
  valid: Question[];
  errors: ValidationError[];
}

export interface ValidateOptions {
  /** 画像ファイルが存在するか（省略時は存在確認をしない） */
  imageExists?: (src: string) => boolean;
}

type Obj = Record<string, unknown>;

function isObj(v: unknown): v is Obj {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim() !== '';
}

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((s) => typeof s === 'string');
}

/** ブロックの配列を検査し、問題点を返す */
function checkBlocks(blocks: unknown, where: string, options: ValidateOptions): string[] {
  if (!Array.isArray(blocks) || blocks.length === 0) {
    return [`${where}がありません（1つ以上のブロックが必要です）`];
  }
  const problems: string[] = [];
  blocks.forEach((b, i) => {
    const at = `${where}の${i + 1}番目のブロック`;
    if (!isObj(b)) {
      problems.push(`${at}の形が正しくありません`);
      return;
    }
    switch (b.type) {
      case 'text':
        if (!isNonEmptyString(b.text)) problems.push(`${at}（text）の文章が空です`);
        break;
      case 'image':
        if (!isNonEmptyString(b.src)) problems.push(`${at}（image）の src が空です`);
        if (!isNonEmptyString(b.alt)) problems.push(`${at}（image）の alt が空です`);
        if (isNonEmptyString(b.src) && options.imageExists && !options.imageExists(b.src)) {
          problems.push(`${at}の画像ファイルが見つかりません: ${b.src}`);
        }
        break;
      case 'code':
        if (!isStringArray(b.lines) || b.lines.length === 0) {
          problems.push(`${at}（code）の lines は文字列の配列にしてください`);
        }
        break;
      case 'table':
        if (!isStringArray(b.header) || !Array.isArray(b.rows) || !b.rows.every(isStringArray)) {
          problems.push(`${at}（table）の header・rows の形が正しくありません`);
        }
        break;
      default:
        problems.push(`${at}の種類（${String(b.type)}）が不明です`);
    }
  });
  return problems;
}

/** 1問を検査し、問題点を返す（ID の重複は別で検査） */
function checkQuestion(q: Obj, options: ValidateOptions): string[] {
  const problems: string[] = [];

  if (!isNonEmptyString(q.id)) problems.push('id がありません');

  const subject = q.subject;
  if (subject !== 'A' && subject !== 'B') problems.push('subject は "A" か "B" にしてください');

  if (!(FIELDS as readonly unknown[]).includes(q.field)) {
    problems.push(`分野（field）は次のどれかにしてください: ${FIELDS.join(' / ')}`);
  }

  problems.push(...checkBlocks(q.body, '問題文（body）', options));

  // 選択肢
  if (!Array.isArray(q.choices)) {
    problems.push('選択肢（choices）がありません');
  } else {
    const labels: string[] = [];
    q.choices.forEach((c, i) => {
      if (!isObj(c) || !isNonEmptyString(c.label)) {
        problems.push(`${i + 1}番目の選択肢に記号（label）がありません`);
        return;
      }
      labels.push(c.label);
      problems.push(...checkBlocks(c.content, `選択肢「${c.label}」`, options));
    });
    if (subject === 'A' && q.choices.length !== 4) {
      problems.push(`科目Aの選択肢はちょうど4つにしてください（現在 ${q.choices.length} つ）`);
    }
    if (subject === 'B' && q.choices.length < 2) {
      problems.push(`科目Bの選択肢は2つ以上にしてください（現在 ${q.choices.length} つ）`);
    }
    if (new Set(labels).size !== labels.length) problems.push('選択肢の記号が重複しています');
    if (!isNonEmptyString(q.answer)) {
      problems.push('正答（answer）がありません');
    } else if (!labels.includes(q.answer)) {
      problems.push(`正答「${q.answer}」が選択肢の記号にありません`);
    }
  }

  problems.push(...checkBlocks(q.explanation, '解説（explanation）', options));

  if (q.explanationAuthor !== 'self' && q.explanationAuthor !== 'ipa') {
    problems.push('explanationAuthor は "self" か "ipa" にしてください');
  }

  if (!isObj(q.source) || (q.source.type !== 'ipa' && q.source.type !== 'original')) {
    problems.push('出典（source.type）は "ipa" か "original" にしてください');
  }
  if (!isObj(q.source) || !isNonEmptyString(q.source.label)) {
    problems.push('出典の表示名（source.label）が空です');
  }

  if (typeof q.verified !== 'boolean') problems.push('verified は true か false にしてください');

  return problems;
}

/**
 * 問題データを検証する。
 * 不備のある問題は valid に入れず、問題IDと理由を errors に入れる。
 * verified が false の問題も valid に入る（出題から外すのは loader の役目）。
 */
export function validateQuestions(raw: unknown[], options: ValidateOptions = {}): ValidationResult {
  const errors: ValidationError[] = [];
  const valid: Question[] = [];

  const idCount = new Map<string, number>();
  for (const q of raw) {
    if (isObj(q) && isNonEmptyString(q.id)) idCount.set(q.id, (idCount.get(q.id) ?? 0) + 1);
  }

  raw.forEach((q, i) => {
    if (!isObj(q)) {
      errors.push({ questionId: `#${i + 1}`, message: '問題の形が正しくありません' });
      return;
    }
    const questionId = isNonEmptyString(q.id) ? q.id : `#${i + 1}`;
    const problems = checkQuestion(q, options);
    if (isNonEmptyString(q.id) && (idCount.get(q.id) ?? 0) > 1) {
      problems.push(`id「${q.id}」が重複しています`);
    }
    if (problems.length > 0) {
      errors.push(...problems.map((message) => ({ questionId, message })));
    } else {
      valid.push(q as unknown as Question);
    }
  });

  return { valid, errors };
}
