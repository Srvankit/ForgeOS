CREATE TABLE audit_records (
    id UUID PRIMARY KEY,
    actor_id UUID,
    workspace_id UUID,
    action VARCHAR(120) NOT NULL,
    resource_type VARCHAR(80) NOT NULL,
    resource_id VARCHAR(80),
    correlation_id VARCHAR(64),
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX idx_audit_records_workspace_id ON audit_records (workspace_id);
CREATE INDEX idx_audit_records_actor_id ON audit_records (actor_id);
CREATE INDEX idx_audit_records_created_at ON audit_records (created_at);

CREATE TABLE outbox_events (
    id UUID PRIMARY KEY,
    event_type VARCHAR(160) NOT NULL,
    aggregate_type VARCHAR(80) NOT NULL,
    aggregate_id UUID NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    published_at TIMESTAMPTZ
);

CREATE INDEX idx_outbox_events_unpublished ON outbox_events (created_at) WHERE published_at IS NULL;

CREATE TABLE webhook_receipts (
    id UUID PRIMARY KEY,
    provider VARCHAR(40) NOT NULL,
    delivery_id VARCHAR(160) NOT NULL,
    event_type VARCHAR(120),
    payload_hash VARCHAR(64) NOT NULL,
    received_at TIMESTAMPTZ NOT NULL,
    processed_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX uk_webhook_receipts_provider_delivery
    ON webhook_receipts (provider, delivery_id);
