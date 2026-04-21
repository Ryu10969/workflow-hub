-- Phase2: Ticket に assignee 追加（一括変更用）、ON_HOLD は enum 値のため DB 変更なし

ALTER TABLE tickets ADD COLUMN assignee VARCHAR(255);
