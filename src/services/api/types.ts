export type MetricUnit = 'per_week' | 'days' | 'count' | 'percent';

export type TrendDirection = 'positive' | 'negative';

export interface DashboardMetric {
  value: number;
  unit: MetricUnit;
  changePercent: number;
  trend: TrendDirection;
}

export interface DashboardActivity {
  title: string;
  repository: string;
  branch: string;
  occurredAt: string;
  status: 'success' | 'warning' | 'error' | 'info';
}

export type ProjectHealth = 'healthy' | 'attention' | 'critical';

export interface DashboardProject {
  id?: string;
  workspaceId?: string;
  name: string;
  slug: string;
  description: string;
  repositoryCount: number;
  health: ProjectHealth;
  progressPercent: number;
  importedFiles?: string[];
}

export type ServiceHealthStatus = 'operational' | 'degraded' | 'down';

export interface DashboardServiceHealth {
  name: string;
  status: ServiceHealthStatus;
  healthPercent: number;
}

export interface DashboardSystemHealth {
  scorePercent: number;
  status: ServiceHealthStatus;
  services: DashboardServiceHealth[];
}

export interface DashboardAiSummary {
  utilizationPercent: number;
  creditsUsed: number;
  status: 'on_track' | 'near_limit' | 'over_limit';
  changePercent: number;
  tokenUsage: number;
}

export interface DashboardResponse {
  metrics: {
    deploymentFrequency: DashboardMetric;
    cycleTime: DashboardMetric;
    openTasks: DashboardMetric;
    aiUtilization: DashboardMetric;
  };
  recentActivity: DashboardActivity[];
  projects: DashboardProject[];
  systemHealth: DashboardSystemHealth;
  aiSummary: DashboardAiSummary;
}

export interface WorkspaceItem {
  id: string;
  name: string;
  slug: string;
  ownerId: string;
  status: string;
  createdAt: string;
}

export interface RepositoryItem {
  id: string;
  workspaceId: string;
  projectId: string;
  name: string;
  url: string;
  defaultBranch: string;
  providerType: 'GITHUB' | 'GITLAB' | 'BITBUCKET';
  providerIdentifier: string;
  stars?: number;
  forks?: number;
  lastCommitMessage?: string;
}

export interface AvailableGitHubRepository {
  id: number;
  name: string;
  fullName: string;
  htmlUrl: string;
  defaultBranch: string;
  privateRepository: boolean;
  stars: number;
  forks: number;
}

export interface DocArticle {
  id: string;
  title: string;
  category: string;
  snippet: string;
  content: string;
  updatedAt: string;
  author: string;
}

export interface DoraMetrics {
  deploymentFrequency: string;
  leadTimeForChanges: string;
  meanTimeToRecovery: string;
  changeFailureRate: string;
}

export interface AnalyticsSummary {
  dora: DoraMetrics;
  commitTrends: { day: string; commits: number; prs: number }[];
  aiProductivityImpact: { feature: string; timeSavedHours: number }[];
}

export interface AgentTask {
  id: string;
  title: string;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'QUEUED' | 'FAILED';
  agent: string;
  progress: number;
  startTime: string;
  logs: string;
}

export interface DeploymentRecord {
  id: string;
  projectName: string;
  environment: 'Production' | 'Staging' | 'Preview';
  commitHash: string;
  status: 'SUCCESS' | 'BUILDING' | 'RUNNING' | 'PENDING' | 'FAILED' | 'ROLLED_BACK';
  duration: string;
  deployedAt: string;
}

export interface SystemTelemetry {
  cpuUsagePercent: number;
  memoryUsagePercent: number;
  p99LatencyMs: number;
  requestsPerSecond: number;
  recentErrors: { id: string; service: string; message: string; count: number; severity: string }[];
}

export interface IntegrationItem {
  id: string;
  name: string;
  category: string;
  status: 'CONNECTED' | 'DISCONNECTED';
  account: string;
  lastSync?: string;
}

export interface Invoice {
  id: string;
  invoiceNumber?: string;
  amount: string;
  currency?: string;
  status: 'PAID' | 'PENDING' | 'REFUNDED' | string;
  tier?: string;
  billingCycle?: string;
  pdfUrl?: string;
  date: string;
}

export interface BillingDetails {
  currentPlan: string;
  tier?: string;
  billingCycle?: 'monthly' | 'annual' | string;
  currency?: 'INR' | 'USD' | string;
  status?: string;
  renewalDate?: string;
  cancelAtPeriodEnd?: boolean;
  seatsUsed: number;
  seatsTotal: number;
  aiTokensUsed: number;
  aiTokensLimit: number;
  buildMinutesUsed: number;
  buildMinutesLimit: number;
  paymentMethod?: string;
  invoiceHistory: Invoice[];
}

export interface AuditLog {
  id: string;
  actorEmail: string;
  action: string;
  resource: string;
  timestamp: string;
  ipAddress: string;
}

export interface WorkspaceMember {
  userId: string;
  email: string;
  name: string;
  role: 'OWNER' | 'ADMIN' | 'MEMBER' | 'DEVELOPER' | 'VIEWER' | string;
  joinedAt: string;
}

export interface AdminSummary {
  members: WorkspaceMember[];
  auditLogs: AuditLog[];
}

export interface AuthUserSummary {
  id: string;
  email: string;
  displayName: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  user: AuthUserSummary;
}

export interface AiChatMessagePayload {
  sender: string;
  content: string;
}

export interface AiChatRequest {
  prompt: string;
  model?: string;
  conversationId?: string;
  history?: AiChatMessagePayload[];
}

export interface AiChatResponse {
  text: string;
  recommendations: string[];
  tokensUsed: number;
  model: string;
  timestamp: string;
  conversationId?: string;
}

export interface AiMessageItem {
  id: string;
  conversationId: string;
  sender: 'user' | 'assistant';
  content: string;
  model?: string;
  tokensUsed?: number;
  recommendations?: string[];
  createdAt: string;
}

export interface AiConversationSummary {
  id: string;
  title: string;
  model: string;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}

export interface AiConversationDetail {
  id: string;
  title: string;
  model: string;
  createdAt: string;
  updatedAt: string;
  messages: AiMessageItem[];
}

export interface GitFileNode {
  path: string;
  name: string;
  type: 'file' | 'dir';
  size: number;
  lastModified: string;
}

export interface GitCommitItem {
  commitHash: string;
  message: string;
  author: string;
  timestamp: string;
  branch: string;
}

export interface GitFileBlob {
  path: string;
  content: string;
  language: string;
  size: number;
}

export interface PullRequestResult {
  prNumber: string;
  title: string;
  sourceBranch: string;
  targetBranch: string;
  url: string;
  status: string;
  createdAt: string;
}

export interface CheckoutSessionResponse {
  sessionId: string;
  url: string;
  status: string;
}

export interface CustomerPortalResponse {
  url: string;
  status: string;
}

export interface RazorpayConfigResponse {
  keyId: string;
  defaultCurrency: string;
  isLive: boolean;
}

export interface RazorpayOrderResponse {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  tier: string;
  planName: string;
  workspaceId: string;
}

export interface CreateOrderRequest {
  workspaceId: string;
  tier: string;
  billingCycle: 'monthly' | 'annual';
  currency: 'INR' | 'USD';
}

export interface VerifyPaymentRequest {
  workspaceId: string;
  tier: string;
  billingCycle: 'monthly' | 'annual';
  currency: 'INR' | 'USD';
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface CancelSubscriptionRequest {
  workspaceId: string;
}