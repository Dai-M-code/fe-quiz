// 問題データの検証コマンド（npm run validate:data）
// 不備があれば問題IDと理由を一覧表示して終了コード 1 で終わる。
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validateQuestions } from '../src/data/validate.ts';

const root = join(import.meta.dirname, '..');
const files = ['data/questions/subject-a.json', 'data/questions/subject-b.json'];

const raw: unknown[] = [];
let failed = false;

for (const file of files) {
  try {
    const parsed: unknown = JSON.parse(readFileSync(join(root, file), 'utf8'));
    if (!Array.isArray(parsed)) {
      console.error(`✗ ${file}: 問題の配列になっていません`);
      failed = true;
      continue;
    }
    raw.push(...parsed);
  } catch (e) {
    console.error(`✗ ${file}: 読み込めません（${(e as Error).message}）`);
    failed = true;
  }
}

const { valid, errors } = validateQuestions(raw, {
  imageExists: (src) => existsSync(join(root, 'public', src)),
});

if (errors.length > 0) {
  console.error(`✗ 問題データに ${errors.length} 件の不備があります:`);
  for (const e of errors) console.error(`  - [${e.questionId}] ${e.message}`);
  failed = true;
}

for (const subject of ['A', 'B'] as const) {
  const all = valid.filter((q) => q.subject === subject);
  const usable = all.filter((q) => q.verified);
  console.log(`科目${subject}: 出題できる問題 ${usable.length} 問（正答未確認 ${all.length - usable.length} 問）`);
}

if (failed) process.exit(1);
console.log('✓ 問題データに不備はありません');
