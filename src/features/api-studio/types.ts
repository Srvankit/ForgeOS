export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

export interface KeyValueItem {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
  description?: string;
}

export type AuthType = 'none' | 'bearer' | 'basic' | 'apiKey';

export interface ApiAuthConfig {
  type: AuthType;
  bearerToken?: string;
  basicUsername?: string;
  basicPassword?: string;
  apiKeyKey?: string;
  apiKeyValue?: string;
  apiKeyAddTo?: 'header' | 'query';
}

export type BodyType = 'none' | 'json' | 'raw' | 'urlencoded' | 'form-data';

export interface ApiBodyConfig {
  type: BodyType;
  rawText?: string;
  jsonText?: string;
  urlencoded?: KeyValueItem[];
  formData?: KeyValueItem[];
}

export interface ApiResponseState {
  status: number;
  statusText: string;
  headers: Record<string, string[]>;
  body: string;
  durationMs: number;
  sizeBytes: number;
  timestamp: string;
}

export interface ApiRequestTab {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  params: KeyValueItem[];
  headers: KeyValueItem[];
  auth: ApiAuthConfig;
  body: ApiBodyConfig;
  isDirty?: boolean;
  collectionId?: string;
  folderId?: string;
  response?: ApiResponseState | null;
  isSending?: boolean;
  error?: string | null;
}

export interface ApiRequestItem {
  id: string;
  name: string;
  description?: string;
  method: HttpMethod;
  url: string;
  params: KeyValueItem[];
  headers: KeyValueItem[];
  auth: ApiAuthConfig;
  body: ApiBodyConfig;
  folderId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiFolder {
  id: string;
  name: string;
  requests: ApiRequestItem[];
}

export interface ApiCollection {
  id: string;
  name: string;
  description?: string;
  requests: ApiRequestItem[];
  folders?: ApiFolder[];
  createdAt: string;
  updatedAt: string;
}

export interface ApiHistoryItem {
  id: string;
  request: {
    method: HttpMethod;
    url: string;
    name?: string;
  };
  status: number;
  durationMs: number;
  sizeBytes: number;
  timestamp: string;
  snapshot: {
    method: HttpMethod;
    url: string;
    params: KeyValueItem[];
    headers: KeyValueItem[];
    auth: ApiAuthConfig;
    body: ApiBodyConfig;
  };
}

export interface ApiEnvironment {
  id: string;
  name: string;
  variables: KeyValueItem[];
}
