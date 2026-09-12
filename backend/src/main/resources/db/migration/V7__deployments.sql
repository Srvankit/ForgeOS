CREATE TABLE deployments (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspaces (id),
    project_id UUID REFERENCES projects (id),
    project_name VARCHAR(160) NOT NULL,
    environment VARCHAR(60) NOT NULL,
    commit_hash VARCHAR(64),
    status VARCHAR(32) NOT NULL,
    duration_seconds INT NOT NULL DEFAULT 0,
    deployed_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    created_by UUID,
    updated_by UUID
);

CREATE INDEX idx_deployments_workspace_id ON deployments (workspace_id);
CREATE INDEX idx_deployments_project_id ON deployments (project_id);
CREATE INDEX idx_deployments_deployed_at ON deployments (deployed_at);
