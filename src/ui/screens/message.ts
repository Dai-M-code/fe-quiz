// お知らせ画面（出題できる問題がない、復習する問題がない など）
import { h } from '../dom.ts';
import type { Screen } from '../dom.ts';

export interface MessageAction {
  label: string;
  primary?: boolean;
  onClick(): void;
}

export function messageScreen(title: string, message: string, actions: MessageAction[]): Screen {
  const el = h(
    'section',
    {},
    h('h1', {}, title),
    h('p', { class: 'notice' }, message),
    h(
      'div',
      { class: 'button-stack' },
      actions.map((a) => h('button', { type: 'button', class: a.primary ? 'primary' : undefined, onclick: a.onClick }, a.label)),
    ),
  );
  return { el };
}
