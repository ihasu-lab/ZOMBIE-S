# AGENTS.md — Antigravity Implementation Rules

## 目標
`SPEC.md` に従い、ビルドエラーなしで動作するゾンビ生存確率診断アプリ（Next.js App Router / TypeScript / Tailwind CSS）を実装する。

## 厳守ルール
1. **世界観の統一**: 舞台はすべて「自宅（玄関・窓・門扉・駐車場）＋塀の向こうでよく吠える隣人の犬」に統一し、外部のランドマーク等の飛び道具を出さないこと。
2. **私物ツッコミ禁止**: 自由入力のネタ枠や結果画面のネタ文面を実装・表示しないこと。
3. **フェーズ固定**: タイムラインは `28h`, `28d`, `28w` の3段階のみ。
4. **シナリオ差の担保**: `walking` と `running` の2種のみとし、`28h` 生存率と死因文面が明確に変わること。シナリオ切替は `/result` 上でクライアント側即時再計算する。
5. **二つ名の連動**: `resolveTitleBadge` に `finalScore`, `ethicsTrait`, `answeredExtendedCount`, `answeredMoralCount`, `week28Rate` を渡し、拡張・モラル追加で称号が変わることを確認すること。
6. **Q7分離**: 「猟銃免許・射撃経験（`hunting_license`）」と「工作・DIY・工具扱い（`diy_craft`）」を別選択肢にすること。
7. **拡張版の安全性**: 未回答の拡張項目は `0` 補正扱いとし、総合補正は `[-25, 25]` にクランプすること。
8. **隠蔽フラグ**: D4 で隠蔽（`hideBiteFlag: true`）を選んだ場合は `hideBiteWarning` を立て、結果画面に警告バッジを表示すること。
9. **ハイブリッドAIの分離・安全性**: 数値計算は決定論的ロジックに留め、`POST /api/narrative` は文章肉付けのみ行うこと。`GEMINI_API_KEY` をハードコードせず、5秒タイムアウト・エラー・未設定時は `PHASE_TEMPLATES_HOME` へ静かにフォールバックすること。
10. **アフィリエイト表記**: 弱点軸＋最悪フェーズ連動で実用ギア1＋DVD/書籍1を表示し、改善日数には必ず「ネタ補正目安」を併記すること。APIキーやアフィリエイトタグはハードコードしないこと。

## 完了条件
- `npx tsc --noEmit`、`npm run lint`、`npm run build` がすべてエラーなく通ること。
- ライト8問 → `/result` → `walking` / `running` 即時切替 → 拡張11問＆モラル8問追加による二つ名変化 → `/api/narrative` キャッシュ＆フォールバック → `/api/og` が動作すること。
