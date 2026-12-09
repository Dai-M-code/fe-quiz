// ホーム画面（contracts/ui-screens.md）
import type { ExamConfig, Subject } from '../../domain/types.ts';
import { h } from '../dom.ts';
import type { Screen } from '../dom.ts';

export interface HomeProps {
  configs: Record<Subject, ExamConfig>;
  /** 科目ごとの出題できる問題数 */
  questionCounts: Record<Subject, number>;
  reviewCount: number;
  timerEnabled: boolean;
  onStart(subject: Subject): void;
  onReview(): void;
  onStats(): void;
  onSettings(): void;
}

function timeLabel(config: ExamConfig, timerEnabled: boolean): string {
  if (!timerEnabled) return '制限時間なし';
  const sec = config.timeLimitSec;
  return sec % 60 === 0 ? `1問 ${sec / 60}分` : `1問 ${sec}秒`;
}

export function homeScreen(props: HomeProps): Screen {
  const subjectButton = (subject: Subject, primary: boolean) => {
    const config = props.configs[subject];
    const count = props.questionCounts[subject];
    return h(
      'button',
      {
        type: 'button',
        class: primary ? 'primary' : undefined,
        disabled: count === 0,
        onclick: () => props.onStart(subject),
      },
      `${config.name} を解く`,
      h('br'),
      h('small', {}, count === 0 ? '問題を準備中です' : `${timeLabel(config, props.timerEnabled)}・${count}問から出題`),
    );
  };

  const el = h(
    'section',
    {},
    h('h1', {}, '基本情報 1問クイズ'),
    h('p', { class: 'muted' }, '隙間時間に1問ずつ。解いたらすぐに正解と解説を確認できます。'),
    h(
      'div',
      { class: 'button-stack' },
      subjectButton('A', true),
      subjectButton('B', false),
      h('button', { type: 'button', onclick: props.onReview }, `間違えた問題を復習（${props.reviewCount}問）`),
    ),
    h(
      'div',
      { class: 'button-stack' },
      h('button', { type: 'button', onclick: props.onStats }, '学習記録'),
      h('button', { type: 'button', onclick: props.onSettings }, '設定'),
    ),
  );
  return { el };
}
