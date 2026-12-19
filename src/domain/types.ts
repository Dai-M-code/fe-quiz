// 問題データ・学習データの型（specs/001-fe-quiz-app/data-model.md）

/** 科目 */
export type Subject = 'A' | 'B';

/** 分野（data-model.md Question.field の許可値） */
export const FIELDS = [
  'テクノロジ系',
  'マネジメント系',
  'ストラテジ系',
  'アルゴリズムとプログラミング',
  '情報セキュリティ',
] as const;
export type Field = (typeof FIELDS)[number];

/** 科目ごとの設定 */
export interface ExamConfig {
  subject: Subject;
  name: string;
  /** 1問の制限時間（秒） */
  timeLimitSec: number;
  /** 制限時間の根拠 */
  source: string;
}

/** 問題文・選択肢・解説を作る部品 */
export type Block =
  | { type: 'text'; text: string }
  | { type: 'image'; src: string; alt: string }
  | { type: 'code'; lines: string[] }
  | { type: 'table'; header: string[]; rows: string[][] };

export interface Choice {
  /** 記号（ア・イ・ウ・エ、a〜h など） */
  label: string;
  content: Block[];
}

export interface Source {
  /** ipa: IPA の公開問題、original: 自作 */
  type: 'ipa' | 'original';
  /** 表示用の出典 */
  label: string;
}

export interface Question {
  id: string;
  subject: Subject;
  field: Field;
  body: Block[];
  choices: Choice[];
  /** 正答の記号 */
  answer: string;
  explanation: Block[];
  /** 解説の作成者（self: 自作、ipa: IPA） */
  explanationAuthor: 'self' | 'ipa';
  source: Source;
  /** 正答を確認済みか。false の問題は出題しない */
  verified: boolean;
}

/** 出題モード */
export type Mode = 'normal' | 'review';

/** 1問に回答した結果 */
export interface AnswerRecord {
  questionId: string;
  subject: Subject;
  /** 選んだ記号。時間切れは null */
  selected: string | null;
  correct: boolean;
  timedOut: boolean;
  /** 回答にかかった時間（ミリ秒、一時停止中は含まない） */
  elapsedMs: number;
  /** 回答日時（ISO 8601） */
  answeredAt: string;
  mode: Mode;
}

/** 復習対象 */
export interface ReviewEntry {
  questionId: string;
  /** 復習対象になってから続けて正解した回数（0 または 1） */
  streak: number;
}

/** 解答中の問題（アプリから離れても続きから解くため） */
export interface InProgress {
  questionId: string;
  mode: Mode;
  elapsedMs: number;
  selected: string | null;
}

export interface Settings {
  timerEnabled: boolean;
  /** 焦らし演出・正解の演出の オン/オフ（specs/002-quiz-effects） */
  effectsEnabled: boolean;
}

/** 端末内に保存する学習データ全体（contracts/storage.md） */
export interface StudyData {
  version: 1;
  records: AnswerRecord[];
  review: ReviewEntry[];
  inProgress: InProgress | null;
  settings: Settings;
}
