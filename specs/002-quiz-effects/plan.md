# Implementation Plan: 焦らし演出と正解の演出

**Branch**: `002-quiz-effects` | **Date**: 2026-12-09 | **Spec**: [spec.md](./spec.md)

## Summary

001 のクイズアプリに、制限時間の焦らし演出（1秒ごとの演出・時間バー・最後5秒のカウントダウン）と、
正解時の派手な演出（文字・紙吹雪・光の筋・画面の揺れ、連続正解・スピード正解の表示）を追加する。
外部ライブラリは使わず、CSS アニメーション・Web Animations API・canvas で実装する。

## Technical Context

**Language/Version**: TypeScript（001 と同じ）

**Primary Dependencies**: 追加なし

**Storage**: localStorage（Settings に `effectsEnabled` を追加。古いデータは初期値で補う）

**Testing**: Vitest（段階の判定・連続正解数・スピード正解の判定・設定の補完）。演出の見た目は手動確認

**Target Platform / Project Type**: 001 と同じ

**Performance Goals**: スマホで演出中もカクつかない（紙吹雪は最大300個程度、2秒で終了）

**Constraints**: 問題文・選択肢は動かさない／点滅は1秒に3回以下／「動きを減らす」設定を尊重する

## Constitution Check

| 原則 | 確認内容 | 判定 |
|---|---|---|
| I. 学習効果を最優先 | 「装飾的な機能は作らない」に当たりうるため、spec の各ストーリーに学習への効果（時間感覚の練習・継続の動機）を明記した。読むのを妨げない制約（FR-004, FR-006）を設け、オフにもできる（FR-010） | ✅（理由付きで適合） |
| II. 問題データ | 変更なし | ✅ |
| III. テスト必須 | 段階の判定・連続正解数・スピード正解・設定の補完を Vitest でテストする | ✅ |
| IV. 小さく作る | 依存の追加なし。HyperFrames は動画書き出し用のため採用しない | ✅ |
| V. 日本語 | ✅ | ✅ |

## Project Structure

```text
src/
├── domain/effects.ts          # 段階の判定・連続正解数・スピード正解（テスト対象）
├── storage/store.ts           # Settings.effectsEnabled の補完
├── ui/effects/pressure.ts     # 焦らし演出（時間バー・1秒ごとの演出・カウントダウン・ふちの脈動）
├── ui/effects/celebrate.ts    # 正解の演出（文字・紙吹雪・光の筋・画面の揺れ）
├── ui/screens/question.ts     # 焦らし演出の組み込み
├── ui/screens/result.ts       # 不正解時の揺れ
├── ui/screens/settings.ts     # 演出の オン/オフ
├── main.ts                    # 正解時に演出を呼ぶ
└── styles/effects.css         # 演出用のスタイル
tests/unit/effects.test.ts
```

## Complexity Tracking

違反なし。
