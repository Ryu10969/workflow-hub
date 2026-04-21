-- Phase3: 勤怠管理・案件終了日・撤退リマインド

ALTER TABLE projects ADD COLUMN end_date DATE;

CREATE TABLE work_logs (
    id BIGSERIAL PRIMARY KEY,
    project_id BIGINT NOT NULL REFERENCES projects (id),
    assignee VARCHAR(255) NOT NULL,
    task_id BIGINT REFERENCES tasks (id),
    hours DECIMAL(6,2) NOT NULL,
    logged_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX idx_work_logs_project_id ON work_logs (project_id);
CREATE INDEX idx_work_logs_assignee ON work_logs (assignee);
CREATE INDEX idx_work_logs_logged_date ON work_logs (logged_date);
