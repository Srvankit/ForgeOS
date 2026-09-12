CREATE TABLE agent_tasks (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspaces (id),
    title VARCHAR(255) NOT NULL,
    status VARCHAR(32) NOT NULL,
    agent VARCHAR(80) NOT NULL,
    progress INT NOT NULL DEFAULT 0,
    logs TEXT,
    start_time TIMESTAMPTZ NOT NULL,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    created_by UUID,
    updated_by UUID
);

CREATE INDEX idx_agent_tasks_workspace_id ON agent_tasks (workspace_id);
CREATE INDEX idx_agent_tasks_status ON agent_tasks (status);
CREATE INDEX idx_agent_tasks_created_at ON agent_tasks (created_at);
