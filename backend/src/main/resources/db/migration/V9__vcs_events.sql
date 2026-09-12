CREATE TABLE vcs_events (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspaces (id),
    repository_id UUID REFERENCES repositories (id),
    event_type VARCHAR(50) NOT NULL,
    actor VARCHAR(120) NOT NULL,
    message VARCHAR(500),
    branch VARCHAR(200),
    commit_hash VARCHAR(64),
    occurred_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    created_by UUID,
    updated_by UUID
);

CREATE INDEX idx_vcs_events_workspace_id ON vcs_events (workspace_id);
CREATE INDEX idx_vcs_events_repository_id ON vcs_events (repository_id);
CREATE INDEX idx_vcs_events_occurred_at ON vcs_events (occurred_at);
