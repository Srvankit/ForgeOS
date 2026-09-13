CREATE TABLE workspace_subscriptions (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL UNIQUE REFERENCES workspaces (id),
    stripe_customer_id VARCHAR(120),
    stripe_subscription_id VARCHAR(120),
    tier VARCHAR(60) NOT NULL,
    status VARCHAR(32) NOT NULL,
    seats_used INT NOT NULL DEFAULT 1,
    seats_total INT NOT NULL DEFAULT 5,
    ai_tokens_used INT NOT NULL DEFAULT 0,
    ai_tokens_limit INT NOT NULL DEFAULT 1000000,
    build_minutes_used INT NOT NULL DEFAULT 0,
    build_minutes_limit INT NOT NULL DEFAULT 2000,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    created_by UUID,
    updated_by UUID
);

CREATE TABLE workspace_invoices (
    id UUID PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspaces (id),
    invoice_number VARCHAR(64) NOT NULL,
    amount VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL,
    pdf_url VARCHAR(500),
    issued_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    created_by UUID,
    updated_by UUID
);

CREATE INDEX idx_subscriptions_workspace_id ON workspace_subscriptions (workspace_id);
CREATE INDEX idx_invoices_workspace_id ON workspace_invoices (workspace_id);
