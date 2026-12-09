// 選択肢の一覧。選び直しができ、選択中の選択肢が分かる（FR-004）
import type { Choice } from '../../domain/types.ts';
import { h } from '../dom.ts';
import { renderBlocks } from './blocks.ts';

export interface ChoiceList {
  el: HTMLElement;
  /** 操作できないようにする（回答確定後など） */
  disable(): void;
}

export function createChoiceList(
  choices: Choice[],
  selected: string | null,
  onSelect: (label: string) => void,
): ChoiceList {
  const buttons: HTMLButtonElement[] = [];

  const update = (current: string | null) => {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.label === current));
  };

  const el = h(
    'ul',
    { class: 'choices', 'aria-label': '選択肢' },
    choices.map((choice) => {
      const button = h(
        'button',
        {
          type: 'button',
          class: 'choice',
          'data-label': choice.label,
          'aria-pressed': 'false',
          onclick: () => {
            update(choice.label);
            onSelect(choice.label);
          },
        },
        h('span', { class: 'choice-label' }, choice.label),
        renderBlocks(choice.content, 'choice-content'),
      );
      buttons.push(button);
      return h('li', {}, button);
    }),
  );

  update(selected);

  return {
    el,
    disable: () => buttons.forEach((b) => (b.disabled = true)),
  };
}
