// 学習記録の画面（FR-019, FR-022）
import type { SubjectStats } from '../../domain/stats.ts';
import type { ExamConfig, Subject } from '../../domain/types.ts';
import { h } from '../dom.ts';
import type { Screen } from '../dom.ts';

export interface StatsProps {
  configs: Record<Subject, ExamConfig>;
  stats: Record<Subject, SubjectStats>;
  reviewCount: number;
  onClear(): void;
  onBack(): void;
}

export function statsScreen(props: StatsProps): Screen {
  const row = (s: SubjectStats) =>
    h(
      'tr',
      {},
      h('th', { scope: 'row' }, props.configs[s.subject].name),
      h('td', { class: 'num' }, `${s.answered}問`),
      h('td', { class: 'num' }, `${s.correct}問`),
      h('td', { class: 'num' }, s.rate === null ? '—' : `${s.rate}%`),
    );

  const el = h(
    'section',
    {},
    h('h1', {}, '学習記録'),
    h(
      'div',
      { class: 'card' },
      h(
        'table',
        { class: 'stats-table' },
        h(
          'thead',
          {},
          h('tr', {}, h('th', {}, '科目'), h('th', {}, '解答数'), h('th', {}, '正解'), h('th', {}, '正答率')),
        ),
        h('tbody', {}, row(props.stats.A), row(props.stats.B)),
      ),
    ),
    h('p', {}, `復習の対象: ${props.reviewCount}問`),
    h('p', { class: 'muted' }, '記録はこの端末のブラウザの中だけに保存されます。'),
    h(
      'div',
      { class: 'button-stack' },
      h('button', { type: 'button', class: 'primary', onclick: props.onBack }, 'ホームへ'),
      h(
        'button',
        {
          type: 'button',
          onclick: () => {
            if (window.confirm('解答の記録と復習の対象をすべて消去します。元に戻せません。よろしいですか？')) {
              props.onClear();
            }
          },
        },
        '学習記録を消去',
      ),
    ),
  );
  return { el };
}
