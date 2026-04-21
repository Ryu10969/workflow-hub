# Workflow Hub（Backlog×WBS 統合業務システム）

**PRODUCT_CHARTER.md を最優先仕様とする。**

Backlog チケット完了と Evidence（資材 URL）格納が揃わないと WBS を DONE にできない運用を実現する、抜け漏れ・手戻り・属人化防止の業務基盤です。

---

## 依存

- **Java 17**
- **Maven**
- **Docker / Docker Compose**（PostgreSQL 用）

---

## 起動手順

1. **DB 起動**

```bash
docker compose up -d
```

2. **バックエンド起動**

```bash
cd backend
mvn spring-boot:run
```

3. **疎通確認**

```bash
curl -s http://localhost:8080/api/ping
```

期待: `{"status":"ok"}`

---

## DB 接続情報

| 項目     | 値           |
|----------|---------------|
| Host     | localhost     |
| Port     | 5432          |
| DB 名    | workflow_hub  |
| ユーザー | workflow      |
| パスワード | workflow    |

スキーマは Flyway で管理（`backend/src/main/resources/db/migration/`）。  
既存 DB を流用している場合は V2 まで適用済みであること。クリーンにやり直す場合は `docker compose down -v` のあと `docker compose up -d` で再作成し、アプリ起動で Flyway を実行。

---

## Phase0 ドメインモデル

- **Project** … 案件
- **WBSTask** … WBS タスク（phase / weight / assignee）
- **BacklogTicket** … Backlog チケット（dueDate / severity / status）
- **Attachment** … Evidence URL（Drive / Confluence 等リンク）

---

## API 一覧（Phase0）

- `GET /api/ping` … 疎通（JSON: `{"status":"ok"}`）
- `GET /api/projects` … プロジェクト一覧
- `POST /api/projects` … プロジェクト作成
- `GET /api/projects/{id}` … プロジェクト取得
- `GET /api/projects/{projectId}/tasks` … WBS タスク一覧
- `GET /api/projects/{projectId}/tasks/{taskId}` … WBS タスク取得
- `POST /api/projects/{projectId}/tasks` … WBS タスク作成
- `GET /api/projects/{projectId}/tickets` … Backlog チケット一覧
- `GET /api/projects/{projectId}/tickets/{ticketId}` … Backlog チケット取得
- `POST /api/projects/{projectId}/tickets` … Backlog チケット作成
- `GET /api/projects/{projectId}/attachments` … Evidence（URL）一覧
- `GET /api/projects/{projectId}/attachments/{attachmentId}` … Evidence 取得
- `POST /api/projects/{projectId}/attachments` … Evidence URL 登録
- `GET /api/projects/{projectId}/metrics` … ダッシュボード（未格納率・リマインド・集中度・保留）Phase1〜2
- `PUT /api/projects/{projectId}/tasks/{taskId}` … WBS タスク更新（完了条件チェック）
- `PUT /api/projects/{projectId}/tickets/{ticketId}` … チケット更新
- `POST /api/projects/{projectId}/reassign` … 担当者一括変更（離任対応）Phase2
- `PUT /api/projects/{id}` … プロジェクト更新（name, endDate）Phase3
- `GET /api/projects/{projectId}/worklogs` … 稼働時間一覧 Phase3
- `POST /api/projects/{projectId}/worklogs` … 稼働時間登録（assignee, taskId, hours, loggedDate）Phase3
- `GET /api/projects/{projectId}/release-checklist` … Release/Exit チェックリスト Phase3

Phase0〜3 では認証は簡易のため `/api/**` は permitAll で利用可能。

---

## 動作確認用 curl 例

```bash
# 疎通
curl -s http://localhost:8080/api/ping

# プロジェクト作成
curl -s -X POST http://localhost:8080/api/projects \
  -H "Content-Type: application/json" \
  -d '{"name":"My Project"}'

# プロジェクト一覧・取得
curl -s http://localhost:8080/api/projects
curl -s http://localhost:8080/api/projects/1

# WBS タスク作成（phase / weight / assignee）
curl -s -X POST http://localhost:8080/api/projects/1/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"ST準備","phase":"ST","description":null,"assignee":"user1","weight":1,"dueDate":null,"priority":null}'
curl -s http://localhost:8080/api/projects/1/tasks

# Backlog チケット作成（dueDate / severity / status）
curl -s -X POST http://localhost:8080/api/projects/1/tickets \
  -H "Content-Type: application/json" \
  -d '{"title":"障害A","severity":"P1","status":"DETECTED","description":null,"dueDate":"2025-03-01"}'
curl -s http://localhost:8080/api/projects/1/tickets

# Evidence URL 登録（taskId / ticketId は任意）
curl -s -X POST http://localhost:8080/api/projects/1/attachments \
  -H "Content-Type: application/json" \
  -d '{"title":"設計書","url":"https://confluence.example/doc","taskId":1,"ticketId":null}'
curl -s http://localhost:8080/api/projects/1/attachments

# Phase1: メトリクス（資材未格納率・リマインド）
curl -s http://localhost:8080/api/projects/1/metrics

# Phase1: WBS タスクを DONE に（条件: 紐付 Ticket が DONE + Evidence 1件以上）
# 条件未達なら 422。Admin 承認で例外完了する場合は adminApprovedCompletion: true を付与
curl -s -X PUT http://localhost:8080/api/projects/1/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"phase":"DONE"}'
```

---

## Phase1 抜け漏れ防止

- **WBS 完了条件:** Ticket が DONE ＋ Evidence（URL）が 1 件以上ないと Task を DONE にできない
- **例外:** `adminApprovedCompletion: true` で Admin 承認により完了可能
- **リマインド:** `GET /metrics` で期限 3 日以内・期限切れチケットを `reminders` として返却
- **資材未格納率:** 完了チケットのうち Evidence 未登録の割合を `unstockedRate`（%）で返却

---

## Phase2 属人化防止・業務負荷可視化

- **担当者一括変更:** `POST /api/projects/{id}/reassign` body: `{ "fromAssignee": "旧担当", "toAssignee": "新担当" }`（fromAssignee 省略時は全件を toAssignee に）
- **集中度:** `GET /metrics` の `concentrationRanking`: assignee 別未完了件数（Task/Ticket）のランキング
- **保留業務:** チケット `status=ON_HOLD` の件数・割合・一覧を `onHold` で返却
- **Evidence未格納率:** 同上（`unstockedRate` で Dashboard 表示用）

---

## Phase3 業務管理の完成度

- **勤怠管理（軽め）:** User（assignee）ごとの稼働時間を `worklogs` で記録。`taskId` で Task に紐付け。GET/POST `/api/projects/{id}/worklogs`
- **案件撤退リマインド:** Project に `endDate` を設定すると、`GET /metrics` の `projectEndReminder` で終了 30 日以内の場合に通知
- **Release/Exit Checklist:** `GET /api/projects/{id}/release-checklist` で未完了 Ticket 一覧・Evidence 不足（DONE なのに URL 未登録）一覧を確認

---

## 補足

- **本筋:** Backlog チケット DONE ＋ Evidence 格納が揃うまで WBS を DONE にしない（Phase1 でゲート実装予定）。
- **CORS:** フロント用に `http://localhost:5173` を許可。
