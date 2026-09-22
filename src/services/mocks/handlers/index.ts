import { dashboardMock } from './dashboard';
import { delay } from '../delay';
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
} from '../../api/types';

export async function getDashboardMock(): Promise<DashboardResponse> {
  await delay(200);
  return dashboardMock;
}

export async function getWorkspacesMock(): Promise<WorkspaceItem[]> {
  await delay(150);
  return [
    { id: 'ws-1', name: "Velorix Engineering", slug: 'velorix-eng', ownerId: 'user-1', status: 'ACTIVE', createdAt: new Date().toISOString() },
    { id: 'ws-2', name: "Acme AI Labs", slug: 'acme-ai', ownerId: 'user-1', status: 'ACTIVE', createdAt: new Date().toISOString() },
  ];
}

export async function getProjectsMock(): Promise<DashboardProject[]> {
  await delay(150);
  return [
    { id: 'p-1', name: 'ForgeOS Core Engine', slug: 'forgeos-core', description: 'AI productivity orchestrator and reactive dashboard', repositoryCount: 4, health: 'healthy', progressPercent: 88 },
    { id: 'p-2', name: 'Velorix Design System', slug: 'velorix-ui', description: 'Shared Tailwind & React component tokens', repositoryCount: 2, health: 'healthy', progressPercent: 95 },
    { id: 'p-3', name: 'Data Pipeline API', slug: 'data-pipeline', description: 'Kafka & Redis analytics event ingestion pipeline', repositoryCount: 3, health: 'attention', progressPercent: 62 },
  ];
}

export async function getRepositoriesMock(): Promise<RepositoryItem[]> {
  await delay(150);
  return [
    { id: 'repo-1', workspaceId: 'ws-1', projectId: 'p-1', name: 'forgeos-backend', url: 'https://github.com/velorix/forgeos-backend', defaultBranch: 'main', providerType: 'GITHUB', providerIdentifier: 'velorix/forgeos-backend', stars: 142, forks: 28, lastCommitMessage: 'feat: add analytics REST controllers' },
    { id: 'repo-2', workspaceId: 'ws-1', projectId: 'p-1', name: 'forgeos-web', url: 'https://github.com/velorix/forgeos-web', defaultBranch: 'main', providerType: 'GITHUB', providerIdentifier: 'velorix/forgeos-web', stars: 215, forks: 45, lastCommitMessage: 'ui: build all module dashboards' },
    { id: 'repo-3', workspaceId: 'ws-1', projectId: 'p-2', name: 'velorix-tokens', url: 'https://github.com/velorix/tokens', defaultBranch: 'main', providerType: 'GITHUB', providerIdentifier: 'velorix/tokens', stars: 89, forks: 12, lastCommitMessage: 'release: v2.1 color palette' },
  ];
}

export async function getDocsMock(): Promise<DocArticle[]> {
  await delay(150);
  return [
    { id: 'doc-1', title: 'ForgeOS Architecture Overview', category: 'Architecture', snippet: 'High-level breakdown of modular monolith design, event bus, and database schemas.', content: '# ForgeOS Architecture Overview\n\nForgeOS is built with Java 21 Spring Boot 3 on the backend and React 18 with TypeScript on the frontend...', updatedAt: new Date().toISOString(), author: 'Architecture Guild' },
    { id: 'doc-2', title: 'API Integration & Webhooks', category: 'Integrations', snippet: 'How to register webhooks, handle payload signatures, and stream live events.', content: '# Webhook Integration\n\nWebhook payloads are signed with HMAC-SHA256 headers...', updatedAt: new Date().toISOString(), author: 'DevOps Team' },
    { id: 'doc-3', title: 'AI Workspace Prompt System', category: 'AI Engine', snippet: 'Guide to crafting custom system prompts, tool functions, and context retrieval.', content: '# AI Workspace System\n\nAI agents in ForgeOS receive real-time repository context...', updatedAt: new Date().toISOString(), author: 'AI Research' },
  ];
}

export async function getAnalyticsMock(): Promise<AnalyticsSummary> {
  await delay(150);
  return {
    dora: {
      deploymentFrequency: '14.2 / week',
      leadTimeForChanges: '42 mins',
      meanTimeToRecovery: '18 mins',
      changeFailureRate: '1.4%',
    },
    commitTrends: [
      { day: 'Mon', commits: 45, prs: 8 },
      { day: 'Tue', commits: 62, prs: 12 },
      { day: 'Wed', commits: 89, prs: 15 },
      { day: 'Thu', commits: 74, prs: 11 },
      { day: 'Fri', commits: 95, prs: 18 },
      { day: 'Sat', commits: 20, prs: 2 },
      { day: 'Sun', commits: 15, prs: 1 },
    ],
    aiProductivityImpact: [
      { feature: 'Code Generation', timeSavedHours: 124 },
      { feature: 'Automated PR Reviews', timeSavedHours: 86 },
      { feature: 'AI Debugging & Fixes', timeSavedHours: 62 },
    ],
  };
}

export async function getTasksMock(): Promise<AgentTask[]> {
  await delay(150);
  return [
    { id: 'task-101', title: 'Refactor Security Module to JWT Bearer', status: 'COMPLETED', agent: 'RefactorAgent', progress: 100, startTime: new Date(Date.now() - 3600000).toISOString(), logs: '[INFO] Found 14 security classes\n[SUCCESS] Tests passed!' },
    { id: 'task-102', title: 'Generate OpenAPI Spec & TypeScript Models', status: 'IN_PROGRESS', agent: 'DocAgent', progress: 75, startTime: new Date(Date.now() - 1200000).toISOString(), logs: '[INFO] Inspecting backend routes...\n[INFO] Generating types...' },
    { id: 'task-103', title: 'Execute Dependency Vulnerability Audit', status: 'QUEUED', agent: 'SecurityAgent', progress: 0, startTime: new Date().toISOString(), logs: 'Awaiting execution slot...' },
  ];
}

export async function getDeploymentsMock(): Promise<DeploymentRecord[]> {
  await delay(150);
  return [
    { id: 'dep-901', projectName: 'forgeos-web', environment: 'Production', commitHash: 'a1b2c3d', status: 'SUCCESS', duration: '2m 14s', deployedAt: new Date(Date.now() - 1800000).toISOString() },
    { id: 'dep-902', projectName: 'forgeos-backend', environment: 'Staging', commitHash: 'e5f6g7h', status: 'SUCCESS', duration: '1m 45s', deployedAt: new Date(Date.now() - 7200000).toISOString() },
    { id: 'dep-903', projectName: 'ai-orchestrator', environment: 'Production', commitHash: 'i9j0k1l', status: 'SUCCESS', duration: '4m 10s', deployedAt: new Date(Date.now() - 86400000).toISOString() },
  ];
}

export async function getMonitoringMock(): Promise<SystemTelemetry> {
  await delay(150);
  return {
    cpuUsagePercent: 24.5,
    memoryUsagePercent: 62.1,
    p99LatencyMs: 48,
    requestsPerSecond: 1420,
    recentErrors: [
      { id: 'err-1', service: 'identity-service', message: 'JWT token signature expired', count: 4, severity: 'WARNING' },
      { id: 'err-2', service: 'ai-orchestrator', message: 'Rate limit warning from OpenAI API', count: 1, severity: 'INFO' },
    ],
  };
}

export async function getIntegrationsMock(): Promise<IntegrationItem[]> {
  await delay(150);
  return [
    { id: 'int-1', name: 'GitHub', category: 'Version Control', status: 'CONNECTED', account: 'velorix-tech', lastSync: new Date(Date.now() - 120000).toISOString() },
    { id: 'int-2', name: 'AWS Cloud', category: 'Infrastructure', status: 'CONNECTED', account: 'prod-account-9021', lastSync: new Date(Date.now() - 3600000).toISOString() },
    { id: 'int-3', name: 'Slack', category: 'Notifications', status: 'CONNECTED', account: '#engineering-alerts', lastSync: new Date(Date.now() - 900000).toISOString() },
    { id: 'int-4', name: 'PagerDuty', category: 'Incident Response', status: 'DISCONNECTED', account: '-' },
  ];
}

export async function getBillingMock(): Promise<BillingDetails> {
  await delay(150);
  return {
    currentPlan: 'Pro Tier',
    tier: 'Pro Tier',
    billingCycle: 'monthly',
    currency: 'INR',
    status: 'ACTIVE',
    renewalDate: new Date(Date.now() + 86400000 * 24).toISOString(),
    cancelAtPeriodEnd: false,
    seatsUsed: 8,
    seatsTotal: 15,
    aiTokensUsed: 1420000,
    aiTokensLimit: 5000000,
    buildMinutesUsed: 2150,
    buildMinutesLimit: 5000,
    paymentMethod: 'Razorpay UPI / Cards / Netbanking',
    invoiceHistory: [
      {
        id: 'inv_rzp_101',
        invoiceNumber: 'INV-2026-0881',
        amount: '₹3,999.00',
        currency: 'INR',
        status: 'PAID',
        tier: 'Pro Tier',
        billingCycle: 'monthly',
        date: new Date(Date.now() - 86400000 * 6).toISOString(),
      },
      {
        id: 'inv_rzp_102',
        invoiceNumber: 'INV-2026-0742',
        amount: '₹3,999.00',
        currency: 'INR',
        status: 'PAID',
        tier: 'Pro Tier',
        billingCycle: 'monthly',
        date: new Date(Date.now() - 86400000 * 36).toISOString(),
      },
    ],
  };
}

export async function getAdminMock(): Promise<AdminSummary> {
  await delay(150);
  return {
    members: [
      { userId: 'u-1', email: 'owner@velorix.com', name: 'Dev Owner', role: 'OWNER', joinedAt: new Date(Date.now() - 86400000 * 30).toISOString() },
      { userId: 'u-2', email: 'alex@velorix.com', name: 'Alex Lead', role: 'ADMIN', joinedAt: new Date(Date.now() - 86400000 * 20).toISOString() },
      { userId: 'u-3', email: 'sam@velorix.com', name: 'Sam Eng', role: 'MEMBER', joinedAt: new Date(Date.now() - 86400000 * 10).toISOString() },
    ],
    auditLogs: [
      { id: 'log-1', actorEmail: 'owner@velorix.com', action: 'workspace.member.invite', resource: 'User: sam@velorix.com', timestamp: new Date(Date.now() - 3600000).toISOString(), ipAddress: '192.168.1.100' },
      { id: 'log-2', actorEmail: 'alex@velorix.com', action: 'project.repository.link', resource: 'Repo: forgeos-web', timestamp: new Date(Date.now() - 7200000).toISOString(), ipAddress: '192.168.1.105' },
    ],
  };
}