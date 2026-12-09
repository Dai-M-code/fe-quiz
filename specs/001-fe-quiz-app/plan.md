# Implementation Plan: 基本情報 1問クイズ（スマホで隙間時間学習）

**Branch**: `001-fe-quiz-app` | **Date**: 2026-12-09 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-fe-quiz-app/spec.md`

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

基本情報技術者試験の問題を、スマホで隙間時間に1問ずつ解けるクイズアプリを作る。回答するとすぐに
正誤・正答・解説・出典を表示し、1問ごとに実際の試験に合わせた制限時間（科目A 90秒、科目B 5分）を表示する。
間違えた問題は復習でき、学習記録は端末内に保存する。

技術的には、サーバーを持たない **静的な Web アプリ**（TypeScript ＋ Vite、UI フレームワークなし）として作り、
スマホのブラウザで開いて使う。問題データは JSON ファイルでプログラムと分けて管理し、学習記録は
ブラウザの localStorage に保存する。採点などのロジックは Vitest で自動テストする（詳細は [research.md](./research.md)）。

## Technical Context

**Language/Version**: TypeScript（最新安定版）／ 実行環境: Node.js v26（開発・ビルド時のみ）

**Primary Dependencies**: Vite（開発サーバー・ビルド）。実行時に使うライブラリはなし

**Storage**: ブラウザの localStorage（学習データ）、JSON ファイル（問題データ・同梱）

**Testing**: Vitest（ロジックと問題データの検証）＋ 手動確認（[quickstart.md](./quickstart.md)）

**Target Platform**: スマートフォンのブラウザ（iOS Safari / Android Chrome の最新版）。パソコンのブラウザでも動作

**Project Type**: Web アプリ（静的サイト、フロントエンドのみ）

**Performance Goals**: 回答確定から正誤・解説の表示まで1秒以内（SC-003）。アプリを開いてから問題表示まで2タップ（SC-001）

**Constraints**: スマホ縦画面で横スクロールなし（FR-009）／ログインなし／学習データを外部に送信しない／
インターネット接続ありを前提（オフライン対応は対象外）／開発は Windows

**Scale/Scope**: 利用者1人、問題数 数十〜数百問、画面5つ（ホーム・問題・結果・学習記録・設定）

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原則 | 確認内容 | 判定 |
|---|---|---|
| I. 学習効果を最優先 | spec の全ユーザーストーリーに「学習への効果」を記載済み。装飾目的の機能はない | ✅ |
| II. 問題データの正確性と出典 | 全問題に出典・`verified` を必須化し、未確認の問題は出題しない（FR-025〜027）。データは `data/` に分離（FR-028）。IPA 問題の利用条件はデータ登録前に確認する（research R9） | ✅ |
| III. 重要ロジックのテスト必須 | 正答判定・採点・出題選択・学習記録の保存/読込に加え、制限時間の計算・復習の更新も Vitest でテスト。問題データの形式チェックを `npm run validate:data` とテストで実施 | ✅ |
| IV. 小さく作って動かす | P1〜P4 を順に、それぞれ動く状態で完成させる。依存は Vite・TypeScript・Vitest のみで、UI フレームワークは使わない（理由は research R2） | ✅ |
| V. 日本語で書く | 仕様・計画・コメントは日本語、識別子は英語 | ✅ |
| 技術上の制約 | 技術の選定理由を research に記載。Windows で開発可能。学習データは端末内のみで外部送信なし | ✅ |

**結果（Phase 0 前）**: 違反なし。Complexity Tracking への記載は不要。

**再確認（Phase 1 設計後）**: data-model・contracts・quickstart を作成したあとも違反なし。
問題データの検証ルール（[contracts/question-data.md](./contracts/question-data.md)）が原則 II を、
テスト対象のロジックを `src/domain/` に分けた構成が原則 III を満たしている。

## Project Structure

### Documentation (this feature)

```text
specs/001-fe-quiz-app/
├── plan.md              # この計画書
├── research.md          # Phase 0: 技術の選定と理由
├── data-model.md        # Phase 1: データの形
├── quickstart.md        # Phase 1: 動作確認の手順
├── contracts/           # Phase 1: 約束ごと
│   ├── question-data.md #   問題データの書式と検証ルール
│   ├── storage.md       #   学習データの保存形式
│   └── ui-screens.md    #   画面と操作
├── checklists/
│   └── requirements.md  # 仕様書の品質チェック
└── tasks.md             # Phase 2（/speckit-tasks で作成）
```

### Source Code (repository root)

```text
index.html                  # 入口のページ
package.json                # npm スクリプト: dev / build / test / validate:data
data/
├── exam-config.json        # 科目ごとの制限時間など
└── questions/
    ├── subject-a.json      # 科目Aの問題
    └── subject-b.json      # 科目Bの問題
public/
└── images/questions/       # 問題・解説の図
src/
├── main.ts                 # 起動、画面の切り替え
├── domain/                 # 画面に依存しないロジック（すべて自動テスト対象）
│   ├── types.ts            #   問題・回答記録などの型
│   ├── judge.ts            #   正答判定
│   ├── timer.ts            #   残り時間・時間切れの計算（一時停止対応）
│   ├── selector.ts         #   出題する問題の選択
│   ├── review.ts           #   復習対象の更新
│   └── stats.ts            #   解答数・正答率の集計
├── data/
│   ├── validate.ts         # 問題データの検証
│   └── loader.ts           # 問題データの読み込み（検証済み・確認済みのみ）
├── storage/
│   └── store.ts            # 学習データの保存・読み込み（localStorage）
├── ui/
│   ├── screens/            # ホーム・問題・結果・学習記録・設定
│   └── components/         # 残り時間表示・選択肢・プログラム表示・図・表
└── styles/
    └── main.css
scripts/
└── validate-data.ts        # npm run validate:data の本体
tests/
├── unit/                   # src/domain・src/storage・src/data のテスト
└── data/                   # 実際の問題データの検証テスト
```

**Structure Decision**: サーバーを持たない静的 Web アプリのため、フロントエンドだけの単一プロジェクトにする。
自動テストの対象となるロジックは `src/domain/`・`src/storage/`・`src/data/` に集め、画面（`src/ui/`）と分ける。
問題データは `data/` に置き、プログラムを変えずに追加・修正できるようにする。

## Complexity Tracking

Constitution Check に違反はないため、記載なし。

## 未決事項（実装には影響しない）

- **公開先**: 外出先のスマホで使うための公開サービス（GitHub Pages・Cloudflare Pages など）は、
  P1 完成後に利用者が決める（research R10）。開発中は同じ Wi-Fi のスマホから確認する。
- **IPA 過去問題の利用条件**: 問題データの登録作業の前に確認する（research R9）。
