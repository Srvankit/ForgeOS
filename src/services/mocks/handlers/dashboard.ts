import type { DashboardResponse } from '../../api/types';

export const dashboardMock: DashboardResponse = {
  metrics: {
    deploymentFrequency: {
      value: 24.8,
      unit: 'per_week',
      changePercent: 18.2,
      trend: 'positive',
    },
    cycleTime: {
      value: 3.2,
      unit: 'days',
      changePercent: 8.4,
      trend: 'positive',
    },
    openTasks: {
      value: 38,
      unit: 'count',
      changePercent: 4.1,
      trend: 'negative',
    },
    aiUtilization: {
      value: 68,
      unit: 'percent',
      changePercent: 12.6,
      trend: 'positive',
    },
  },

  recentActivity: [
    {
      title: 'Payment service refactor merged',
      repository: 'forge-payments',
      branch: 'main',
      occurredAt: '2026-09-07T10:42:00Z',
      status: 'success',
    },
    {
      title: 'API latency alert resolved',
      repository: 'edge-gateway',
      branch: 'production',
      occurredAt: '2026-09-07T10:16:00Z',
      status: 'success',
    },
    {
      title: 'Design system docs updated',
      repository: 'forge-web',
      branch: 'feat/design-tokens',
      occurredAt: '2026-09-07T08:34:00Z',
      status: 'info',
    },
    {
      title: 'Database index migration opened',
      repository: 'forge-data',
      branch: 'migration/indexes',
      occurredAt: '2026-09-07T06:34:00Z',
      status: 'warning',
    },
  ],

  projects: [
    {
      name: 'Forge Web',
      slug: 'forge-web',
      description: 'Customer-facing workspace and docs',
      repositoryCount: 4,
      health: 'healthy',
      progressPercent: 82,
    },
    {
      name: 'Edge Gateway',
      slug: 'edge-gateway',
      description: 'High-throughput API gateway services',
      repositoryCount: 3,
      health: 'healthy',
      progressPercent: 64,
    },
    {
      name: 'Forge Data',
      slug: 'forge-data',
      description: 'Data platform and event processing',
      repositoryCount: 7,
      health: 'attention',
      progressPercent: 46,
    },
  ],

  systemHealth: {
    scorePercent: 98,
    status: 'operational',
    services: [
      {
        name: 'API Gateway',
        status: 'operational',
        healthPercent: 98,
      },
      {
        name: 'Web app',
        status: 'operational',
        healthPercent: 94,
      },
      {
        name: 'Workers',
        status: 'operational',
        healthPercent: 99,
      },
    ],
  },

  aiSummary: {
    utilizationPercent: 68,
    creditsUsed: 6820,
    status: 'on_track',
    changePercent: 12.6,
    tokenUsage: 8200,
  },
};