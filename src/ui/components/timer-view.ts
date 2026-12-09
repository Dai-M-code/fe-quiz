// 残り時間の表示（contracts/ui-screens.md「残り時間の表示」）
import { formatRemaining, isWarning } from '../../domain/timer.ts';
import { h } from '../dom.ts';

export interface TimerView {
  el: HTMLElement;
  update(remainingMs: number): void;
}

export function createTimerView(): TimerView {
  const el = h('span', { class: 'timer', role: 'timer' });
  return {
    el,
    update(remainingMs) {
      const warning = isWarning(remainingMs);
      el.classList.toggle('warning', warning);
      // 色だけに頼らず、記号でも残りわずかであることを示す
      el.textContent = `${warning ? '⚠ ' : ''}残り ${formatRemaining(remainingMs)}`;
    },
  };
}
