// 学習データの保存・読み込み（specs/001-fe-quiz-app/contracts/storage.md）
import type { StudyData } from '../domain/types.ts';

export const STORAGE_KEY = 'fe-quiz:v1';
/** 壊れていた値の退避先 */
export const BROKEN_KEY = 'fe-quiz:v1:broken';

/** 保存先（ブラウザの localStorage、テストではメモリ上の代用品） */
export interface KeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export function emptyStudyData(): StudyData {
  return {
    version: 1,
    records: [],
    review: [],
    inProgress: null,
    settings: { timerEnabled: true, effectsEnabled: true },
  };
}

/** 後から追加した設定項目がない古いデータに、初期値を補う */
function withDefaultSettings(data: StudyData): StudyData {
  const defaults = emptyStudyData().settings;
  const saved = data.settings as Partial<StudyData['settings']>;
  return {
    ...data,
    settings: {
      timerEnabled: saved.timerEnabled ?? defaults.timerEnabled,
      effectsEnabled: typeof saved.effectsEnabled === 'boolean' ? saved.effectsEnabled : defaults.effectsEnabled,
    },
  };
}

function isStudyData(v: unknown): v is StudyData {
  if (typeof v !== 'object' || v === null) return false;
  const d = v as Record<string, unknown>;
  return (
    d.version === 1 &&
    Array.isArray(d.records) &&
    Array.isArray(d.review) &&
    (d.inProgress === null || typeof d.inProgress === 'object') &&
    typeof d.settings === 'object' &&
    d.settings !== null &&
    typeof (d.settings as Record<string, unknown>).timerEnabled === 'boolean'
  );
}

/** 学習データを読み込む。壊れている場合は退避して空のデータで始める */
export function loadStudyData(storage: KeyValueStorage): StudyData {
  const text = storage.getItem(STORAGE_KEY);
  if (text === null) return emptyStudyData();
  try {
    const parsed: unknown = JSON.parse(text);
    if (isStudyData(parsed)) return withDefaultSettings(parsed);
  } catch {
    // 下で退避する
  }
  try {
    storage.setItem(BROKEN_KEY, text);
  } catch {
    // 退避できなくてもアプリは続ける
  }
  return emptyStudyData();
}

/** 学習データを保存する。失敗しても例外は投げず false を返す */
export function saveStudyData(storage: KeyValueStorage, data: StudyData): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/** 学習記録を消去したデータを返す（設定は残す。FR-022） */
export function clearRecords(data: StudyData): StudyData {
  return { ...data, records: [], review: [], inProgress: null };
}
