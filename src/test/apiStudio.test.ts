import { describe, it, expect } from 'vitest';
import {
  createDefaultTab,
  getDefaultCollections,
  getDefaultEnvironments,
  resolveVariables,
  generateCurlCommand,
} from '../features/api-studio/storage';

describe('ForgeOS API Studio Storage & Utilities', () => {
  it('creates default tab pointing to JSONPlaceholder public test endpoint', () => {
    const tab = createDefaultTab();
    expect(tab.method).toBe('GET');
    expect(tab.url).toBe('https://jsonplaceholder.typicode.com/posts/1');
    expect(tab.name).toBe('Get Post #1');
    expect(tab.headers.some((h) => h.key === 'Accept' && h.value === 'application/json')).toBe(true);
  });

  it('provides rich preloaded public API collections', () => {
    const collections = getDefaultCollections();
    expect(collections.length).toBeGreaterThanOrEqual(2);

    const jpCol = collections.find((c) => c.name.includes('JSONPlaceholder'));
    expect(jpCol).toBeDefined();
    expect(jpCol?.requests.length).toBeGreaterThanOrEqual(2);
    expect(jpCol?.requests[0].url).toContain('jsonplaceholder.typicode.com');

    const httpbinCol = collections.find((c) => c.name.includes('HTTPBin'));
    expect(httpbinCol).toBeDefined();
    expect(httpbinCol?.requests.length).toBeGreaterThanOrEqual(1);
  });

  it('correctly resolves environment variables in URLs and headers', () => {
    const env = {
      id: 'env-test',
      name: 'Test Environment',
      variables: [
        { id: '1', key: 'baseUrl', value: 'https://api.example.com', enabled: true },
        { id: '2', key: 'userId', value: '42', enabled: true },
        { id: '3', key: 'disabledVar', value: 'hidden', enabled: false },
      ],
    };

    const template = '{{baseUrl}}/users/{{userId}}?disabled={{disabledVar}}';
    const resolved = resolveVariables(template, env);
    expect(resolved).toBe('https://api.example.com/users/42?disabled={{disabledVar}}');
  });

  it('generates accurate cURL commands for requests', () => {
    const tab = createDefaultTab();
    tab.method = 'POST';
    tab.auth = { type: 'bearer', bearerToken: 'secret-token-123' };

    const curl = generateCurlCommand(
      tab,
      'https://jsonplaceholder.typicode.com/posts',
      { 'Content-Type': 'application/json' },
      '{"title":"test"}'
    );

    expect(curl).toContain('curl');
    expect(curl).toContain('-X POST');
    expect(curl).toContain('"https://jsonplaceholder.typicode.com/posts"');
    expect(curl).toContain('Authorization: Bearer secret-token-123');
    expect(curl).toContain('-d "{\\"title\\":\\"test\\"}"');
  });
});
