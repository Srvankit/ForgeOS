package com.velorix.forgeos.dashboard.api;

import java.util.List;

public record DashboardResponse(
        DashboardMetrics metrics,
        List<DashboardActivity> recentActivity,
        List<DashboardProject> projects,
        DashboardSystemHealth systemHealth,
        DashboardAiSummary aiSummary
) {
    public record DashboardMetrics(
            DashboardMetric deploymentFrequency,
            DashboardMetric cycleTime,
            DashboardMetric openTasks,
            DashboardMetric aiUtilization
    ) {
    }
}
