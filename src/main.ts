// アプリの起動と画面の切り替え
import './styles/main.css';
import './styles/effects.css';
import { loadQuestionBank } from './data/loader.ts';
import { currentStreak, isSpeedAnswer } from './domain/effects.ts';
import { isCorrect } from './domain/judge.ts';
import { updateReview } from './domain/review.ts';
import { selectNextQuestion } from './domain/selector.ts';
import { computeStats } from './domain/stats.ts';
import type { AnswerRecord, InProgress, Mode, Question, StudyData, Subject } from './domain/types.ts';
import { clearRecords, loadStudyData, saveStudyData } from './storage/store.ts';
import type { KeyValueStorage } from './storage/store.ts';
import type { Screen } from './ui/dom.ts';
import { celebrate } from './ui/effects/celebrate.ts';
import type { Celebration } from './ui/effects/celebrate.ts';
import { homeScreen } from './ui/screens/home.ts';
import { messageScreen } from './ui/screens/message.ts';
import { questionScreen } from './ui/screens/question.ts';
import { resultScreen } from './ui/screens/result.ts';
import { settingsScreen } from './ui/screens/settings.ts';
import { statsScreen } from './ui/screens/stats.ts';

/** localStorage が使えない環境（プライベートブラウズの一部など）ではメモリに保存する */
function openStorage(): KeyValueStorage {
  try {
    const key = 'fe-quiz:test';
    window.localStorage.setItem(key, '1');
    window.localStorage.removeItem(key);
    return window.localStorage;
  } catch {
    const map = new Map<string, string>();
    return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => void map.set(k, v) };
  }
}

const app = document.getElementById('app') as HTMLElement;
const bank = loadQuestionBank();
const storage = openStorage();
let data: StudyData = loadStudyData(storage);
let current: Screen | null = null;
/** 表示中の正解の演出（画面を切り替えたら消す） */
let celebration: Celebration | null = null;
/** 直前に出題した問題（同じ問題を続けて出さないため） */
let lastQuestionId: string | null = data.records.at(-1)?.questionId ?? null;

function persist(): void {
  saveStudyData(storage, data);
}

function show(screen: Screen): void {
  celebration?.dispose();
  celebration = null;
  current?.dispose?.();
  current = screen;
  app.replaceChildren(screen.el);
  window.scrollTo(0, 0);
}

function findQuestion(id: string): Question | undefined {
  return bank.questions.find((q) => q.id === id);
}

/** 復習対象のうち、出題できる問題 */
function reviewQuestions(): Question[] {
  return data.review.map((e) => findQuestion(e.questionId)).filter((q): q is Question => q !== undefined);
}

function questionCounts(): Record<Subject, number> {
  return {
    A: bank.questions.filter((q) => q.subject === 'A').length,
    B: bank.questions.filter((q) => q.subject === 'B').length,
  };
}

// ---- 画面 ----

function goHome(): void {
  if (data.inProgress) {
    // 解答中の問題を途中でやめた場合は記録に残さない
    data = { ...data, inProgress: null };
    persist();
  }
  show(
    homeScreen({
      configs: bank.configs,
      questionCounts: questionCounts(),
      reviewCount: reviewQuestions().length,
      timerEnabled: data.settings.timerEnabled,
      onStart: (subject) => nextQuestion('normal', subject),
      onReview: () => nextQuestion('review'),
      onStats: showStats,
      onSettings: showSettings,
    }),
  );
}

/** 次の問題を選んで出題する */
function nextQuestion(mode: Mode, subject?: Subject): void {
  const candidates = mode === 'review' ? reviewQuestions() : bank.questions.filter((q) => q.subject === subject);
  const question = selectNextQuestion(candidates, data.records, lastQuestionId);

  if (!question) {
    if (mode === 'review') {
      show(
        messageScreen('復習', '復習する問題はありません。間違えた問題は、ここで復習できるようになります。', [
          { label: '科目A を解く', primary: true, onClick: () => nextQuestion('normal', 'A') },
          { label: 'ホームへ', onClick: goHome },
        ]),
      );
    } else {
      show(messageScreen('お知らせ', '出題できる問題がありません。', [{ label: 'ホームへ', primary: true, onClick: goHome }]));
    }
    return;
  }

  const inProgress: InProgress = { questionId: question.id, mode, elapsedMs: 0, selected: null };
  data = { ...data, inProgress };
  persist();
  showQuestion(question, inProgress, subject);
}

function showQuestion(question: Question, progress: InProgress, subject?: Subject): void {
  const config = bank.configs[question.subject];
  const timeLimitMs = data.settings.timerEnabled ? config.timeLimitSec * 1000 : null;
  const effects = data.settings.effectsEnabled;
  show(
    questionScreen({
      question,
      config,
      mode: progress.mode,
      timeLimitMs,
      initialElapsedMs: progress.elapsedMs,
      initialSelected: progress.selected,
      effects,
      onProgress: (elapsedMs, selected) => {
        data = { ...data, inProgress: { ...progress, elapsedMs, selected } };
        persist();
      },
      onFinish: ({ selected, elapsedMs, timedOut }) => {
        const correct = !timedOut && isCorrect(question, selected);
        const record: AnswerRecord = {
          questionId: question.id,
          subject: question.subject,
          selected: timedOut ? null : selected,
          correct,
          timedOut,
          elapsedMs: Math.round(elapsedMs),
          answeredAt: new Date().toISOString(),
          mode: progress.mode,
        };
        data = {
          ...data,
          records: [...data.records, record],
          review: updateReview(data.review, question.id, correct),
          inProgress: null,
        };
        persist();
        lastQuestionId = question.id;
        show(
          resultScreen({
            question,
            record,
            effects,
            onNext: () => nextQuestion(progress.mode, subject ?? question.subject),
            onHome: goHome,
          }),
        );
        // 正解したら派手に盛り上げる（specs/002-quiz-effects US2）
        if (effects && correct) {
          celebration = celebrate({
            streak: currentStreak(data.records),
            speed: isSpeedAnswer(record.elapsedMs, timeLimitMs),
          });
        }
      },
      onHome: goHome,
    }),
  );
}

function showStats(): void {
  show(
    statsScreen({
      configs: bank.configs,
      stats: computeStats(data.records),
      reviewCount: reviewQuestions().length,
      onClear: () => {
        data = clearRecords(data);
        lastQuestionId = null;
        persist();
        showStats();
      },
      onBack: goHome,
    }),
  );
}

function showSettings(): void {
  show(
    settingsScreen({
      settings: data.settings,
      onChange: (settings) => {
        data = { ...data, settings: { ...data.settings, ...settings } };
        persist();
      },
      onBack: goHome,
    }),
  );
}

// ---- 起動 ----

/** 解答中の問題があれば続きから表示する（FR-016） */
function start(): void {
  const progress = data.inProgress;
  const question = progress ? findQuestion(progress.questionId) : undefined;
  if (progress && question) {
    showQuestion(question, progress, progress.mode === 'normal' ? question.subject : undefined);
  } else {
    goHome();
  }
}

start();
