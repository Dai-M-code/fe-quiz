# Contract: 問題データの書式

問題データを追加・修正する人のための約束ごと。項目の意味は [data-model.md](../data-model.md) を参照。

## ファイル

| ファイル | 内容 |
|---|---|
| `data/exam-config.json` | 科目ごとの制限時間など |
| `data/questions/subject-a.json` | 科目Aの問題の配列 |
| `data/questions/subject-b.json` | 科目Bの問題の配列 |
| `public/images/questions/<問題ID>-<番号>.png` | 問題・解説で使う図 |

## 例（科目A・1問）

```json
{
  "id": "A-SAMPLE-001",
  "subject": "A",
  "field": "テクノロジ系",
  "body": [
    { "type": "text", "text": "2進数 1011 を10進数で表したものはどれか。" }
  ],
  "choices": [
    { "label": "ア", "content": [{ "type": "text", "text": "9" }] },
    { "label": "イ", "content": [{ "type": "text", "text": "10" }] },
    { "label": "ウ", "content": [{ "type": "text", "text": "11" }] },
    { "label": "エ", "content": [{ "type": "text", "text": "13" }] }
  ],
  "answer": "ウ",
  "explanation": [
    { "type": "text", "text": "1011 = 1×8 + 0×4 + 1×2 + 1×1 = 11 です。" }
  ],
  "explanationAuthor": "self",
  "source": { "type": "original", "label": "自作" },
  "verified": true
}
```

## 科目Bのプログラムの書き方

字下げは半角スペースで、行ごとに配列の1要素にする。

```json
{
  "type": "code",
  "lines": [
    "○整数型: sum(整数型の配列: values)",
    "  整数型: total ← 0",
    "  for (i を 1 から values の要素数 まで 1 ずつ増やす)",
    "    total ← total + values[i]",
    "  endfor",
    "  return total"
  ]
}
```

## 検証ルール（`npm run validate:data` とテストで検査）

1. 必須項目がすべてある
2. `id` が全ファイルを通して重複していない
3. `answer` が `choices` の `label` のどれかと一致する
4. 科目Aの選択肢はちょうど4つ、科目Bは2つ以上。`label` は重複しない
5. `source.label` が空でない
6. `image` ブロックの `alt` が空でなく、`src` のファイルが存在する
7. `field` が決められた値のどれか

検証に失敗した問題があるとき、コマンドはエラー終了し、問題ID と理由を一覧で表示する。
アプリ実行時にも同じ検証を行い、不備のある問題と `verified: false` の問題は出題しない。

## IPA の問題を登録するときの注意

- `source.type` を `"ipa"` にし、`source.label` に年度・試験名・区分・問番号を書く。
- 正答は IPA 公表の解答と照合してから `verified: true` にする。
- 登録作業を始める前に、IPA の過去問題の使用に関する最新の案内を確認し、必要な表記をここに追記する
  （[research.md](../research.md) R9）。
