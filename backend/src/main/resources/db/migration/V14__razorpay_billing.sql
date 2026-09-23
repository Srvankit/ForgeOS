-- V14: Razorpay Billing, Subscriptions, and Invoices

-- 1. Alter workspace_subscriptions table
ALTER TABLE workspace_subscriptions
    ADD COLUMN IF NOT EXISTS razorpay_customer_id VARCHAR(120),
    ADD COLUMN IF NOT EXISTS razorpay_subscription_id VARCHAR(120),
    ADD COLUMN IF NOT EXISTS billing_cycle VARCHAR(20) NOT NULL DEFAULT 'monthly',
    ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    ADD COLUMN IF NOT EXISTS current_period_end TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Create workspace_invoices if it does not already exist
CREATE TABLE IF NOT EXISTS workspace_invoices (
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

-- 3. Add new columns to workspace_invoices for Razorpay tracking and multi-currency billing
ALTER TABLE workspace_invoices
    ADD COLUMN IF NOT EXISTS amount_cents BIGINT NOT NULL DEFAULT 0,
    ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'INR',
    ADD COLUMN IF NOT EXISTS razorpay_order_id VARCHAR(120),
    ADD COLUMN IF NOT EXISTS razorpay_payment_id VARCHAR(120),
    ADD COLUMN IF NOT EXISTS razorpay_signature VARCHAR(255),
    ADD COLUMN IF NOT EXISTS tier VARCHAR(60) NOT NULL DEFAULT 'Starter Tier',
    ADD COLUMN IF NOT EXISTS billing_cycle VARCHAR(20) NOT NULL DEFAULT 'monthly';

-- 4. Create processed_webhook_events table for idempotent webhooks
CREATE TABLE IF NOT EXISTS processed_webhook_events (
    event_id VARCHAR(120) PRIMARY KEY,
    event_type VARCHAR(120) NOT NULL,
    payload_hash VARCHAR(64),
    processed_at TIMESTAMPTZ NOT NULL
);

-- 5. Create performance indexes
CREATE INDEX IF NOT EXISTS idx_invoices_workspace_issued ON workspace_invoices (workspace_id, issued_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_payment_id ON workspace_invoices (razorpay_payment_id);
