CREATE TABLE projects (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspaces (id),
    name VARCHAR(160) NOT NULL,
    slug VARCHAR(180) NOT NULL,
    description VARCHAR(500) NOT NULL DEFAULT '',
    status VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    created_by UUID,
    updated_by UUID
);

CREATE UNIQUE INDEX uk_projects_workspace_slug ON projects (workspace_id, LOWER(slug));
CREATE INDEX idx_projects_workspace_id ON projects (workspace_id);

CREATE TABLE repositories (
    id UUID PRIMARY KEY,
    project_id UUID NOT NULL REFERENCES projects (id),
    workspace_id UUID NOT NULL REFERENCES workspaces (id),
    name VARCHAR(200) NOT NULL,
    url VARCHAR(500),
    default_branch VARCHAR(200),
    provider_type VARCHAR(32) NOT NULL,
    provider_identifier VARCHAR(300),
    sync_status VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    created_by UUID,
    updated_by UUID
);

CREATE INDEX idx_repositories_project_id ON repositories (project_id);
CREATE INDEX idx_repositories_workspace_id ON repositories (workspace_id);
