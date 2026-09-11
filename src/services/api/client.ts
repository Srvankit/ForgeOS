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

export const dashboardApi = {
  getDashboard(): Promise<DashboardResponse> {
    return apiClient.get<DashboardResponse>('/dashboard');
  },
};

export const workspaceApi = {
  listWorkspaces(): Promise<WorkspaceItem[]> {
    return apiClient.get<WorkspaceItem[]>('/workspaces');
  },
  createWorkspace(name: string): Promise<WorkspaceItem> {
    return apiClient.post<WorkspaceItem>('/workspaces', { name });
  },
};

export const projectApi = {
  listProjects(workspaceId: string): Promise<DashboardProject[]> {
    return apiClient.get<DashboardProject[]>(`/projects?workspaceId=${workspaceId}`);
  },
  createProject(workspaceId: string, name: string, slug: string, description: string): Promise<DashboardProject> {
    return apiClient.post<DashboardProject>('/projects', { workspaceId, name, slug, description });
  },
};

export const repositoryApi = {
  listRepositories(workspaceId: string): Promise<RepositoryItem[]> {
    return apiClient.get<RepositoryItem[]>(`/repositories?workspaceId=${workspaceId}`);
  },
};

export const documentationApi = {
  getDocs(workspaceId: string): Promise<DocArticle[]> {
    return apiClient.get<DocArticle[]>(`/documentation?workspaceId=${workspaceId}`);
  },
};

export const analyticsApi = {
  getAnalytics(workspaceId: string): Promise<AnalyticsSummary> {
    return apiClient.get<AnalyticsSummary>(`/analytics?workspaceId=${workspaceId}`);
  },
};

export const taskApi = {
  listTasks(workspaceId: string): Promise<AgentTask[]> {
    return apiClient.get<AgentTask[]>(`/tasks?workspaceId=${workspaceId}`);
  },
};

export const deploymentApi = {
  getDeployments(workspaceId: string): Promise<DeploymentRecord[]> {
    return apiClient.get<DeploymentRecord[]>(`/deployments?workspaceId=${workspaceId}`);
  },
};

export const monitoringApi = {
  getMonitoring(workspaceId: string): Promise<SystemTelemetry> {
    return apiClient.get<SystemTelemetry>(`/monitoring?workspaceId=${workspaceId}`);
  },
};

export const integrationApi = {
  listIntegrations(workspaceId: string): Promise<IntegrationItem[]> {
    return apiClient.get<IntegrationItem[]>(`/integrations?workspaceId=${workspaceId}`);
  },
};

export const billingApi = {
  getBilling(workspaceId: string): Promise<BillingDetails> {
    return apiClient.get<BillingDetails>(`/billing?workspaceId=${workspaceId}`);
  },
};

export const adminApi = {
  getAdmin(workspaceId: string): Promise<AdminSummary> {
    return apiClient.get<AdminSummary>(`/administration?workspaceId=${workspaceId}`);
  },
};