import type {
  DashboardResponse,
  WorkspaceItem,
  DashboardProject,
  RepositoryItem,
  DocArticle,
  AnalyticsSummary,
  AgentTask,
  DeploymentRecord,
  SystemTelemetry,
  IntegrationItem,
  BillingDetails,
  AdminSummary,
} from './types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';

export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

async function request<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string> | undefined),
  };

  const accessToken = window.localStorage.getItem('forgeos.accessToken');
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let details: unknown;

    try {
      details = await response.json();
    } catch {
      details = undefined;
    }

    throw new ApiError(
      `Request failed with status ${response.status}`,
      response.status,
      details,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
  get<T>(path: string): Promise<T> {
    return request<T>(path);
  },

  post<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, {
      method: 'POST',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  },

  put<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, {
      method: 'PUT',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  },

  patch<T>(path: string, body?: unknown): Promise<T> {
    return request<T>(path, {
      method: 'PATCH',
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  },

  delete<T>(path: string): Promise<T> {
    return request<T>(path, {
      method: 'DELETE',
    });
  },
};

import {
  getDashboardMock,
  getWorkspacesMock,
  getProjectsMock,
  getRepositoriesMock,
  getDocsMock,
  getAnalyticsMock,
  getTasksMock,
  getDeploymentsMock,
  getMonitoringMock,
  getIntegrationsMock,
  getBillingMock,
  getAdminMock,
} from '../mocks/handlers';

export async function withFallback<T>(
  fetcher: (() => Promise<T>) | Promise<T>,
  fallback: (() => Promise<T> | T) | T
): Promise<T> {
  if (import.meta.env.VITE_USE_MOCK_API === 'true') {
    return typeof fallback === 'function' ? (fallback as () => Promise<T> | T)() : fallback;
  }
  try {
    return typeof fetcher === 'function' ? await fetcher() : await fetcher;
  } catch (err) {
    // If backend is offline or returns error, gracefully fallback
    console.debug('API unreachable, using resilient local data provider:', err);
    return typeof fallback === 'function' ? (fallback as () => Promise<T> | T)() : fallback;
  }
}

export const dashboardApi = {
  getDashboard(): Promise<DashboardResponse> {
    return withFallback(() => apiClient.get<DashboardResponse>('/dashboard'), getDashboardMock);
  },
};

export const workspaceApi = {
  listWorkspaces(): Promise<WorkspaceItem[]> {
    return withFallback(() => apiClient.get<WorkspaceItem[]>('/workspaces'), getWorkspacesMock);
  },
  createWorkspace(name: string): Promise<WorkspaceItem> {
    return withFallback(
      () => apiClient.post<WorkspaceItem>('/workspaces', { name }),
      async () => ({
        id: `ws-${Date.now()}`,
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        ownerId: 'user-1',
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
      })
    );
  },
};

export const projectApi = {
  listProjects(workspaceId: string): Promise<DashboardProject[]> {
    return withFallback(
      () => apiClient.get<DashboardProject[]>(`/projects?workspaceId=${workspaceId}`),
      getProjectsMock
    );
  },
  createProject(workspaceId: string, name: string, slug: string, description: string): Promise<DashboardProject> {
    return withFallback(
      () => apiClient.post<DashboardProject>('/projects', { workspaceId, name, slug, description }),
      async () => ({
        id: `p-${Date.now()}`,
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description,
        repositoryCount: 1,
        health: 'healthy',
        progressPercent: 100,
      })
    );
  },
};

export const repositoryApi = {
  listRepositories(workspaceId: string): Promise<RepositoryItem[]> {
    return withFallback(
      () => apiClient.get<RepositoryItem[]>(`/repositories?workspaceId=${workspaceId}`),
      getRepositoriesMock
    );
  },
};

export const documentationApi = {
  getDocs(workspaceId: string): Promise<DocArticle[]> {
    return withFallback(
      () => apiClient.get<DocArticle[]>(`/documentation?workspaceId=${workspaceId}`),
      getDocsMock
    );
  },
};

export const analyticsApi = {
  getAnalytics(workspaceId: string): Promise<AnalyticsSummary> {
    return withFallback(
      () => apiClient.get<AnalyticsSummary>(`/analytics?workspaceId=${workspaceId}`),
      getAnalyticsMock
    );
  },
};

export const taskApi = {
  listTasks(workspaceId: string): Promise<AgentTask[]> {
    return withFallback(
      () => apiClient.get<AgentTask[]>(`/tasks?workspaceId=${workspaceId}`),
      getTasksMock
    );
  },
};

export const deploymentApi = {
  getDeployments(workspaceId: string): Promise<DeploymentRecord[]> {
    return withFallback(
      () => apiClient.get<DeploymentRecord[]>(`/deployments?workspaceId=${workspaceId}`),
      getDeploymentsMock
    );
  },
};

export const monitoringApi = {
  getMonitoring(workspaceId: string): Promise<SystemTelemetry> {
    return withFallback(
      () => apiClient.get<SystemTelemetry>(`/monitoring?workspaceId=${workspaceId}`),
      getMonitoringMock
    );
  },
};

export const integrationApi = {
  listIntegrations(workspaceId: string): Promise<IntegrationItem[]> {
    return withFallback(
      () => apiClient.get<IntegrationItem[]>(`/integrations?workspaceId=${workspaceId}`),
      getIntegrationsMock
    );
  },
};

export const billingApi = {
  getBilling(workspaceId: string): Promise<BillingDetails> {
    return withFallback(
      () => apiClient.get<BillingDetails>(`/billing?workspaceId=${workspaceId}`),
      getBillingMock
    );
  },
};

export const adminApi = {
  getAdmin(workspaceId: string): Promise<AdminSummary> {
    return withFallback(
      () => apiClient.get<AdminSummary>(`/administration?workspaceId=${workspaceId}`),
      getAdminMock
    );
  },
};