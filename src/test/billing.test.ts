import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { billingApi } from '../services/api/client';

describe('Razorpay Billing API & Services', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_USE_MOCK_API', 'true');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('exposes Razorpay billing operations', () => {
    expect(billingApi).toBeDefined();
    expect(typeof billingApi.getConfig).toBe('function');
    expect(typeof billingApi.getBilling).toBe('function');
    expect(typeof billingApi.createOrder).toBe('function');
    expect(typeof billingApi.verifyPayment).toBe('function');
    expect(typeof billingApi.cancelSubscription).toBe('function');
  });

  it('fetches billing configuration with default currency', async () => {
    const config = await billingApi.getConfig();
    expect(config).toBeDefined();
    expect(config.defaultCurrency).toBe('INR');
  });

  it('returns workspace subscription and entitlement details', async () => {
    const details = await billingApi.getBilling('test-workspace-id');
    expect(details).toBeDefined();
    expect(details.seatsTotal).toBeGreaterThan(0);
    expect(details.aiTokensLimit).toBeGreaterThan(0);
    expect(details.buildMinutesLimit).toBeGreaterThan(0);
    expect(Array.isArray(details.invoiceHistory)).toBe(true);
  });

  it('creates a server-side Razorpay order', async () => {
    const order = await billingApi.createOrder({
      workspaceId: 'test-workspace-id',
      tier: 'Pro Tier',
      billingCycle: 'monthly',
      currency: 'INR',
    });
    expect(order).toBeDefined();
    expect(order.orderId).toBeDefined();
    expect(order.tier).toBe('Pro Tier');
    expect(order.currency).toBe('INR');
  });

  it('verifies Razorpay payment signature and updates entitlements', async () => {
    const upgraded = await billingApi.verifyPayment({
      workspaceId: 'test-workspace-id',
      tier: 'Team Tier',
      billingCycle: 'annual',
      currency: 'INR',
      razorpayOrderId: 'order_test_123',
      razorpayPaymentId: 'pay_test_456',
      razorpaySignature: 'sig_test_789',
    });
    expect(upgraded).toBeDefined();
    expect(upgraded.tier).toBe('Team Tier');
    expect(upgraded.status).toBe('ACTIVE');
    expect(upgraded.seatsTotal).toBe(30);
    expect(upgraded.aiTokensLimit).toBe(15000000);
    expect(upgraded.buildMinutesLimit).toBe(15000);
  });

  it('cancels subscription renewal properly', async () => {
    const result = await billingApi.cancelSubscription('test-workspace-id');
    expect(result).toBeDefined();
    expect(result.cancelAtPeriodEnd).toBe(true);
  });
});
