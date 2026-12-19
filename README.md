# 基本情報 1問クイズ

基本情報技術者試験の問題を、スマホで隙間時間に1問ずつ解けるクイズアプリです。

- 1問解くごとに、正解・不正解と解説をすぐに表示します
- 実際の試験に合わせた制限時間（科目A: 1問90秒、科目B: 1問5分）があります（設定でなしにもできます）
- 間違えた問題は「復習」で、2回続けて正解するまで出題されます
- 学習記録は、使っている端末のブラウザの中だけに保存します

仕様と設計は [specs/001-fe-quiz-app/](specs/001-fe-quiz-app/) にあります。

## 開発の始め方

Node.js が必要です。

```powershell
npm install        # 初回のみ
npm run dev        # 開発用サーバーを起動（パソコンのブラウザで確認）
npm run dev -- --host  # 同じ Wi-Fi のスマホからも確認する場合
```

## コマンド

| コマンド | 内容 |
|---|---|
| `npm test` | 自動テスト（正答判定・採点・出題選択・復習・制限時間・保存・問題データ） |
| `npm run validate:data` | 問題データの不備をチェック |
| `npm run typecheck` | 型チェック |
| `npm run build` | 公開用のファイルを `dist/` に作る |

## 問題の追加

問題は `data/questions/subject-a.json`（科目A）と `data/questions/subject-b.json`（科目B）にあります。
書き方とチェックのルールは [contracts/question-data.md](specs/001-fe-quiz-app/contracts/question-data.md) を参照してください。
追加したら `npm run validate:data` で不備がないことを確認します。

IPA の過去問題を登録する場合は、事前に IPA の利用条件を確認し、出典を必ず記録してください。
