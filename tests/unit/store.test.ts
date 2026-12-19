import { describe, expect, it } from 'vitest';
import type { StudyData } from '../../src/domain/types.ts';
import {
  BROKEN_KEY,
  STORAGE_KEY,
  clearRecords,
  emptyStudyData,
  loadStudyData,
  saveStudyData,
} from '../../src/storage/store.ts';

/** テスト用のメモリ上の Storage */
function memoryStorage(initial: Record<string, string> = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    map,
  };
}

function sampleData(): StudyData {
  return {
    version: 1,
    records: [
      {
        questionId: 'A-001',
        subject: 'A',
        selected: 'ウ',
        correct: true,
        timedOut: false,
        elapsedMs: 42150,
        answeredAt: '2026-12-09T08:15:30.000Z',
        mode: 'normal',
      },
    ],
    review: [{ questionId: 'A-002', streak: 0 }],
    inProgress: { questionId: 'A-003', mode: 'normal', elapsedMs: 1000, selected: null },
    settings: { timerEnabled: false, effectsEnabled: false },
  };
}

describe('学習データの保存と読み込み', () => {
  it('初回（保存なし）は空のデータで、制限時間は「あり」', () => {
    const data = loadStudyData(memoryStorage());
    expect(data).toEqual(emptyStudyData());
    expect(data.settings.timerEnabled).toBe(true);
  });

  it('保存したデータをそのまま読み込める', () => {
    const storage = memoryStorage();
    saveStudyData(storage, sampleData());
    expect(loadStudyData(storage)).toEqual(sampleData());
  });

  it('fe-quiz:v1 のキーに保存する', () => {
    const storage = memoryStorage();
    saveStudyData(storage, sampleData());
    expect(storage.map.has(STORAGE_KEY)).toBe(true);
    expect(STORAGE_KEY).toBe('fe-quiz:v1');
  });

  it('JSON として読めない値は空データで始め、壊れた値を退避する', () => {
    const storage = memoryStorage({ [STORAGE_KEY]: '{壊れている' });
    expect(loadStudyData(storage)).toEqual(emptyStudyData());
    expect(storage.map.get(BROKEN_KEY)).toBe('{壊れている');
  });

  it('version が違う値は空データで始め、退避する', () => {
    const value = JSON.stringify({ ...sampleData(), version: 2 });
    const storage = memoryStorage({ [STORAGE_KEY]: value });
    expect(loadStudyData(storage)).toEqual(emptyStudyData());
    expect(storage.map.get(BROKEN_KEY)).toBe(value);
  });

  it('演出の設定がない古いデータは、演出「オン」として読み込む', () => {
    const old = { ...sampleData(), settings: { timerEnabled: false } };
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify(old) });
    expect(loadStudyData(storage).settings).toEqual({ timerEnabled: false, effectsEnabled: true });
  });

  it('records が配列でない値は壊れているとみなす', () => {
    const value = JSON.stringify({ ...sampleData(), records: 'x' });
    const storage = memoryStorage({ [STORAGE_KEY]: value });
    expect(loadStudyData(storage)).toEqual(emptyStudyData());
  });

  it('保存に失敗しても例外を投げず false を返す', () => {
    const storage = {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    };
    expect(saveStudyData(storage, sampleData())).toBe(false);
  });
});

describe('学習記録の消去', () => {
  it('記録・復習対象・解答中の問題を消し、設定は残す', () => {
    const cleared = clearRecords(sampleData());
    expect(cleared.records).toEqual([]);
    expect(cleared.review).toEqual([]);
    expect(cleared.inProgress).toBeNull();
    expect(cleared.settings).toEqual({ timerEnabled: false, effectsEnabled: false });
  });
});
