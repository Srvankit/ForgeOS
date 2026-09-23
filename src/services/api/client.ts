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
  WorkspaceMember,
  AuthResponse,
  AiChatRequest,
  AiChatResponse,
  AiConversationSummary,
  AiConversationDetail,
  GitFileNode,
  GitCommitItem,
  GitFileBlob,
  PullRequestResult,
  CheckoutSessionResponse,
  CustomerPortalResponse,
  AvailableGitHubRepository,
  RazorpayConfigResponse,
  RazorpayOrderResponse,
  CreateOrderRequest,
  VerifyPaymentRequest,
  CancelSubscriptionRequest,
} from './types';

export function getApiBaseUrl(): string {
  const envUrl = import.meta.env.VITE_API_BASE_URL;
  if (!envUrl || envUrl.trim() === '') return '/api/v1';
  const trimmed = envUrl.trim();
  if (trimmed.startsWith('/')) {
    return trimmed === '/' ? '/api/v1' : trimmed.replace(/\/+$/, '');
  }
  const url = new URL(
    trimmed.startsWith('http://') || trimmed.startsWith('https://') ? trimmed : `https://${trimmed}`
  );
  if (!url.hostname.includes('.') && typeof window !== 'undefined' && window.location.hostname.endsWith('.onrender.com')) {
    url.hostname = `${url.hostname}.onrender.com`;
  }
  const path = url.pathname === '/' ? '/api/v1' : url.pathname.replace(/\/+$/, '');
  return `${url.origin}${path}`;
}

export const API_BASE_URL = getApiBaseUrl();
export const AUTH_CHANGED_EVENT = 'forgeos:auth-changed';

export function notifyAuthChanged(): void {
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new Event(AUTH_CHANGED_EVENT));
  }
}

function getStoredToken(key: string): string | null {
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage.getItem(key);
  }
  return null;
}

function setStoredItem(key: string, val: string): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    window.localStorage.setItem(key, val);
  }
}

export function isMockApiEnabled(): boolean {
  if (import.meta.env.MODE === 'test') {
    return import.meta.env.VITE_USE_MOCK_API === 'true';
  }

  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';
  const isLocal = import.meta.env.DEV || hostname === 'localhost' || hostname === '127.0.0.1';
  return isLocal && import.meta.env.VITE_USE_MOCK_API === 'true';
}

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

let refreshRequest: Promise<boolean> | null = null;

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = getStoredToken('forgeos.refreshToken');
  if (!refreshToken) return false;

  if (!refreshRequest) {
    refreshRequest = fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
      .then(async (response) => {
        if (!response.ok) return false;
        const auth = (await response.json()) as AuthResponse;
        setStoredItem('forgeos.accessToken', auth.accessToken);
        setStoredItem('forgeos.refreshToken', auth.refreshToken);
        setStoredItem(
          'forgeos.user',
          JSON.stringify({
            id: auth.user.id,
            name: auth.user.displayName,
            email: auth.user.email,
            role: 'Owner',
          })
        );
        notifyAuthChanged();
        return true;
      })
      .catch(() => false)
      .finally(() => {
        refreshRequest = null;
      });
  }

  return refreshRequest;
}

async function request<T>(
  path: string,
  options?: RequestInit,
  allowRefresh = true,
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string> | undefined),
  };

  const accessToken = getStoredToken('forgeos.accessToken');
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (
    response.status === 401 &&
    allowRefresh &&
    !path.startsWith('/auth/') &&
    await refreshAccessToken()
  ) {
    return request<T>(path, options, false);
  }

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

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return response.json() as Promise<T>;
  }
  return response.text() as Promise<T>;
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
  if (isMockApiEnabled()) {
    return typeof fallback === 'function' ? (fallback as () => Promise<T> | T)() : fallback;
  }
  try {
    return typeof fetcher === 'function' ? await fetcher() : await fetcher;
  } catch (err) {
    console.error('API request failed:', err);
    throw err;
  }
}

export const authApi = {
  login(email: string, password: string): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/auth/login', { email, password });
  },
  register(email: string, password: string, displayName: string): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/auth/register', { email, password, displayName });
  },
  refresh(refreshToken: string): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/auth/refresh', { refreshToken });
  },
  logout(refreshToken: string): Promise<void> {
    return apiClient.post<void>('/auth/logout', { refreshToken });
  },
  async getOAuthUrl(provider: 'google' | 'github', link: boolean = false): Promise<string> {
    const query = link ? '?link=true' : '';
    const res = await apiClient.get<{ url: string } | string>(`/auth/oauth/${provider}${query}`);
    if (typeof res === 'object' && res !== null && 'url' in res) {
      return res.url;
    }
    return typeof res === 'string' ? res : `${API_BASE_URL}/auth/oauth/${provider}${query}`;
  },
  exchangeOAuthTicket(ticket: string): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/auth/oauth/exchange', { ticket });
  },
};

export const dashboardApi = {
  getDashboard(workspaceId?: string): Promise<DashboardResponse> {
    const query = workspaceId ? `?workspaceId=${encodeURIComponent(workspaceId)}` : '';
    return withFallback(() => apiClient.get<DashboardResponse>(`/dashboard${query}`), getDashboardMock);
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
      () => apiClient.get<DashboardProject[]>(`/projects?workspaceId=${encodeURIComponent(workspaceId)}`),
      getProjectsMock
    );
  },
  createProject(
    workspaceId: string,
    name: string,
    slug: string,
    description: string,
    importedFiles: string[] = [],
  ): Promise<DashboardProject> {
    return apiClient.post<DashboardProject>('/projects', {
      workspaceId,
      name,
      slug,
      description,
      importedFiles,
    });
  },
};

export const repositoryApi = {
  getGitHubStatus(): Promise<{ connected: boolean }> {
    return withFallback(
      () => apiClient.get<{ connected: boolean }>('/repositories/github/status'),
      async () => ({ connected: false })
    );
  },
  listAvailableGitHubRepositories(workspaceId: string): Promise<AvailableGitHubRepository[]> {
    return apiClient.get<AvailableGitHubRepository[]>(
      `/repositories/github?workspaceId=${encodeURIComponent(workspaceId)}`
    );
  },
  connectGitHubRepository(
    workspaceId: string,
    projectId: string,
    repositoryId: number,
  ): Promise<RepositoryItem> {
    return apiClient.post<RepositoryItem>('/repositories/github', {
      workspaceId,
      projectId,
      repositoryId: String(repositoryId),
    });
  },
  listRepositories(workspaceId: string): Promise<RepositoryItem[]> {
    return withFallback(
      () => apiClient.get<RepositoryItem[]>(`/repositories?workspaceId=${encodeURIComponent(workspaceId)}`),
      getRepositoriesMock
    );
  },
  getRepositoryTree(repoId: string, branch: string = 'main', path: string = ''): Promise<GitFileNode[]> {
    return withFallback(
      () => apiClient.get<GitFileNode[]>(`/repositories/${repoId}/tree?branch=${branch}&path=${path}`),
      async (): Promise<GitFileNode[]> => [
        { path: 'src', name: 'src', type: 'dir', size: 0, lastModified: '2 hours ago' },
        { path: 'src/index.ts', name: 'index.ts', type: 'file', size: 1420, lastModified: '2 hours ago' },
        { path: 'src/app.tsx', name: 'app.tsx', type: 'file', size: 3890, lastModified: '3 hours ago' },
        { path: 'package.json', name: 'package.json', type: 'file', size: 1080, lastModified: '1 day ago' },
        { path: 'README.md', name: 'README.md', type: 'file', size: 2400, lastModified: '3 days ago' },
      ]
    );
  },
  getRepositoryCommits(repoId: string, branch: string = 'main'): Promise<GitCommitItem[]> {
    return withFallback(
      () => apiClient.get<GitCommitItem[]>(`/repositories/${repoId}/commits?branch=${branch}`),
      async (): Promise<GitCommitItem[]> => [
        { commitHash: 'c7f9e1a', message: 'feat: implement token bucket rate limiting', author: 'Alex Mercer', timestamp: new Date().toISOString(), branch },
        { commitHash: 'b4e2d8c', message: 'fix: align database connection pool timeout parameters', author: 'Sarah Lin', timestamp: new Date(Date.now() - 3600000 * 12).toISOString(), branch },
        { commitHash: 'a9d1c3f', message: 'chore: upgrade spring boot dependencies to 3.3.4', author: 'David Kim', timestamp: new Date(Date.now() - 3600000 * 36).toISOString(), branch },
      ]
    );
  },
  getRepositoryBlob(repoId: string, path: string, branch: string = 'main'): Promise<GitFileBlob> {
    return withFallback(
      () => apiClient.get<GitFileBlob>(`/repositories/${repoId}/blob?path=${encodeURIComponent(path)}&branch=${branch}`),
      async (): Promise<GitFileBlob> => ({
        path,
        content: path.endsWith('.json')
          ? '{\n  "name": "forgeos-core",\n  "version": "1.0.0",\n  "private": true\n}'
          : '// ForgeOS Core Engine\nexport function bootstrap() {\n  return { status: "ONLINE", port: 8080 };\n}',
        language: path.endsWith('.json') ? 'json' : 'typescript',
        size: 140,
      })
    );
  },
  createAiPullRequest(
    repoId: string,
    workspaceId: string,
    branchName: string,
    title: string,
    description: string,
    diffContent?: string
  ): Promise<PullRequestResult> {
    return withFallback(
      () =>
        apiClient.post<PullRequestResult>(`/repositories/${repoId}/pull-requests`, {
          workspaceId,
          branchName,
          title,
          description,
          diffContent: diffContent || '',
        }),
      async (): Promise<PullRequestResult> => ({
        prNumber: `#${Math.floor(Math.random() * 800) + 100}`,
        title,
        sourceBranch: branchName || 'forge-ai/patch-01',
        targetBranch: 'main',
        url: `https://github.com/velorix/forgeos-service/pull/142`,
        status: 'OPEN',
        createdAt: new Date().toISOString(),
      })
    );
  },
};

export const documentationApi = {
  getDocs(workspaceId: string): Promise<DocArticle[]> {
    return withFallback(
      () => apiClient.get<DocArticle[]>(`/documentation?workspaceId=${encodeURIComponent(workspaceId)}`),
      getDocsMock
    );
  },
};

export const analyticsApi = {
  getAnalytics(workspaceId: string): Promise<AnalyticsSummary> {
    return withFallback(
      () => apiClient.get<AnalyticsSummary>(`/analytics?workspaceId=${encodeURIComponent(workspaceId)}`),
      getAnalyticsMock
    );
  },
};

export const taskApi = {
  listTasks(workspaceId: string): Promise<AgentTask[]> {
    return withFallback(
      () => apiClient.get<AgentTask[]>(`/tasks?workspaceId=${encodeURIComponent(workspaceId)}`),
      getTasksMock
    );
  },
  createTask(
    workspaceId: string,
    title: string,
    agent: string,
    status: 'COMPLETED' | 'IN_PROGRESS' | 'QUEUED' | 'FAILED' = 'QUEUED',
    progress: number = 0,
    logs?: string
  ): Promise<AgentTask> {
    return withFallback(
      () =>
        apiClient.post<AgentTask>('/tasks', {
          workspaceId,
          title,
          agent,
          status,
          progress,
          logs,
        }),
      async (): Promise<AgentTask> => ({
        id: `task-${Date.now()}`,
        title,
        status: status || 'QUEUED',
        agent: agent || 'RefactorAgent',
        progress: progress || 0,
        startTime: new Date().toISOString(),
        logs: logs || 'Task queued.',
      })
    );
  },
};

export const deploymentApi = {
  getDeployments(workspaceId: string): Promise<DeploymentRecord[]> {
    return withFallback(
      () => apiClient.get<DeploymentRecord[]>(`/deployments?workspaceId=${encodeURIComponent(workspaceId)}`),
      getDeploymentsMock
    );
  },
  createDeployment(
    workspaceId: string,
    projectId: string | null,
    projectName: string,
    environment: 'Production' | 'Staging' | 'Preview' = 'Production',
    commitHash?: string,
    status: 'SUCCESS' | 'BUILDING' | 'RUNNING' | 'PENDING' | 'FAILED' | 'ROLLED_BACK' = 'RUNNING',
    durationSeconds?: number
  ): Promise<DeploymentRecord> {
    return withFallback(
      () =>
        apiClient.post<DeploymentRecord>('/deployments', {
          workspaceId,
          projectId,
          projectName,
          environment,
          commitHash: commitHash || '',
          status: status || 'SUCCESS',
          durationSeconds: durationSeconds || 60,
        }),
      async (): Promise<DeploymentRecord> => ({
        id: `dep-${Date.now()}`,
        projectName,
        environment,
        commitHash: commitHash || 'c1a2b3d',
        status: status || 'SUCCESS',
        duration: '1m 30s',
        deployedAt: new Date().toISOString(),
      })
    );
  },
};

export const monitoringApi = {
  getMonitoring(workspaceId: string): Promise<SystemTelemetry> {
    return withFallback(
      () => apiClient.get<SystemTelemetry>(`/monitoring?workspaceId=${encodeURIComponent(workspaceId)}`),
      getMonitoringMock
    );
  },
};

export const integrationApi = {
  listIntegrations(workspaceId: string): Promise<IntegrationItem[]> {
    return withFallback(
      () => apiClient.get<IntegrationItem[]>(`/integrations?workspaceId=${encodeURIComponent(workspaceId)}`),
      getIntegrationsMock
    );
  },
};

export const billingApi = {
  getConfig(): Promise<RazorpayConfigResponse> {
    return withFallback(
      () => apiClient.get<RazorpayConfigResponse>('/billing/config'),
      async (): Promise<RazorpayConfigResponse> => ({
        keyId: 'rzp_test_placeholder',
        defaultCurrency: 'INR',
        isLive: false,
      })
    );
  },
  getBilling(workspaceId: string): Promise<BillingDetails> {
    return withFallback(
      () => apiClient.get<BillingDetails>(`/billing?workspaceId=${encodeURIComponent(workspaceId)}`),
      getBillingMock
    );
  },
  createOrder(payload: CreateOrderRequest): Promise<RazorpayOrderResponse> {
    return withFallback(
      () => apiClient.post<RazorpayOrderResponse>('/billing/order', payload),
      async (): Promise<RazorpayOrderResponse> => ({
        orderId: `order_mock_${Date.now()}`,
        amount: payload.currency === 'USD' ? 4900 : 399900,
        currency: payload.currency,
        keyId: 'rzp_test_mock',
        tier: payload.tier,
        planName: payload.tier,
        workspaceId: payload.workspaceId,
      })
    );
  },
  verifyPayment(payload: VerifyPaymentRequest): Promise<BillingDetails> {
    return withFallback(
      () => apiClient.post<BillingDetails>('/billing/verify', payload),
      async (): Promise<BillingDetails> => ({
        currentPlan: payload.tier,
        tier: payload.tier,
        billingCycle: payload.billingCycle,
        currency: payload.currency,
        status: 'ACTIVE',
        renewalDate: new Date(Date.now() + 30 * 86400000).toISOString(),
        cancelAtPeriodEnd: false,
        seatsUsed: 1,
        seatsTotal: payload.tier.toLowerCase().includes('enterprise') ? 100 : payload.tier.toLowerCase().includes('team') ? 30 : 15,
        aiTokensUsed: 0,
        aiTokensLimit: payload.tier.toLowerCase().includes('enterprise') ? 50000000 : payload.tier.toLowerCase().includes('team') ? 15000000 : 5000000,
        buildMinutesUsed: 0,
        buildMinutesLimit: payload.tier.toLowerCase().includes('enterprise') ? 50000 : payload.tier.toLowerCase().includes('team') ? 15000 : 5000,
        paymentMethod: 'Razorpay UPI/Cards/Netbanking',
        invoiceHistory: [
          {
            id: `inv_mock_${Date.now()}`,
            invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
            amount: payload.currency === 'USD' ? '$49.00' : '₹3,999.00',
            currency: payload.currency,
            status: 'PAID',
            tier: payload.tier,
            billingCycle: payload.billingCycle,
            date: new Date().toISOString(),
          },
        ],
      })
    );
  },
  cancelSubscription(workspaceId: string): Promise<BillingDetails> {
    return withFallback(
      () => apiClient.post<BillingDetails>('/billing/cancel', { workspaceId }),
      async (): Promise<BillingDetails> => ({
        currentPlan: 'Pro Tier',
        tier: 'Pro Tier',
        billingCycle: 'monthly',
        currency: 'INR',
        status: 'ACTIVE',
        renewalDate: new Date(Date.now() + 30 * 86400000).toISOString(),
        cancelAtPeriodEnd: true,
        seatsUsed: 1,
        seatsTotal: 15,
        aiTokensUsed: 0,
        aiTokensLimit: 5000000,
        buildMinutesUsed: 0,
        buildMinutesLimit: 5000,
        paymentMethod: 'Razorpay UPI/Cards/Netbanking',
        invoiceHistory: [],
      })
    );
  },
  // Backward compatibility helpers
  createCheckoutSession(
    workspaceId: string,
    tier: string,
    successUrl?: string,
    cancelUrl?: string
  ): Promise<CheckoutSessionResponse> {
    return withFallback(
      () =>
        apiClient.post<CheckoutSessionResponse>('/billing/checkout-session', {
          workspaceId,
          tier,
          successUrl: successUrl || window.location.href,
          cancelUrl: cancelUrl || window.location.href,
        }),
      async (): Promise<CheckoutSessionResponse> => ({
        sessionId: `cs_test_${Date.now()}`,
        url: `/billing?session_id=mock_${Date.now()}&tier=${encodeURIComponent(tier)}`,
        status: 'CREATED',
      })
    );
  },
  getCustomerPortal(workspaceId: string, returnUrl?: string): Promise<CustomerPortalResponse> {
    return withFallback(
      () =>
        apiClient.post<CustomerPortalResponse>(
          `/billing/customer-portal?workspaceId=${encodeURIComponent(workspaceId)}&returnUrl=${encodeURIComponent(returnUrl || window.location.href)}`
        ),
      async (): Promise<CustomerPortalResponse> => ({
        url: 'https://billing.stripe.com/p/session/mock_portal_preview',
        status: 'ACTIVE',
      })
    );
  },
  upgradePlan(workspaceId: string, tier: string): Promise<BillingDetails> {
    return withFallback(
      () =>
        apiClient.post<BillingDetails>('/billing/upgrade', {
          workspaceId,
          tier,
        }),
      async (): Promise<BillingDetails> => ({
        currentPlan: tier,
        seatsUsed: 14,
        seatsTotal: tier.toLowerCase().includes('enterprise') ? 25 : 10,
        aiTokensUsed: 1420000,
        aiTokensLimit: tier.toLowerCase().includes('enterprise') ? 10000000 : 4000000,
        buildMinutesUsed: 3420,
        buildMinutesLimit: tier.toLowerCase().includes('enterprise') ? 15000 : 5000,
        invoiceHistory: [
          { id: `INV-${Date.now()}`, amount: '$499.00', status: 'PAID', date: new Date().toISOString() },
        ],
      })
    );
  },
};

export const adminApi = {
  getAdmin(workspaceId: string): Promise<AdminSummary> {
    return withFallback(
      () => apiClient.get<AdminSummary>(`/administration?workspaceId=${encodeURIComponent(workspaceId)}`),
      getAdminMock
    );
  },
  inviteMember(
    workspaceId: string,
    email: string,
    name?: string,
    role: string = 'DEVELOPER'
  ): Promise<WorkspaceMember> {
    return withFallback(
      () =>
        apiClient.post<WorkspaceMember>('/administration/invite', {
          workspaceId,
          email,
          name,
          role,
        }),
      async (): Promise<WorkspaceMember> => ({
        userId: `usr-${Date.now()}`,
        email,
        name: name || email.split('@')[0],
        role,
        joinedAt: new Date().toISOString(),
      })
    );
  },
  removeMember(workspaceId: string, memberUserId: string): Promise<void> {
    return withFallback(
      () => apiClient.delete<void>(`/administration/members/${encodeURIComponent(memberUserId)}?workspaceId=${encodeURIComponent(workspaceId)}`),
      async (): Promise<void> => {}
    );
  },
  exportAuditLogs(workspaceId: string): Promise<string> {
    return withFallback(
      () => apiClient.get<string>(`/administration/audit-logs/export?workspaceId=${encodeURIComponent(workspaceId)}`),
      async (): Promise<string> =>
        `ID,Actor,Action,Resource,Timestamp,IP Address\n"log-101","alex@velorix.com","USER_INVITED","USER: usr-99","${new Date().toISOString()}","127.0.0.1"\n"log-102","sarah@velorix.com","DEPLOYMENT_TRIGGERED","PROD: srv-01","${new Date(Date.now() - 3600000).toISOString()}","127.0.0.1"`
    );
  },
};

export const aiApi = {
  listConversations(workspaceId: string): Promise<AiConversationSummary[]> {
    return apiClient.get<AiConversationSummary[]>(`/workspaces/${workspaceId}/ai/conversations`);
  },
  getConversation(workspaceId: string, conversationId: string): Promise<AiConversationDetail> {
    return apiClient.get<AiConversationDetail>(`/workspaces/${workspaceId}/ai/conversations/${conversationId}`);
  },
  createConversation(workspaceId: string, title?: string, model?: string): Promise<AiConversationSummary> {
    return apiClient.post<AiConversationSummary>(`/workspaces/${workspaceId}/ai/conversations`, { title, model });
  },
  deleteConversation(workspaceId: string, conversationId: string): Promise<void> {
    return apiClient.delete<void>(`/workspaces/${workspaceId}/ai/conversations/${conversationId}`);
  },
  sendChat(workspaceId: string, payload: AiChatRequest): Promise<AiChatResponse> {
    return apiClient.post<AiChatResponse>(`/workspaces/${workspaceId}/ai/chat`, payload);
  },
};