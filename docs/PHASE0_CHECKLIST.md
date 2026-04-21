# Phase0 完了条件チェックリスト

**参照:** PRODUCT_CHARTER.md（Phase0 = 起動・CRUD 基盤／Project / Task / Ticket / Attachment の最小 CRUD）

| # | 条件 | 現状 | 判定 |
|---|------|------|:----:|
| 1 | 起動: `docker compose up -d` → `mvn spring-boot:run` で起動する | README に手順あり、構成済み | ✅ |
| 2 | DB: PostgreSQL + Flyway（projects / tasks / tickets / attachments） | V1 + V2 でテーブル揃い | ✅ |
| 3 | `/api/ping` が JSON で返る（例: `{"status":"ok"}`） | PingResponse で返却 | ✅ |
| 4 | Project の最小 CRUD: 一覧・作成・単体取得 | GET list, POST, GET /{id} | ✅ |
| 5 | Task(WBSTask) の最小 CRUD: 一覧・作成・単体取得 | GET list, POST, **GET /{taskId}** | ✅ |
| 6 | Ticket(BacklogTicket) の最小 CRUD: 一覧・作成・単体取得 | GET list, POST, **GET /{ticketId}** | ✅ |
| 7 | Attachment の最小 CRUD: 一覧・作成・単体取得 | GET list, POST, **GET /{attachmentId}** | ✅ |
| 8 | 本筋の前提の明文化（PRODUCT_CHARTER / README） | 記載済み | ✅ |
| 9 | 拡張を妨げない設計（weight, Evidence, 認証など） | 構造・ドメイン対応済み | ✅ |
| 10 | 認証は簡易で `/api/**` permitAll | SecurityConfig で許可 | ✅ |
| 11 | API 返却は JSON で統一 | DTO で JSON | ✅ |

---

**差分対応:** 5・6・7 の単体取得（GET by id）を追加実装済み。
