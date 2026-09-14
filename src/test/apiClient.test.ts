import { afterEach, describe, it, expect, vi } from 'vitest';
import { getApiBaseUrl, withFallback, authApi } from '../services/api/client';

describe('Resilient API Client withFallback', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('returns remote data when remote promise resolves', async () => {
    const remoteCall = Promise.resolve([{ id: 'p-1', name: 'Alpha' }]);
    const fallbackData = [{ id: 'p-default', name: 'Fallback' }];

    const result = await withFallback(remoteCall, fallbackData);
    expect(result).toEqual([{ id: 'p-1', name: 'Alpha' }]);
  });

  it('falls back seamlessly to mock data when remote promise rejects', async () => {
    vi.stubEnv('VITE_USE_MOCK_API', 'true');
    const remoteCall = () => Promise.reject(new Error('Network error (503 Service Unavailable)'));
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

  it('adds the API version path to a Render backend host', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'https://forgeos-backend.onrender.com');
    expect(getApiBaseUrl()).toBe('https://forgeos-backend.onrender.com/api/v1');
  });

  it('expands a host-only Render service name when running on Render', () => {
    vi.stubEnv('VITE_API_BASE_URL', 'forgeos-backend-nonv');
    vi.stubGlobal('window', { location: { hostname: 'forgeos-frontend.onrender.com' } });
    expect(getApiBaseUrl()).toBe('https://forgeos-backend-nonv.onrender.com/api/v1');
  });
});
