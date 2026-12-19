// 画面の要素を作るための小さな補助関数

export type Child = Node | string | null | undefined | false;
type AttrValue = string | number | boolean | undefined | ((ev: Event) => void);

/**
 * 要素を作る。
 * - `class` は className に設定する
 * - `on〜` は イベントリスナーとして登録する（例: onclick）
 * - true は属性名だけ付け、false / undefined は付けない
 */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, AttrValue> = {},
  ...children: (Child | Child[])[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === false) continue;
    if (typeof value === 'function') {
      el.addEventListener(key.slice(2), value);
    } else if (key === 'class') {
      el.className = String(value);
    } else {
      el.setAttribute(key, value === true ? '' : String(value));
    }
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child);
  }
  return el;
}

/** 画面1つ分。dispose は画面を離れるときに呼ばれる（タイマーの停止など） */
export interface Screen {
  el: HTMLElement;
  dispose?: () => void;
}
