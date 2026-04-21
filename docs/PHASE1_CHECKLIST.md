# Phase1 完了条件チェックリスト（抜け漏れ防止運用）

**参照:** PRODUCT_CHARTER（Phase1 = Evidence 完了条件＋リマインド）

| # | 条件 | 現状 | 判定 |
|---|------|------|:----:|
| 1 | WBS完了条件: Ticket DONE + Evidence 1件以上 でないと Task を DONE にできない | PUT task で phase=DONE 時に検証 | ✅ |
| 2 | 例外: Admin 承認で完了可能 | admin_approved_completion フラグ | ✅ |
| 3 | リマインド: Ticket 期限 3 日以内 / 期限切れ を Dashboard で警告 | GET /metrics で reminders（SOON/OVERDUE）返却 | ✅ |
| 4 | 資材未格納率: 完了チケットのうち Evidence 未登録の割合 % | GET /metrics で unstockedRate 返却 | ✅ |
| 5 | GET /api/projects/{id}/metrics | 実装 | ✅ |
| 6 | Task の PUT（phase 更新）で完了条件チェック | 実装 | ✅ |
| 7 | Ticket の PUT（status / taskId 更新） | 実装 | ✅ |
| 8 | Ticket-Task 紐付け（taskId） | tickets.task_id, 作成・更新で指定可能 | ✅ |
