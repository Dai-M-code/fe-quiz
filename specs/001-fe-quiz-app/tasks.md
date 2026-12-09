---

description: "基本情報 1問クイズ の実装タスク"
---

# Tasks: 基本情報 1問クイズ（スマホで隙間時間学習）

**Input**: Design documents from `/specs/001-fe-quiz-app/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Constitution 原則 III により、正答判定・採点・出題選択・復習・制限時間・学習記録の保存/読込・
問題データの検証にはテストが必須。画面のテストは任意のため作らず、quickstart.md で手動確認する。

**Organization**: ユーザーストーリーごとにフェーズを分け、それぞれ単独で動く状態にする。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 並行して進められる（別ファイルで、未完了のタスクに依存しない）
- **[Story]**: 対応するユーザーストーリー（US1〜US4）

## Path Conventions

単一のフロントエンドプロジェクト。`src/`・`tests/`・`data/` はリポジトリ直下（plan.md の Project Structure）。

---

## Phase 1: Setup

**Purpose**: プロジェクトの初期化

- [X] T001 `package.json` を作成する（`"type": "module"`、devDependencies: vite・typescript・vitest、scripts: `dev`・`build`・`preview`・`test`・`typecheck`・`validate:data`（`node scripts/validate-data.ts`））
- [X] T002 [P] `tsconfig.json` を作成する（strict、`noEmit`、`allowImportingTsExtensions`、`erasableSyntaxOnly`、`verbatimModuleSyntax`、DOM 型）。Node.js がそのまま実行できるよう、import には `.ts` 拡張子を付ける方針とする
- [X] T003 [P] `vite.config.ts` を作成する（`base: './'`、Vitest の設定: `tests/**/*.test.ts`）
- [X] T004 [P] `.gitignore` に `node_modules/`・`dist/` を追加する
- [X] T005 `npm install` を実行して依存パッケージを入れる

---

## Phase 2: Foundational

**Purpose**: すべてのユーザーストーリーが使う土台

**⚠️ CRITICAL**: これが終わるまでユーザーストーリーに着手しない

- [X] T006 `src/domain/types.ts` に型を定義する: data-model.md の ExamConfig（`ExamConfig.subject`・`ExamConfig.timeLimitSec`）、Question（`Question.id`・`Question.subject`・`Question.field`・`Question.body`・`Question.choices`・`Question.answer`・`Question.explanation`・`Question.explanationAuthor`・`Question.source`・`Question.verified`）、Choice（`Choice.label`・`Choice.content`）、Source（`Source.type`・`Source.label`）、Block（`text`/`image`/`code`/`table`）、AnswerRecord、ReviewEntry、InProgress、Settings
- [X] T007 [P] `data/exam-config.json` を作成する（data-model.md `ExamConfig.timeLimitSec`: A=90、B=300、`ExamConfig.source` に IPA 公表値を記載）
- [X] T008 [P] `tests/unit/validate.test.ts` に問題データ検証のテストを書く（contracts/question-data.md の検証ルール 1〜7 のそれぞれについて、正常例と違反例）
- [X] T009 `src/data/validate.ts` に問題データの検証を実装する（data-model.md の `Question.id` 重複なし、`Question.answer` が `Choice.label` に含まれる、`Question.choices` の数（A=4・B≥2）と `Choice.label` の重複なし、`Question.field` の許可値、`Source.label` 必須、image の `alt` 必須）。結果は「問題ID＋理由」の一覧で返す。画像ファイルの存在確認は、ファイル一覧を引数で受け取る形にする
- [X] T010 `scripts/validate-data.ts` を作成する（`data/` の JSON と `public/images/questions/` を読み、T009 で検証。エラーがあれば一覧を表示して終了コード1、なければ科目別の出題可能数を表示）
- [X] T011 [P] `tests/data/questions.test.ts` に、実際の問題データが検証をすべて通ることのテストを書く
- [X] T012 `src/data/loader.ts` に問題データの読み込みを実装する（JSON を import し、検証エラーの問題と `Question.verified` が false の問題を除外。FR-026）
- [X] T013 [P] `tests/unit/store.test.ts` に学習データ保存のテストを書く（保存→読込で同じ値、初回は空データ、壊れた値は空データで始めて `fe-quiz:v1:broken` に退避、記録消去で設定は残る）
- [X] T014 `src/storage/store.ts` に学習データの保存・読込を実装する（contracts/storage.md。Storage を引数で受け取りテスト可能にする）
- [X] T015 [P] `src/ui/dom.ts` に要素作成の小さな補助関数を作る（`h(tag, attrs, children)` など）
- [X] T016 [P] `src/ui/components/blocks.ts` に Block の表示を実装する（text: 改行保持、image: `alt` 付き・ピンチ拡大を妨げない、code: 行番号付き・字下げ保持・横スクロール可、table）
- [X] T017 [P] `src/styles/main.css` に共通スタイルを作る（スマホ縦画面基準、押す場所は 44px 以上、文字拡大で崩れない、正誤は文字でも表示）
- [X] T018 `index.html` と `src/main.ts` を作成する（viewport は拡大禁止にしない。画面切り替えの仕組みと、アプリ全体の状態（問題一覧・学習データ）の読み込み）

**Checkpoint**: `npm test` と `npm run validate:data` が動き、空のアプリが表示できる

---

## Phase 3: User Story 1 - 科目Aの問題を1問解いて、すぐ正誤と解説を見る (Priority: P1) 🎯 MVP

**Goal**: 科目Aの四肢択一を1問ずつ解き、回答直後に正誤・正答・解説・出典を表示する

**Independent Test**: スマホで「科目A」→ 回答 → 正誤と解説 → 次の問題（直前と違う問題）を確認する

### Tests for User Story 1

- [X] T019 [P] [US1] `tests/unit/judge.test.ts` に正答判定のテストを書く（正解・不正解・未選択）
- [X] T020 [P] [US1] `tests/unit/selector.test.ts` に出題選択のテストを書く（直前の問題を出さない、未回答を優先、全問回答後は回答回数の少ない問題→古い問題を優先、候補1問のときはその問題、候補0問は null）

### Implementation for User Story 1

- [X] T021 [P] [US1] `src/domain/judge.ts` に正答判定を実装する（data-model.md `Question.answer` と選んだ `Choice.label` を比較）
- [X] T022 [P] [US1] `src/domain/selector.ts` に出題選択を実装する（research.md R6。乱数は引数で受け取りテスト可能にする）
- [X] T023 [P] [US1] `data/questions/subject-a.json` に科目Aの問題を30問以上登録する（自作問題。data-model.md `Source.type`="original"、`Question.explanationAuthor`="self"。正答を検算してから `Question.verified` を true にする。分野は テクノロジ系・マネジメント系・ストラテジ系 から幅広く）
- [X] T024 [US1] `src/ui/screens/home.ts` にホーム画面を作る（科目A の開始ボタン。contracts/ui-screens.md）
- [X] T025 [US1] `src/ui/components/choice-list.ts` に選択肢の一覧を作る（選び直し可、選択中の表示）
- [X] T026 [US1] `src/ui/screens/question.ts` に問題画面を作る（科目・分野・出典、問題文、選択肢、「回答する」ボタン。未選択では押せない）
- [X] T027 [US1] `src/ui/screens/result.ts` に結果画面を作る（正解/不正解、正答、自分の回答、解説（自作である旨）、出典、「次の問題」「ホームへ」）
- [X] T028 [US1] `src/main.ts` に 出題 → 回答 → 結果 → 次の問題 の流れをつなぎ、回答ごとに AnswerRecord（data-model.md `AnswerRecord.selected`・`AnswerRecord.correct`・`AnswerRecord.elapsedMs`・`AnswerRecord.mode`）を保存する
- [X] T029 [US1] 出題できる問題がないときの表示を追加する（contracts/ui-screens.md「特別な場合の表示」）in `src/ui/screens/question.ts`

**Checkpoint**: US1 単独で使える（MVP）

---

## Phase 4: User Story 2 - 制限時間つきで実際の試験の緊張感を出す (Priority: P2)

**Goal**: 1問ごとの残り時間を表示し、時間切れを不正解として扱う。アプリから離れたら一時停止する

**Independent Test**: 問題を開いたまま待ち、時間切れで正答・解説が出ることを確認する

### Tests for User Story 2

- [X] T030 [P] [US2] `tests/unit/timer.test.ts` に制限時間の計算のテストを書く（残り時間、一時停止中は進まない、再開、時間切れ判定、制限時間ちょうどで確定した場合の扱い（research.md R5）、残り10秒以下の判定、分:秒の表示文字列）

### Implementation for User Story 2

- [X] T031 [US2] `src/domain/timer.ts` に制限時間の計算を実装する（時刻は引数で受け取る純粋な関数／クラス。data-model.md `ExamConfig.timeLimitSec` を使用）
- [X] T032 [US2] `src/ui/components/timer-view.ts` に残り時間の表示を作る（「残り 1:30」形式、残り10秒以下で色と太字）
- [X] T033 [US2] `src/ui/screens/question.ts` に制限時間を組み込む（1秒ごとに表示更新、時間切れで AnswerRecord を `AnswerRecord.selected`=null・`AnswerRecord.timedOut`=true・`AnswerRecord.correct`=false として保存し結果画面へ）
- [X] T034 [US2] `src/ui/screens/result.ts` に「時間切れ」の表示と、かかった秒数（`AnswerRecord.elapsedMs`）の表示を追加する
- [X] T035 [US2] `src/main.ts` に一時停止と再開を実装する（visibilitychange / pagehide で InProgress（data-model.md `InProgress.questionId`・`InProgress.elapsedMs`・`InProgress.selected`・`InProgress.mode`）を保存し、起動時・復帰時に続きから表示。問題が存在しなければ破棄）
- [X] T036 [US2] `src/ui/screens/settings.ts` に設定画面を作り、制限時間 あり/なし（data-model.md `Settings.timerEnabled`）を切り替えられるようにする。ホームから開けるようにする

**Checkpoint**: US1・US2 がそれぞれ動く

---

## Phase 5: User Story 3 - 間違えた問題を復習して覚える (Priority: P3)

**Goal**: 間違えた問題だけを出題する復習と、科目別の解答数・正答率の表示

**Independent Test**: わざと間違えた問題だけが復習で出ること、正答率が実際と一致することを確認する

### Tests for User Story 3

- [X] T037 [P] [US3] `tests/unit/review.test.ts` に復習対象の更新のテストを書く（data-model.md ReviewEntry の状態の変化 4通り、対象外の問題に正解しても追加されない）
- [X] T038 [P] [US3] `tests/unit/stats.test.ts` に集計のテストを書く（科目別の解答数・正答率、四捨五入、解答数0は null）

### Implementation for User Story 3

- [X] T039 [P] [US3] `src/domain/review.ts` に復習対象の更新を実装する（data-model.md `ReviewEntry.streak`）
- [X] T040 [P] [US3] `src/domain/stats.ts` に集計を実装する（data-model.md「集計」）
- [X] T041 [US3] `src/main.ts` で、回答・時間切れのたびに復習対象を更新して保存し、復習モード（`AnswerRecord.mode`="review"）の出題を復習対象の問題に限定する
- [X] T042 [US3] `src/ui/screens/home.ts` に「復習（対象の数）」ボタンと「学習記録」ボタンを追加し、復習対象が0のときの表示を作る
- [X] T043 [US3] `src/ui/screens/stats.ts` に学習記録の画面を作る（科目別の解答数・正答率、復習対象の数、確認つきの学習記録の消去）

**Checkpoint**: US1〜US3 がそれぞれ動く

---

## Phase 6: User Story 4 - 科目B（アルゴリズム・セキュリティ）の問題を解く (Priority: P4)

**Goal**: 擬似言語・情報セキュリティの科目B問題を、5分の制限時間で1問ずつ解ける

**Independent Test**: 「科目B」→ 残り 5:00 から開始、プログラムが行番号付きで崩れずに読めることを確認する

### Implementation for User Story 4

- [X] T044 [P] [US4] `data/questions/subject-b.json` に科目Bの自作問題を登録する（擬似言語のプログラム問題と情報セキュリティの問題。選択肢が5つ以上の問題を1問以上含める。data-model.md `Question.choices`（B は2つ以上）、`Question.verified`）
- [X] T045 [US4] `src/ui/screens/home.ts` に「科目B」の開始ボタンを追加し、科目Bの出題で `ExamConfig.timeLimitSec`=300 が使われるようにする
- [X] T046 [US4] `src/ui/components/choice-list.ts` と `src/styles/main.css` を、選択肢の数が4つ以外（a〜h など）でも崩れないよう確認・調整する

**Checkpoint**: すべてのユーザーストーリーが動く

---

## Phase 7: Polish & Cross-Cutting Concerns

- [X] T047 [P] `README.md` を作成する（アプリの概要、開発の始め方、問題の追加方法（contracts/question-data.md へのリンク））
- [X] T048 `npm run typecheck`・`npm test`・`npm run validate:data`・`npm run build` がすべて成功することを確認する
- [ ] T049 quickstart.md の確認シナリオを実施する（スマホ実機での確認は利用者が行う）
  - 2026-12-09: P1〜P4 の主な操作（回答・時間切れ・残り10秒の警告・一時停止と再開・復習・記録の消去・
    科目B・制限時間なし）は、ブラウザを模した環境での一時的な自動確認で動作を確認済み。スマホ実機での確認が残っている

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)** → **Foundational (Phase 2)** → **US1〜US4（Phase 3〜6）** → **Polish (Phase 7)**

### User Story Dependencies

- **US1 (P1)**: Foundational のあとに着手。他に依存しない
- **US2 (P2)**: US1 の問題画面・結果画面に制限時間を足すため、US1 のあと
- **US3 (P3)**: US1 の回答の流れに復習の更新を足すため、US1 のあと（US2 とは独立）
- **US4 (P4)**: US1 の画面を科目Bでも使うため、US1 のあと（US2 があれば 5分の制限時間が付く）

### Within Each User Story

- テスト → ロジック（`src/domain/`）→ 画面（`src/ui/`）→ つなぎ込み（`src/main.ts`）
- ストーリーが完成してから次の優先度へ

### Parallel Opportunities

- Setup の T002〜T004
- Foundational の T007・T008・T011・T013・T015〜T017
- US1 の T019〜T023、US3 の T037〜T040

---

## Parallel Example: User Story 1

```text
Task: "tests/unit/judge.test.ts に正答判定のテストを書く"
Task: "tests/unit/selector.test.ts に出題選択のテストを書く"
Task: "data/questions/subject-a.json に科目Aの問題を30問以上登録する"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Phase 1・2 を完了する
2. Phase 3（US1）を完了する
3. **止めて確認**: スマホで1問解いて正誤と解説が出ることを確認する
4. 公開先を決めて公開する（任意。plan.md「未決事項」）

### Incremental Delivery

US1 → US2 → US3 → US4 の順に足し、それぞれ動く状態を確認してからコミットする。

---

## Notes

- 問題データ（T023・T044）は自作問題とする。IPA の過去問題を使う場合は、別の作業として利用条件を確認してから登録する（research.md R9）
- 解説は自作であることを画面に示す（`Question.explanationAuthor`）
- タスクまたはまとまりごとにコミットする
