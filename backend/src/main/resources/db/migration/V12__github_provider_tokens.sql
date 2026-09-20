-- Provider access tokens are encrypted before persistence and are never exposed by API responses.
ALTER TABLE user_external_identities
    ADD COLUMN IF NOT EXISTS encrypted_access_token VARCHAR(4096);
