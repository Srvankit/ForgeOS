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
  name: string;
  slug: string;
  description: string;
  repositoryCount: number;
  health: ProjectHealth;
  progressPercent: number;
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