-- Backlog×WBS 統一: incidents → tickets, weight, due_date, attachments

ALTER TABLE incidents RENAME TO tickets;
ALTER TABLE tickets ADD COLUMN due_date DATE;

ALTER TABLE tasks ADD COLUMN weight INT;

CREATE TABLE attachments (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL REFERENCES projects (id),
    task_id BIGINT REFERENCES tasks (id),
    ticket_id BIGINT REFERENCES tickets (id),
    title VARCHAR(255) NOT NULL,
    url TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX idx_attachments_project_id ON attachments (project_id);
CREATE INDEX idx_attachments_task_id ON attachments (task_id);
CREATE INDEX idx_attachments_ticket_id ON attachments (ticket_id);
