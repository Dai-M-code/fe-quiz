// 設定画面（FR-015）
import type { Settings } from '../../domain/types.ts';
import { h } from '../dom.ts';
import type { Screen } from '../dom.ts';

export interface SettingsProps {
  settings: Settings;
  onChange(settings: Settings): void;
  onBack(): void;
}

export function settingsScreen(props: SettingsProps): Screen {
  const checkbox = h('input', {
    type: 'checkbox',
    id: 'timer-enabled',
    checked: props.settings.timerEnabled,
    onchange: () => props.onChange({ ...props.settings, timerEnabled: checkbox.checked }),
  });

  const el = h(
    'section',
    {},
    h('h1', {}, '設定'),
    h(
      'div',
      { class: 'card' },
      h('label', { class: 'toggle', for: 'timer-enabled' }, checkbox, '制限時間あり（時間切れは不正解）'),
      h('p', { class: 'muted' }, '制限時間は実際の試験の1問あたりの時間です（科目A 90秒、科目B 5分）。'),
    ),
    h('div', { class: 'button-stack' }, h('button', { type: 'button', class: 'primary', onclick: props.onBack }, 'ホームへ')),
  );
  return { el };
}
