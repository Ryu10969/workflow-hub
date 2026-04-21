-- Phase1: WBS完了条件・Admin承認・Task-Ticket紐付け

ALTER TABLE tickets ADD COLUMN task_id BIGINT REFERENCES tasks (id);
CREATE INDEX idx_tickets_task_id ON tickets (task_id);

ALTER TABLE tasks ADD COLUMN admin_approved_completion BOOLEAN NOT NULL DEFAULT FALSE;
