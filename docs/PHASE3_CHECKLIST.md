# Phase3 完了条件チェックリスト（業務管理の完成度）

| # | 条件 | 現状 | 判定 |
|---|------|------|:----:|
| 1 | 勤怠管理（軽め）: Userごと稼働時間記録 + Task負荷と紐付け表示 | work_logs, GET/POST worklogs（taskId で Task 紐付け） | ✅ |
| 2 | 案件撤退リマインド: Project endDate が近い場合通知 | metrics.projectEndReminder（30日以内） | ✅ |
| 3 | Release/Exit Checklist: 未完了Ticket・Evidence不足を一覧で確認 | GET /release-checklist（unfinishedTickets, evidenceShortages） | ✅ |

**ゴール:** 業務終了まで抜け漏れを防ぐ統合業務システム
