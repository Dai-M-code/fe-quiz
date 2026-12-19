// 端末の「動きを減らす」設定（FR-011）
export function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Web Animations API が使えるときだけアニメーションする */
export function animate(el: Element | null, keyframes: Keyframe[], options: KeyframeAnimationOptions): void {
  if (el && typeof el.animate === 'function') el.animate(keyframes, options);
}
