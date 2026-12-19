// 正解の演出（specs/002-quiz-effects US2）
// 「正解！」の文字・紙吹雪・光の筋・画面の揺れ。約2秒で自動で消え、タップでも消える。
import { confettiCount } from '../../domain/effects.ts';
import { h } from '../dom.ts';
import { animate, prefersReducedMotion } from './motion.ts';

export interface CelebrateOptions {
  /** 連続正解数（今回の正解を含む） */
  streak: number;
  /** スピード正解か */
  speed: boolean;
}

export interface Celebration {
  dispose(): void;
}

const DURATION_MS = 2000;
const COLORS = ['#ff3b3b', '#ffb700', '#ffe066', '#3bd16f', '#2fa8ff', '#b45cff', '#ff6fd8', '#ffffff'];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  spin: number;
  color: string;
  wobble: number;
}

/** 紙吹雪を canvas に描く。止めるための関数を返す */
function startConfetti(canvas: HTMLCanvasElement, count: number): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.scale(dpr, dpr);

  const particles: Particle[] = [];
  const add = (x: number, y: number, angleMin: number, angleMax: number, speedMin: number, speedMax: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const angle = angleMin + Math.random() * (angleMax - angleMin);
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        w: 6 + Math.random() * 8,
        h: 4 + Math.random() * 6,
        angle: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        wobble: Math.random() * Math.PI * 2,
      });
    }
  };

  // 中央で爆発 ＋ 左右下からの打ち上げ
  const center = Math.round(count * 0.5);
  const side = Math.round((count - center) / 2);
  add(width / 2, height * 0.38, 0, Math.PI * 2, 4, 15, center);
  add(0, height, -Math.PI / 2.2, -Math.PI / 5, 12, 22, side);
  add(width, height, -Math.PI + Math.PI / 5, -Math.PI + Math.PI / 2.2, 12, 22, side);

  let frame = 0;
  let running = true;
  const draw = () => {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      p.vy += 0.32; // 重力
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.wobble += 0.15;
      p.x += p.vx + Math.sin(p.wobble) * 0.8;
      p.y += p.vy;
      p.angle += p.spin;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      // ひらひらと裏返る様子を、縦の大きさの伸び縮みで表す
      ctx.scale(1, Math.cos(p.wobble));
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);

  return () => {
    running = false;
    cancelAnimationFrame(frame);
  };
}

export function celebrate({ streak, speed }: CelebrateOptions): Celebration {
  const reduce = prefersReducedMotion();
  const badges = [streak >= 2 ? `${streak}連続正解！` : null, speed ? 'スピード正解！' : null].filter(
    (b): b is string => b !== null,
  );

  const canvas = h('canvas', { class: 'celebrate-canvas' });
  const overlay = h(
    'div',
    { class: `celebrate${streak >= 3 ? ' mega' : ''}`, role: 'status', 'aria-live': 'polite' },
    h('div', { class: 'celebrate-rays', 'aria-hidden': 'true' }),
    canvas,
    h('div', { class: 'celebrate-flash', 'aria-hidden': 'true' }),
    h(
      'div',
      { class: 'celebrate-center' },
      h('div', { class: 'celebrate-text' }, '正解！'),
      badges.length > 0 ? h('div', { class: 'celebrate-badges' }, badges.map((b) => h('span', { class: 'celebrate-badge' }, b))) : null,
    ),
    h('div', { class: 'celebrate-hint' }, 'タップで閉じる'),
  );
  document.body.append(overlay);

  const stopConfetti = reduce ? () => {} : startConfetti(canvas, confettiCount(streak));

  // 画面全体を揺らす
  if (!reduce) {
    animate(
      document.getElementById('app'),
      [
        { transform: 'translate(0, 0) rotate(0)' },
        { transform: 'translate(-12px, 6px) rotate(-1.5deg)' },
        { transform: 'translate(10px, -8px) rotate(1.5deg)' },
        { transform: 'translate(-8px, 4px) rotate(-1deg)' },
        { transform: 'translate(6px, -2px) rotate(0.5deg)' },
        { transform: 'translate(0, 0) rotate(0)' },
      ],
      { duration: 550, easing: 'ease-out' },
    );
  }

  let disposed = false;
  let leaveTimer = 0;
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    window.clearTimeout(autoTimer);
    window.clearTimeout(leaveTimer);
    stopConfetti();
    overlay.remove();
  };

  // 約2秒でふわっと消える（FR-006）
  const autoTimer = window.setTimeout(() => {
    overlay.classList.add('leaving');
    leaveTimer = window.setTimeout(dispose, 300);
  }, DURATION_MS - 300);

  overlay.addEventListener('click', dispose);

  return { dispose };
}
