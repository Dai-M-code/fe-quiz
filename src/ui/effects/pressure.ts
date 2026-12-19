// 焦らし演出（specs/002-quiz-effects US1）
// 残り時間の表示が1秒変わるたびに、段階に応じた演出をする。問題文・選択肢は動かさない。
import { countdownNumber, pressureLevel, timeBarHue } from '../../domain/effects.ts';
import type { PressureLevel } from '../../domain/effects.ts';
import { h } from '../dom.ts';
import { animate, prefersReducedMotion } from './motion.ts';

export interface Pressure {
  update(remainingMs: number): void;
  dispose(): void;
}

const VIGNETTE_COLOR: Record<PressureLevel, string> = {
  calm: 'rgba(255, 200, 0, 0.6)',
  tense: 'rgba(255, 140, 0, 0.8)',
  panic: 'rgba(230, 30, 30, 0.95)',
};

/**
 * @param limitMs 制限時間（ミリ秒）
 * @param timerEl 残り時間の表示（弾ませる・揺らす対象）
 */
export function createPressure(limitMs: number, timerEl: HTMLElement): Pressure {
  const reduce = prefersReducedMotion();
  const fill = h('div', { class: 'time-bar-fill' });
  const bar = h('div', { class: 'time-bar', 'aria-hidden': 'true' }, fill);
  const vignette = h('div', { class: 'pressure-vignette', 'aria-hidden': 'true' });
  const countdown = h('div', { class: 'pressure-countdown', 'aria-hidden': 'true' });
  document.body.append(bar, vignette, countdown);

  let lastSecond: number | null = null;

  const pulseVignette = (level: PressureLevel, peak: number, duration: number) => {
    vignette.style.setProperty('--vignette-color', VIGNETTE_COLOR[level]);
    animate(vignette, [{ opacity: 0 }, { opacity: peak, offset: 0.25 }, { opacity: 0 }], { duration, easing: 'ease-out' });
  };

  const tick = (level: PressureLevel, remainingMs: number) => {
    if (reduce) return;
    switch (level) {
      case 'calm':
        animate(timerEl, [{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], {
          duration: 260,
          easing: 'ease-out',
        });
        break;
      case 'tense':
        animate(
          timerEl,
          [{ transform: 'scale(1)' }, { transform: 'scale(1.4) rotate(-4deg)' }, { transform: 'scale(1)' }],
          { duration: 320, easing: 'ease-out' },
        );
        pulseVignette(level, 0.35, 600);
        break;
      case 'panic':
        animate(
          timerEl,
          [
            { transform: 'scale(1.6) translateX(0)' },
            { transform: 'scale(1.5) translateX(-6px) rotate(-6deg)' },
            { transform: 'scale(1.5) translateX(6px) rotate(6deg)' },
            { transform: 'scale(1.4) translateX(-4px)' },
            { transform: 'scale(1) translateX(0)' },
          ],
          { duration: 450, easing: 'ease-out' },
        );
        // 1秒に1回だけ脈打つ（点滅は1秒に3回以下。FR-012）
        pulseVignette(level, 0.85, 700);
        animate(bar, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(2.5)' }, { transform: 'scaleY(1)' }], {
          duration: 400,
        });
        break;
    }

    const n = countdownNumber(remainingMs);
    if (n !== null) {
      countdown.textContent = String(n);
      animate(
        countdown,
        [
          { opacity: 0.55, transform: 'scale(0.4)' },
          { opacity: 0.35, transform: 'scale(1.1)', offset: 0.4 },
          { opacity: 0, transform: 'scale(1.7)' },
        ],
        { duration: 900, easing: 'ease-out' },
      );
    }
  };

  return {
    update(remainingMs) {
      const level = pressureLevel(remainingMs, limitMs);
      fill.style.width = `${(Math.max(0, remainingMs) / limitMs) * 100}%`;
      fill.style.backgroundColor = `hsl(${timeBarHue(remainingMs, limitMs)}, 80%, 45%)`;
      document.body.classList.toggle('pressure-panic', level === 'panic');

      const second = Math.ceil(remainingMs / 1000);
      if (lastSecond !== null && second !== lastSecond && remainingMs > 0) tick(level, remainingMs);
      lastSecond = second;
    },
    dispose() {
      bar.remove();
      vignette.remove();
      countdown.remove();
      document.body.classList.remove('pressure-panic');
    },
  };
}
