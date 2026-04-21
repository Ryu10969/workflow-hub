# Phase2 完了条件チェックリスト（属人化防止・業務負荷可視化）

| # | 条件 | 現状 | 判定 |
|---|------|------|:----:|
| 1 | 担当者一括変更（離任対応）: POST /api/projects/{id}/reassign | 実装 | ✅ |
| 2 | 集中度の可視化: assignee別未完了件数ランキング | metrics に concentrationRanking | ✅ |
| 3 | 保留業務: status=ON_HOLD の一覧と割合 | Status に ON_HOLD、metrics に onHold | ✅ |
| 4 | Evidence未格納率を Dashboard 表示 | GET /metrics で unstockedRate 返却 | ✅ |

**ゴール:** PM視点で「詰まり・属人化」が見える状態
