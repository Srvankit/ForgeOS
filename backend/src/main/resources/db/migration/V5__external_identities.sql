CREATE TABLE user_external_identities (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    provider VARCHAR(32) NOT NULL,
    provider_subject VARCHAR(255) NOT NULL,
    provider_email VARCHAR(320),
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    created_by UUID,
    updated_by UUID
);

CREATE UNIQUE INDEX uk_user_external_identity_provider_subject
    ON user_external_identities (provider, provider_subject);

CREATE UNIQUE INDEX uk_user_external_identity_user_provider
    ON user_external_identities (user_id, provider);

CREATE INDEX idx_user_external_identities_user_id
    ON user_external_identities (user_id);