// 問題文・選択肢・解説のブロックを表示する（data-model.md Block）
import type { Block } from '../../domain/types.ts';
import { h } from '../dom.ts';

function renderBlock(block: Block): HTMLElement {
  switch (block.type) {
    case 'text':
      return h('p', { class: 'block-text' }, block.text);
    case 'image':
      // タップで画像だけを開き、ブラウザの拡大機能で細部を読めるようにする（FR-008）
      return h(
        'figure',
        { class: 'block-image' },
        h(
          'a',
          { href: block.src, target: '_blank', rel: 'noopener' },
          h('img', { src: block.src, alt: block.alt, loading: 'lazy' }),
        ),
        h('figcaption', {}, 'タップで拡大'),
      );
    case 'code':
      // 擬似言語のプログラム: 行番号付き、字下げを保持（FR-024）
      return h(
        'div',
        { class: 'block-code', role: 'region', 'aria-label': 'プログラム' },
        h(
          'div',
          { class: 'code-inner' },
          block.lines.map((line, i) =>
            h('div', { class: 'code-line' }, h('span', { class: 'code-ln', 'aria-hidden': 'true' }, String(i + 1)), h('span', { class: 'code-src' }, line || ' ')),
          ),
        ),
      );
    case 'table':
      return h(
        'div',
        { class: 'block-table' },
        h(
          'table',
          {},
          h('thead', {}, h('tr', {}, block.header.map((c) => h('th', {}, c)))),
          h('tbody', {}, block.rows.map((row) => h('tr', {}, row.map((c) => h('td', {}, c))))),
        ),
      );
  }
}

export function renderBlocks(blocks: Block[], className = 'blocks'): HTMLElement {
  return h('div', { class: className }, blocks.map(renderBlock));
}
