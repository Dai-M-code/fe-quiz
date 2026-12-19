# Tasks: 焦らし演出と正解の演出

**Input**: [spec.md](./spec.md), [plan.md](./plan.md)

## Phase 1: Foundational

- [X] T001 `tests/unit/effects.test.ts` に、段階の判定（通常/緊張/危険）・連続正解数・スピード正解・紙吹雪の量のテストを書く
- [X] T002 `src/domain/effects.ts` に上記を実装する
- [X] T003 `src/domain/types.ts` の Settings に `effectsEnabled` を追加し、`src/storage/store.ts` で古いデータに初期値（true）を補う。`tests/unit/store.test.ts` にテストを追加する
- [X] T004 [P] `src/styles/effects.css` に演出用のスタイル（時間バー・ふちの脈動・カウントダウン・正解の演出・揺れ）を作り、「動きを減らす」設定のときは動きを止める

## Phase 2: User Story 1 - 焦らし演出 (P1)

- [X] T005 [US1] `src/ui/effects/pressure.ts` に焦らし演出を実装する（時間バー、1秒ごとの演出、残り5秒以下のカウントダウン、ふちの脈動。問題文・選択肢は動かさない）
- [X] T006 [US1] `src/ui/screens/question.ts` に焦らし演出を組み込む（制限時間なし・演出オフのときは出さない）

## Phase 3: User Story 2 - 正解の演出 (P1)

- [X] T007 [US2] `src/ui/effects/celebrate.ts` に正解の演出を実装する（文字・紙吹雪・光の筋・画面の揺れ・連続正解/スピード正解の表示、約2秒で自動終了、タップで終了）
- [X] T008 [US2] `src/main.ts` で正解時に演出を呼び、画面の切り替え時に演出を消す
- [X] T009 [US2] `src/ui/screens/result.ts` で不正解・時間切れのときに結果の表示を短く揺らす

## Phase 4: User Story 3 - 演出のオン/オフ (P2)

- [X] T010 [US3] `src/ui/screens/settings.ts` に演出の オン/オフ を追加する

## Phase 5: Polish

- [X] T011 `npm run typecheck`・`npm test`・`npm run validate:data`・`npm run build` が成功することを確認する
- [ ] T012 スマホ実機で演出の強さを確認する（利用者）
