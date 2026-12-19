// 設定画面（FR-015、specs/002-quiz-effects FR-010）
import type { Settings } from '../../domain/types.ts';
import { h } from '../dom.ts';
import type { Screen } from '../dom.ts';

export interface SettingsProps {
  settings: Settings;
  onChange(settings: Partial<Settings>): void;
  onBack(): void;
}

function toggle(id: string, checked: boolean, label: string, onChange: (checked: boolean) => void): HTMLElement {
  const checkbox = h('input', {
    type: 'checkbox',
    id,
    checked,
    onchange: () => onChange(checkbox.checked),
  });
  return h('label', { class: 'toggle', for: id }, checkbox, label);
}

export function settingsScreen(props: SettingsProps): Screen {
  const el = h(
    'section',
    {},
    h('h1', {}, '設定'),
    h(
      'div',
      { class: 'card' },
      toggle('timer-enabled', props.settings.timerEnabled, '制限時間あり（時間切れは不正解）', (v) =>
        props.onChange({ timerEnabled: v }),
      ),
      h('p', { class: 'muted' }, '制限時間は実際の試験の1問あたりの時間です（科目A 90秒、科目B 5分）。'),
    ),
    h(
      'div',
      { class: 'card' },
      toggle('effects-enabled', props.settings.effectsEnabled, '演出あり（焦らし・正解のエフェクト）', (v) =>
        props.onChange({ effectsEnabled: v }),
      ),
      h(
        'p',
        { class: 'muted' },
        '残り時間が減るたびに画面が焦らし、正解すると派手に盛り上がります。端末で「動きを減らす」を設定している場合は控えめになります。',
      ),
    ),
    h('div', { class: 'button-stack' }, h('button', { type: 'button', class: 'primary', onclick: props.onBack }, 'ホームへ')),
  );
  return { el };
}
