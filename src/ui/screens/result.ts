// 結果画面（FR-005, FR-006, FR-013, FR-014）
import { formatElapsed } from '../../domain/timer.ts';
import type { AnswerRecord, Question } from '../../domain/types.ts';
import { renderBlocks } from '../components/blocks.ts';
import { h } from '../dom.ts';
import type { Screen } from '../dom.ts';

export interface ResultProps {
  question: Question;
  record: AnswerRecord;
  /** 不正解・時間切れのときに結果の表示を揺らすか（specs/002-quiz-effects） */
  effects: boolean;
  onNext(): void;
  onHome(): void;
}

export function resultScreen({ question, record, effects, onNext, onHome }: ResultProps): Screen {
  // 正誤は色だけでなく、記号と文字でも示す
  const shake = effects ? ' shake' : '';
  const verdict = record.timedOut
    ? h('div', { class: `verdict wrong${shake}`, role: 'status' }, '⏱ 時間切れ')
    : record.correct
      ? h('div', { class: 'verdict correct', role: 'status' }, '○ 正解')
      : h('div', { class: `verdict wrong${shake}`, role: 'status' }, '× 不正解');

  const correctChoice = question.choices.find((c) => c.label === question.answer);

  const el = h(
    'section',
    {},
    verdict,
    h(
      'dl',
      { class: 'answer-summary' },
      h('dt', {}, '正解'),
      h('dd', {}, question.answer),
      h('dt', {}, 'あなたの回答'),
      h('dd', {}, record.selected ?? '未回答'),
      h('dt', {}, 'かかった時間'),
      h('dd', {}, formatElapsed(record.elapsedMs)),
    ),
    correctChoice
      ? h(
          'div',
          { class: 'card' },
          h('strong', {}, `正解の選択肢（${correctChoice.label}）`),
          renderBlocks(correctChoice.content),
        )
      : null,
    h(
      'div',
      { class: 'card' },
      h('h2', {}, question.explanationAuthor === 'self' ? '解説（自作）' : '解説'),
      renderBlocks(question.explanation),
    ),
    h(
      'details',
      { class: 'card' },
      h('summary', {}, '問題文をもう一度見る'),
      renderBlocks(question.body),
      h(
        'ul',
        {},
        question.choices.map((c) =>
          h('li', {}, h('strong', {}, `${c.label} `), renderBlocks(c.content, 'choice-content')),
        ),
      ),
    ),
    h('p', { class: 'muted' }, `出典: ${question.source.label}`),
    h(
      'div',
      { class: 'button-stack' },
      h('button', { type: 'button', class: 'primary', onclick: onNext }, '次の問題'),
      h('button', { type: 'button', onclick: onHome }, 'ホームへ'),
    ),
  );
  return { el };
}
