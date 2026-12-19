# Contract: 学習データの保存形式

端末内（ブラウザの localStorage）に保存する学習データの形。項目の意味は [data-model.md](../data-model.md) を参照。

## キー

`fe-quiz:v1`

## 値（JSON）

```json
{
  "version": 1,
  "records": [
    {
      "questionId": "A-SAMPLE-001",
      "subject": "A",
      "selected": "ウ",
      "correct": true,
      "timedOut": false,
      "elapsedMs": 42150,
      "answeredAt": "2026-12-09T08:15:30.000Z",
      "mode": "normal"
    }
  ],
  "review": [
    { "questionId": "A-SAMPLE-002", "streak": 0 }
  ],
  "inProgress": null,
  "settings": { "timerEnabled": true, "effectsEnabled": true }
}
```

`settings.effectsEnabled` は 002-quiz-effects で追加した項目。これがない古いデータは `true` として読み込む。

## 約束ごと

- 回答を確定したとき・時間切れになったとき・画面が隠れたときに保存する。
- 読み込んだ値が壊れている（JSON として読めない・`version` が違う）場合は、アプリを止めずに
  空の学習データで始め、壊れた値は `fe-quiz:v1:broken` に退避する。
- 将来、形を変えるときは `version` を上げ、古い形から変換する処理を用意する。
- 「学習記録を消去」（FR-022）は、確認のあと `records`・`review`・`inProgress` を空にする。設定は残す。
- このデータを外部に送信しない。
