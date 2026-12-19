// 問題画面（FR-002〜004, FR-010〜013, FR-016）
import { QuestionTimer, isWithinLimit } from '../../domain/timer.ts';
import type { ExamConfig, Mode, Question } from '../../domain/types.ts';
import { renderBlocks } from '../components/blocks.ts';
import { createChoiceList } from '../components/choice-list.ts';
import { createTimerView } from '../components/timer-view.ts';
import { h } from '../dom.ts';
import type { Screen } from '../dom.ts';
import { createPressure } from '../effects/pressure.ts';
import type { Pressure } from '../effects/pressure.ts';

export interface QuestionProps {
  question: Question;
  config: ExamConfig;
  mode: Mode;
  /** 制限時間（ミリ秒）。null は制限時間なし */
  timeLimitMs: number | null;
  /** それまでに経過していた時間（続きから解くとき） */
  initialElapsedMs: number;
  initialSelected: string | null;
  /** 焦らし演出を出すか（specs/002-quiz-effects） */
  effects: boolean;
  /** 選択や一時停止のたびに呼ばれる（続きから解けるように保存する） */
  onProgress(elapsedMs: number, selected: string | null): void;
  /** 回答を確定したとき・時間切れになったときに1回だけ呼ばれる */
  onFinish(result: { selected: string | null; elapsedMs: number; timedOut: boolean }): void;
  onHome(): void;
}

const now = () => performance.now();

export function questionScreen(props: QuestionProps): Screen {
  const { question, config } = props;
  const timer = new QuestionTimer(props.timeLimitMs, props.initialElapsedMs);
  let selected = props.initialSelected;
  let finished = false;

  const timerView = createTimerView();
  // 制限時間ありで演出オンのときだけ焦らす
  const pressure: Pressure | null =
    props.effects && props.timeLimitMs !== null ? createPressure(props.timeLimitMs, timerView.el) : null;

  const answerButton = h(
    'button',
    { type: 'button', class: 'primary', disabled: selected === null, onclick: () => submit() },
    '回答する',
  );

  const choiceList = createChoiceList(question.choices, selected, (label) => {
    selected = label;
    answerButton.disabled = false;
    props.onProgress(timer.elapsed(now()), selected);
  });

  const finish = (result: { selected: string | null; elapsedMs: number; timedOut: boolean }) => {
    if (finished) return;
    finished = true;
    timer.pause(now());
    pressure?.dispose();
    choiceList.disable();
    answerButton.disabled = true;
    props.onFinish(result);
  };

  const timeout = () => {
    finish({ selected: null, elapsedMs: props.timeLimitMs ?? timer.elapsed(now()), timedOut: true });
  };

  // 回答確定: 確定した時点の経過時間が制限時間内なら有効（research.md R5）
  const submit = () => {
    if (selected === null) return;
    const elapsedMs = timer.elapsed(now());
    if (isWithinLimit(elapsedMs, props.timeLimitMs)) {
      finish({ selected, elapsedMs, timedOut: false });
    } else {
      timeout();
    }
  };

  const tick = () => {
    if (finished) return;
    const remaining = timer.remaining(now());
    if (remaining !== null) {
      timerView.update(remaining);
      pressure?.update(remaining);
    }
    if (timer.isTimedOut(now())) timeout();
  };

  // アプリから離れたら一時停止し、戻ったら再開する（FR-016）
  const onVisibilityChange = () => {
    if (finished) return;
    if (document.visibilityState === 'hidden') {
      timer.pause(now());
      props.onProgress(timer.elapsed(now()), selected);
    } else {
      timer.start(now());
      tick();
    }
  };
  const onPageHide = () => {
    if (!finished) props.onProgress(timer.elapsed(now()), selected);
  };

  const modeLabel = props.mode === 'review' ? '復習・' : '';
  const el = h(
    'section',
    {},
    h(
      'div',
      { class: 'question-header' },
      h('strong', {}, `${modeLabel}${config.name}・${question.field}`),
      props.timeLimitMs !== null ? timerView.el : null,
    ),
    h('p', { class: 'muted' }, `出典: ${question.source.label}`),
    h('div', { class: 'card' }, renderBlocks(question.body)),
    choiceList.el,
    h('div', { class: 'button-stack' }, answerButton),
    h('button', { type: 'button', class: 'link-button', onclick: props.onHome }, '← ホームへ戻る'),
  );

  timer.start(now());
  tick();
  const interval = window.setInterval(tick, 200);
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', onPageHide);

  return {
    el,
    dispose() {
      window.clearInterval(interval);
      pressure?.dispose();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
    },
  };
}
