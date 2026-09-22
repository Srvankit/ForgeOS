import {
  ApiCollection,
  ApiEnvironment,
  ApiHistoryItem,
  ApiRequestTab,
  KeyValueItem,
} from './types';

const STORAGE_KEYS = {
  COLLECTIONS: (wsId: string) => `forgeos_${wsId}_api_collections`,
  HISTORY: (wsId: string) => `forgeos_${wsId}_api_history`,
  ENVIRONMENTS: (wsId: string) => `forgeos_${wsId}_api_environments`,
  ACTIVE_ENV: (wsId: string) => `forgeos_${wsId}_api_active_env`,
  TABS: (wsId: string) => `forgeos_${wsId}_api_tabs`,
  ACTIVE_TAB: (wsId: string) => `forgeos_${wsId}_api_active_tab`,
};

export function createDefaultTab(): ApiRequestTab {
  return {
    id: 'tab-default-1',
    name: 'Get Post #1',
    method: 'GET',
    url: 'https://jsonplaceholder.typicode.com/posts/1',
    params: [
      { id: 'p-1', key: '', value: '', enabled: true, description: '' },
    ],
    headers: [
      { id: 'h-1', key: 'Accept', value: 'application/json', enabled: true },
      { id: 'h-2', key: '', value: '', enabled: true },
    ],
    auth: { type: 'none' },
    body: {
      type: 'none',
      jsonText: '{\n  \n}',
      rawText: '',
      urlencoded: [{ id: 'u-1', key: '', value: '', enabled: true }],
      formData: [{ id: 'f-1', key: '', value: '', enabled: true }],
    },
    isDirty: false,
    response: null,
    isSending: false,
    error: null,
  };
}

export function getDefaultCollections(): ApiCollection[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'col-jsonplaceholder',
      name: 'JSONPlaceholder API',
      description: 'Public REST API example for testing and prototyping',
      createdAt: now,
      updatedAt: now,
      requests: [
        {
          id: 'req-jp-1',
          name: 'Get Post #1',
          description: 'Fetch post details by ID',
          method: 'GET',
          url: 'https://jsonplaceholder.typicode.com/posts/1',
          params: [],
          headers: [
            { id: 'h-jp-1', key: 'Accept', value: 'application/json', enabled: true },
          ],
          auth: { type: 'none' },
          body: { type: 'none' },
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'req-jp-2',
          name: 'Create Post',
          description: 'Submit a new post item',
          method: 'POST',
          url: 'https://jsonplaceholder.typicode.com/posts',
          params: [],
          headers: [
            { id: 'h-jp-2', key: 'Content-Type', value: 'application/json', enabled: true },
            { id: 'h-jp-3', key: 'Accept', value: 'application/json', enabled: true },
          ],
          auth: { type: 'none' },
          body: {
            type: 'json',
            jsonText: JSON.stringify(
              {
                title: 'ForgeOS Cloud Orchestration',
                body: 'Autonomous deployment pipelines with automated safety verification.',
                userId: 1,
              },
              null,
              2
            ),
          },
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'req-jp-3',
          name: 'List Comments for Post #1',
          description: 'Get comments attached to post',
          method: 'GET',
          url: 'https://jsonplaceholder.typicode.com/posts/1/comments',
          params: [
            { id: 'p-jp-1', key: 'postId', value: '1', enabled: true },
          ],
          headers: [
            { id: 'h-jp-4', key: 'Accept', value: 'application/json', enabled: true },
          ],
          auth: { type: 'none' },
          body: { type: 'none' },
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
    {
      id: 'col-httpbin',
      name: 'HTTPBin Echo & Utilities',
      description: 'HTTP request & response testing service',
      createdAt: now,
      updatedAt: now,
      requests: [
        {
          id: 'req-hb-1',
          name: 'Inspect Request Headers',
          description: 'Echo back incoming HTTP headers',
          method: 'GET',
          url: 'https://httpbin.org/headers',
          params: [],
          headers: [
            { id: 'h-hb-1', key: 'X-ForgeOS-Client', value: 'API-Studio-v2', enabled: true },
          ],
          auth: { type: 'none' },
          body: { type: 'none' },
          createdAt: now,
          updatedAt: now,
        },
        {
          id: 'req-hb-2',
          name: 'Post JSON Payload',
          description: 'Echo back JSON body payload',
          method: 'POST',
          url: 'https://httpbin.org/post',
          params: [],
          headers: [
            { id: 'h-hb-2', key: 'Content-Type', value: 'application/json', enabled: true },
          ],
          auth: { type: 'none' },
          body: {
            type: 'json',
            jsonText: JSON.stringify(
              {
                service: 'ForgeOS API Studio',
                environment: 'Production',
                status: 'operational',
              },
              null,
              2
            ),
          },
          createdAt: now,
          updatedAt: now,
        },
      ],
    },
  ];
}

export function getDefaultEnvironments(): ApiEnvironment[] {
  return [
    {
      id: 'env-default',
      name: 'Global Variables',
      variables: [
        { id: 'v-1', key: 'baseUrl', value: 'https://jsonplaceholder.typicode.com', enabled: true, description: 'Base API domain' },
        { id: 'v-2', key: 'apiVersion', value: 'v1', enabled: true, description: 'API version identifier' },
      ],
    },
  ];
}

export function loadStoredCollections(workspaceId: string): ApiCollection[] {
  if (typeof window === 'undefined' || !window.localStorage) return getDefaultCollections();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COLLECTIONS(workspaceId));
    if (!raw) {
      const defaults = getDefaultCollections();
      saveStoredCollections(workspaceId, defaults);
      return defaults;
    }
    return JSON.parse(raw);
  } catch {
    return getDefaultCollections();
  }
}

export function saveStoredCollections(workspaceId: string, collections: ApiCollection[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    localStorage.setItem(STORAGE_KEYS.COLLECTIONS(workspaceId), JSON.stringify(collections));
  } catch (err) {
    console.error('Failed to save collections:', err);
  }
}

export function loadStoredHistory(workspaceId: string): ApiHistoryItem[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HISTORY(workspaceId));
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveStoredHistory(workspaceId: string, history: ApiHistoryItem[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    // Keep max 50 recent items
    localStorage.setItem(STORAGE_KEYS.HISTORY(workspaceId), JSON.stringify(history.slice(0, 50)));
  } catch (err) {
    console.error('Failed to save history:', err);
  }
}

export function loadStoredEnvironments(workspaceId: string): ApiEnvironment[] {
  if (typeof window === 'undefined' || !window.localStorage) return getDefaultEnvironments();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ENVIRONMENTS(workspaceId));
    if (!raw) {
      const defaults = getDefaultEnvironments();
      saveStoredEnvironments(workspaceId, defaults);
      return defaults;
    }
    return JSON.parse(raw);
  } catch {
    return getDefaultEnvironments();
  }
}

export function saveStoredEnvironments(workspaceId: string, environments: ApiEnvironment[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    localStorage.setItem(STORAGE_KEYS.ENVIRONMENTS(workspaceId), JSON.stringify(environments));
  } catch (err) {
    console.error('Failed to save environments:', err);
  }
}

export function loadStoredTabs(workspaceId: string): ApiRequestTab[] {
  if (typeof window === 'undefined' || !window.localStorage) return [createDefaultTab()];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.TABS(workspaceId));
    if (!raw) {
      const defaultTab = createDefaultTab();
      saveStoredTabs(workspaceId, [defaultTab]);
      return [defaultTab];
    }
    const tabs: ApiRequestTab[] = JSON.parse(raw);
    return tabs.length > 0 ? tabs : [createDefaultTab()];
  } catch {
    return [createDefaultTab()];
  }
}

export function saveStoredTabs(workspaceId: string, tabs: ApiRequestTab[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    // Strip responses to save storage space
    const serialized = tabs.map((t) => ({ ...t, response: null, isSending: false, error: null }));
    localStorage.setItem(STORAGE_KEYS.TABS(workspaceId), JSON.stringify(serialized));
  } catch (err) {
    console.error('Failed to save tabs:', err);
  }
}

// Variable substitution helper (e.g. {{baseUrl}} -> https://...)
export function resolveVariables(template: string, environment?: ApiEnvironment): string {
  if (!template || !template.includes('{{')) return template;
  if (!environment || !environment.variables) return template;

  let result = template;
  environment.variables.forEach((v) => {
    if (v.enabled && v.key.trim()) {
      const regex = new RegExp(`{{\\s*${v.key.trim()}\\s*}}`, 'g');
      result = result.replace(regex, v.value);
    }
  });
  return result;
}

// cURL Generator
export function generateCurlCommand(
  tab: ApiRequestTab,
  resolvedUrl: string,
  resolvedHeaders: Record<string, string>,
  resolvedBody?: string
): string {
  const parts: string[] = ['curl'];

  if (tab.method !== 'GET') {
    parts.push(`-X ${tab.method}`);
  }

  parts.push(`"${resolvedUrl}"`);

  Object.entries(resolvedHeaders).forEach(([k, v]) => {
    parts.push(`-H "${k}: ${v}"`);
  });

  if (tab.auth.type === 'bearer' && tab.auth.bearerToken) {
    parts.push(`-H "Authorization: Bearer ${tab.auth.bearerToken}"`);
  } else if (tab.auth.type === 'basic' && tab.auth.basicUsername) {
    parts.push(`-u "${tab.auth.basicUsername}:${tab.auth.basicPassword || ''}"`);
  }

  if (resolvedBody && tab.method !== 'GET' && tab.method !== 'HEAD') {
    // Escape quotes for shell
    const escaped = resolvedBody.replace(/"/g, '\\"');
    parts.push(`-d "${escaped}"`);
  }

  return parts.join(' \\\n  ');
}
