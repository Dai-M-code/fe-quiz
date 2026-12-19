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

### IPA の利用条件（2026年12月に確認）

IPA の[試験に関するよくある質問](https://www.ipa.go.jp/shiken/faq.html)・[過去問題](https://www.ipa.go.jp/shiken/mondai-kaiotu/index.html)のページによる。

- 公表された過去問題・公開問題・サンプル問題は、許諾も使用料もなしで使える。ただし IPA は著作権を放棄していない。
- 出典を、年度・試験区分・問番号などで明記する。
- 問題文の一部を改変した場合は、その旨を明記する。

このアプリでの書き方:

- `source.label` の例: `令和5年度 基本情報技術者試験 公開問題 科目B 問1（IPA）`、`基本情報技術者試験 科目B サンプル問題（IPA、2022年公表）問3`
- 図を文章や表に置き換えた、数式の書き方を変えたなどのときは、末尾に `（図を文章に改変）` `（数式の表記を一部改変）` のように付ける。
- 空欄の枠は `［　　　］`、記号付きの空欄は `［ a ］` と書く。
- IPA は解説を公開していないので、解説は自作し、`explanationAuthor` は `"self"` にする。
- 図がないと解けない問題（図の中に答えの手掛かりがあるもの）は、文章で正確に表せないので登録しない。
