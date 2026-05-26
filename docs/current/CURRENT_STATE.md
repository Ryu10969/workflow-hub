# CURRENT_STATE.md
# Workflow Hub — WBS修正作業 引き継ぎドキュメント
# 最終更新: 2026-05-24
---
## 1. プロダクトの本筋
**Workflow Hub — Backlog × WBS 統合開発支援プラットフォーム**
目的はタスク管理ではなく「業務運用で起きる抜け漏れ・手戻り・属人化の防止」。
コア運用ルール（最重要）:
- Backlog チケットが DONE
- Evidence（資材 URL）が所定フォルダに格納済み
→ この 2 条件を満たさない限り WBS タスクを DONE にできない（例外: 管理者承認）
---
## 2. 現在のブランチ名
fix/wbs-step3

---
## 3. 主要ディレクトリ構成
workflow-hub/ ├── .cursor/ │ └── rules/ │ ├── core.mdc ← 全ファイル共通 Rule（alwaysApply: true） │ └── wbs.mdc ← WBS機能専用 Rule（globs: features/wbs/**） ├── backend/ ← Spring Boot（今回の修正対象外） ├── frontend/ │ └── src/ │ ├── App.tsx │ ├── components/ │ │ ├── PageHeader.tsx │ │ └── layout/ │ │ ├── AppLayout.tsx ← 触らない │ │ └── Sidebar.tsx ← 触らない │ ├── features/ │ │ └── wbs/ ← 現役実装（修正対象） │ │ ├── components/ │ │ │ ├── WbsPage.tsx │ │ │ ├── WbsHeader.tsx │ │ │ ├── WbsTablePane.tsx │ │ │ ├── WbsGanttPane.tsx │ │ │ ├── TaskDetailModal.tsx │ │ │ ├── AutoDraftModal.tsx │ │ │ └── SplitDivider.tsx │ │ ├── constants.ts │ │ ├── types.ts │ │ ├── reducer.ts │ │ ├── selectors.ts │ │ ├── mockData.ts │ │ └── utils/ │ │ ├── dates.ts │ │ ├── gantt.ts │ │ └── status.ts │ ├── pages/ │ │ └── WbsPage.tsx ← features/wbs/components/WbsPage の薄いラッパー │ └── wbs/ ← 旧実装（legacy / reference only） │ ├── mockWbs.ts ← mockData.ts から参照される唯一の現役ファイル │ └── components/ utils/ ← アプリから未接続・触らない └── PRODUCT_CHARTER.md

---
## 4. 重要な Rules
### core.mdc（全ファイル共通・alwaysApply: true）
- 修正前に: 根本原因→対象ファイル→変更方針を説明すること
- useReducer 構成を維持すること（useState 追加禁止）
- reducer は pure に保つ（DOM 操作・非同期・副作用禁止）
- `overflow: hidden` を親レイアウトに安易に追加しない
- `position: absolute` はオーバーレイ・モーダル・インジケーターのみ
- 既存ファイルの削除は承認後のみ
- `node_modules/`, `dist/`, `target/` は触らない
### wbs.mdc（features/wbs/** に適用）
- 現役実装は `frontend/src/features/wbs/**` のみ
- `frontend/src/wbs/**` は legacy/reference only
- WBS コア状態は `useReducer` 必須（`useState` 分散禁止）
- `AutoDraftModal` と `TaskDetailModal` の state を混ぜない
- ガント要素を維持すること: 月ヘッダー / 日付行 / 曜日行 / 横スクロール / 縦スクロール / 今日ライン / タスクバー / 行位置整合
- 新しい WBS 実装・重複 reducer・重複 hook を作らない
---
## 5. 現在の WBS 画面の状態（修正済み後）
| 機能 | 状態 |
|------|------|
| Auto Draft ボタン | WbsHeader 内に配置済み。クリックで AutoDraftModal が画面中央に表示される |
| AutoDraftModal | `createPortal` + `fixed inset-0 flex items-center justify-center` で中央表示 |
| タスク行クリック | `OPEN_TASK_DETAIL` が dispatch され TaskDetailModal が中央表示される |
| TaskDetailModal | `open && !task` のサイレント消失を排除。ModalShell で中央表示 |
| モーダル相互排他 | `OPEN_TASK_DETAIL` は `isAutoDraftOpen: false` にする。`OPEN_AUTO_DRAFT` は `isTaskDetailOpen: false` にする |
| Auto Draft 生成後の stale | `GENERATE_WBS_FROM_TEMPLATE` で `selectedTaskId: null / isTaskDetailOpen: false` をリセット |
| ガント初期表示 | 初期 leftPaneWidth = 600px（旧 980px）。初回フレームでガント領域が確保される |
| ヘッダー横スクロールバー | 左右とも `overflow-hidden` で非表示。body→header の JS 同期で追従 |
| 左テーブル body | `overflow-x-auto overflow-y-hidden`。X はユーザー操作可。Y は JS 同期で動く（スクロールバー非表示）|
| 右ガント body | `overflow-auto scrollbarGutter: stable`。X+Y ともユーザー操作可。Y scrollbar が唯一の表示基準 |
| ガント右端空白 | `axisWidth = cells.length * GANTT_CELL_WIDTH`（旧 `Math.max(..., 2200)`）で解消 |
| Y 同期汚染 | `onLeftScroll / onRightScroll` に `scrollTop 変化チェック` を追加。X スクロール時に Y 同期が発火しない |
| Split Pane リサイズ | `START_RESIZE / END_RESIZE` + document.body.style 変更で動作中 |
| 縦スクロール同期 | `rightBody.scrollTop → leftBody.scrollTop` の双方向 ref ベースで動作中 |
---
## 6. 完了済み STEP
| STEP | 内容 | 対象ファイル |
|------|------|------------|
| STEP1 | `GENERATE_WBS_FROM_TEMPLATE` で `selectedTaskId / isTaskDetailOpen` をリセット | `reducer.ts` |
| STEP2 | `open && !task` のサイレント null return を廃止。ModalShell で中央表示 | `TaskDetailModal.tsx` |
| STEP3 | Auto Draft ボタンを `fixed` から WbsHeader 内へ移動。モーダル相互排他を reducer に追加。両モーダルの中央表示を修正 | `reducer.ts`, `WbsHeader.tsx`, `TaskDetailModal.tsx`, `AutoDraftModal.tsx` |
| STEP A | `DEFAULT_LEFT_PANE_WIDTH` を 980 → 600 に変更。初回フレームのガント崩れを防止 | `constants.ts` |
| STEP B | ヘッダー X scrollbar 非表示 / ガント右端空白除去 / Y 同期汚染防止 | `WbsTablePane.tsx`, `WbsGanttPane.tsx`, `WbsPage.tsx` |
| STEP B-2 | 左テーブル body の X scrollbar を `overflow-x-auto overflow-y-hidden` で復活 | `WbsTablePane.tsx` |
---
## 7. 未完了 STEP
| STEP | 内容 | 優先度 |
|------|------|--------|
| STEP C | reducer の未使用 dead state 整理（`isScrollSyncing`, `SET_SCROLL_SYNCING`, `TOGGLE_SCROLL_SYNC` を誰も dispatch していない） | 中（設計整合） |
| STEP D | TaskDetailModal の `bg-slateInk/10` が半透明すぎてモーダル内容が見えにくい可能性 | 低（視覚） |
| STEP E | 左テーブルと右ガントの横スクロール相互同期（現状は各ペイン内の body→header 同期のみ。左右間の横連動は未実装） | 要検討 |
| STEP F | ガント範囲外タスクのバー表示（`ganttStartDate` 前に開始するタスクが position 0 に描画される） | 要検討 |
---
## 8. 直近で修正したファイル（このチャットで変更済み）
| ファイル | 変更サマリ |
|---------|-----------|
| `features/wbs/constants.ts` | `DEFAULT_LEFT_PANE_WIDTH`: 980 → 600 |
| `features/wbs/reducer.ts` | `GENERATE_WBS_FROM_TEMPLATE` で selectedTaskId/isTaskDetailOpen リセット追加。`OPEN_TASK_DETAIL` / `OPEN_AUTO_DRAFT` に相互排他追加 |
| `features/wbs/components/WbsHeader.tsx` | Auto Draft ボタンを `fixed right-6 top-6` から PageHeader `right` prop に移動 |
| `features/wbs/components/TaskDetailModal.tsx` | `ModalShell` コンポーネントを追加。`open && !task` のサイレント消失を廃止し最小エラー UI 表示 |
| `features/wbs/components/AutoDraftModal.tsx` | `fixed inset-0 flex items-center justify-center` で中央表示に修正。`React.Dispatch` → `Dispatch` import 修正 |
| `features/wbs/components/WbsTablePane.tsx` | headerRef: `overflow-x-auto` → `overflow-hidden` / bodyRef: `overflow-x-auto overflow-y-hidden`（scrollbarGutter 除去）|
| `features/wbs/components/WbsGanttPane.tsx` | `axisWidth = Math.max(..., 2200)` → `cells.length * GANTT_CELL_WIDTH` / headerRef: `overflow-x-auto` → `overflow-hidden` |
| `features/wbs/components/WbsPage.tsx` | Y 同期ハンドラーに `scrollTop` 変化チェックを追加（X スクロール時の Y 同期汚染防止）|
---
## 9. まだ残っている不具合・設計課題
1. **reducer の dead state**（STEP C 未対応）  
   `isScrollSyncing: boolean` がどこからも dispatch されていない。`SET_SCROLL_SYNCING` / `TOGGLE_SCROLL_SYNC` アクションも未使用。ref ベースの scroll 管理と二重管理になっている。
2. **モーダル背景の透明度**（STEP D 未対応）  
   `TaskDetailModal` / `AutoDraftModal` のダイアログが `bg-slateInk/10` （10% 不透明度）のため、内容が読みにくい可能性がある。`slateInk` の値によっては暗い背景に溶け込む。
3. **左右横スクロール同期が未実装**（STEP E 未対応）  
   現在の横スクロール同期は「各ペインの body → 同ペインの header」だけ。左テーブルを横スクロールしても右ガントは追従しない（逆も同様）。
4. **ガント範囲外タスクのバー位置**（STEP F 未対応）  
   `ganttStartDate` より前に開始するタスクが `Math.max(0, startIndex)` で強制的に position 0 に描画される。バーの幅も正しくない。
5. **左テーブル body の Y スクロール可否**（運用上の課題）  
   現在の実装では左テーブル body が `overflow-y-hidden` のため、マウスホイールを左テーブル上で操作しても Y スクロールが発火しない。右ガントをスクロールすれば左が追従する設計だが、ユーザーが左テーブル上でホイール操作すると「無反応」に見える可能性がある。
---
## 10. 次にやるべき最小 STEP
**STEP C: reducer の dead state 整理**
対象ファイル: `frontend/src/features/wbs/reducer.ts` のみ
やること:
- `isScrollSyncing: boolean` を `WbsState` から削除
- `SET_SCROLL_SYNCING` アクション型を `WbsAction` から削除
- `TOGGLE_SCROLL_SYNC` アクション型を `WbsAction` から削除（`syncScrollEnabled` も削除対象か要確認）
- 対応する `case` を `wbsReducer` から削除
注意: `syncScrollEnabled` は `WbsPage.tsx` の useEffect dep `[state.syncScrollEnabled]` で参照されている。削除する場合は `WbsPage.tsx` の当該 useEffect の deps も修正が必要になる。
---
## 11. 触ってよいファイル
frontend/src/features/wbs/** （以下すべて） components/WbsPage.tsx components/WbsHeader.tsx components/WbsTablePane.tsx components/WbsGanttPane.tsx components/TaskDetailModal.tsx components/AutoDraftModal.tsx components/SplitDivider.tsx constants.ts types.ts reducer.ts selectors.ts mockData.ts utils/dates.ts utils/gantt.ts utils/status.ts

---
## 12. 触ってはいけないファイル
frontend/src/wbs/** （legacy / reference only） ※ mockWbs.ts だけ mockData.ts から import されている。変更禁止。

frontend/src/App.tsx frontend/src/pages/WbsPage.tsx （features/wbs/WbsPage の薄いラッパー、変更不要） frontend/src/components/** frontend/src/index.css

backend/** frontend/dist/** frontend/node_modules/** .git/** PRODUCT_CHARTER.md

---
## 13. 起動手順
```bash
# 1. DB 起動
docker compose up -d
# 2. バックエンド起動
cd backend
mvn spring-boot:run
# 3. フロントエンド起動
cd frontend
npm run dev
フロントエンドのみ確認する場合は手順 3 のみで OK（モックデータで動作する）。

14. 検証手順

1. http://localhost:5173 を開き WBS 画面を表示
2. Auto Draft from Template ボタンが WBS ヘッダー右端に表示されること
3. ボタンをクリックすると AutoDraftModal が画面中央に表示されること
4. タスク行をクリックすると TaskDetailModal が画面中央に表示されること
5. 初期表示でガントカレンダーが消えないこと
6. 左テーブル下部の横スクロールバーが機能し、右側の列（期限/Evidence/状態等）が見えること
7. 左テーブルヘッダーに上部の横スクロールバーが表示されないこと
8. 右ガントを横スクロールすると日付末尾（5/31）で止まり、右側に空白が出ないこと
9. 右ガントを縦スクロールすると左テーブルの行が同期すること
10. SplitDivider をドラッグすると左右ペインの幅が変わること