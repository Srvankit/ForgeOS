import { describe, it, expect } from 'vitest';
import { withFallback, authApi } from '../services/api/client';

describe('Resilient API Client withFallback', () => {
  it('returns remote data when remote promise resolves', async () => {
    const remoteCall = Promise.resolve([{ id: 'p-1', name: 'Alpha' }]);
    const fallbackData = [{ id: 'p-default', name: 'Fallback' }];

    const result = await withFallback(remoteCall, fallbackData);
    expect(result).toEqual([{ id: 'p-1', name: 'Alpha' }]);
  });

  it('falls back seamlessly to mock data when remote promise rejects', async () => {
    const remoteCall = Promise.reject(new Error('Network error (503 Service Unavailable)'));
    const fallbackData = [{ id: 'p-default', name: 'Fallback' }];

    const result = await withFallback(remoteCall, fallbackData);
    expect(result).toEqual(fallbackData);
  });

  it('exposes authApi with OAuth operations', () => {
    expect(authApi).toBeDefined();
    expect(typeof authApi.login).toBe('function');
    expect(typeof authApi.register).toBe('function');
    expect(typeof authApi.getOAuthUrl).toBe('function');
    expect(typeof authApi.exchangeOAuthTicket).toBe('function');
  });
});
