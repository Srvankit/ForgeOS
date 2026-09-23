CREATE TABLE ai_conversations (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspaces (id),
    title VARCHAR(255) NOT NULL,
    model VARCHAR(80),
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    created_by UUID,
    updated_by UUID
);

CREATE INDEX idx_ai_conversations_workspace_id ON ai_conversations (workspace_id);
CREATE INDEX idx_ai_conversations_updated_at ON ai_conversations (updated_at);

CREATE TABLE ai_messages (
    id UUID PRIMARY KEY,
    conversation_id UUID NOT NULL REFERENCES ai_conversations (id) ON DELETE CASCADE,
    sender VARCHAR(32) NOT NULL,
    content TEXT NOT NULL,
    model VARCHAR(80),
    tokens_used INT DEFAULT 0,
    recommendations TEXT,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_ai_messages_conversation_id ON ai_messages (conversation_id);
CREATE INDEX idx_ai_messages_created_at ON ai_messages (created_at);
