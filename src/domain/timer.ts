// 制限時間の計算（specs/001-fe-quiz-app/research.md R5）
// 「1秒ごとに1減らす」のではなく、表示中に経過した時間を時刻の差から計算する。
// 時刻（now、ミリ秒）は引数で受け取り、テストできるようにする。

/** 残りわずかと知らせる境目（ミリ秒） */
export const WARNING_MS = 10_000;

export class QuestionTimer {
  readonly limitMs: number | null;
  private accumulatedMs: number;
  private startedAt: number | null = null;

  /**
   * @param limitMs 制限時間（ミリ秒）。null は制限時間なし
   * @param initialElapsedMs それまでに経過していた時間（アプリに戻ったとき）
   */
  constructor(limitMs: number | null, initialElapsedMs = 0) {
    this.limitMs = limitMs;
    this.accumulatedMs = initialElapsedMs;
  }

  get running(): boolean {
    return this.startedAt !== null;
  }

  /** 計測を始める（再開する） */
  start(now: number): void {
    if (this.startedAt === null) this.startedAt = now;
  }

  /** 計測を止める（一時停止） */
  pause(now: number): void {
    if (this.startedAt === null) return;
    this.accumulatedMs += Math.max(0, now - this.startedAt);
    this.startedAt = null;
  }

  /** 経過時間（一時停止中は含まない） */
  elapsed(now: number): number {
    const current = this.startedAt === null ? 0 : Math.max(0, now - this.startedAt);
    return this.accumulatedMs + current;
  }

  /** 残り時間。制限時間なしなら null */
  remaining(now: number): number | null {
    if (this.limitMs === null) return null;
    return Math.max(0, this.limitMs - this.elapsed(now));
  }

  isTimedOut(now: number): boolean {
    return this.limitMs !== null && this.elapsed(now) >= this.limitMs;
  }
}

/** 回答を確定した時点の経過時間が制限時間内か（制限時間ちょうど以降は時間切れ） */
export function isWithinLimit(elapsedMs: number, limitMs: number | null): boolean {
  return limitMs === null || elapsedMs < limitMs;
}

export function isWarning(remainingMs: number): boolean {
  return remainingMs <= WARNING_MS;
}

/** 残り時間を「1:30」の形にする（秒は切り上げ。0:00 になった瞬間が時間切れ） */
export function formatRemaining(remainingMs: number): string {
  const sec = Math.ceil(Math.max(0, remainingMs) / 1000);
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

/** かかった時間を「42秒」「1分05秒」の形にする（秒は四捨五入） */
export function formatElapsed(elapsedMs: number): string {
  const sec = Math.round(Math.max(0, elapsedMs) / 1000);
  if (sec < 60) return `${sec}秒`;
  return `${Math.floor(sec / 60)}分${String(sec % 60).padStart(2, '0')}秒`;
}
