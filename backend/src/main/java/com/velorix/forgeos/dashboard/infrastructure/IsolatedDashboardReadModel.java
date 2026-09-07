package com.velorix.forgeos.dashboard.infrastructure;

import com.velorix.forgeos.dashboard.api.DashboardActivity;
import com.velorix.forgeos.dashboard.api.DashboardAiSummary;
import com.velorix.forgeos.dashboard.api.DashboardMetric;
import com.velorix.forgeos.dashboard.api.DashboardResponse;
import com.velorix.forgeos.dashboard.api.DashboardSystemHealth;
import com.velorix.forgeos.dashboard.api.MetricUnit;
import com.velorix.forgeos.dashboard.api.TrendDirection;
import com.velorix.forgeos.dashboard.application.DashboardReadModel;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.UUID;

/**
 * Isolated, non-authoritative dashboard sample data used until analytics domains exist.
 * Values are not persisted and must not be treated as production metrics.
 */
@Component
public class IsolatedDashboardReadModel implements DashboardReadModel {

    @Override
    public DashboardResponse.DashboardMetrics metrics(UUID workspaceId) {
        return new DashboardResponse.DashboardMetrics(
                new DashboardMetric(0, MetricUnit.PER_WEEK, 0, TrendDirection.POSITIVE),
                new DashboardMetric(0, MetricUnit.DAYS, 0, TrendDirection.POSITIVE),
                new DashboardMetric(0, MetricUnit.COUNT, 0, TrendDirection.NEGATIVE),
                new DashboardMetric(0, MetricUnit.PERCENT, 0, TrendDirection.POSITIVE)
        );
    }

    @Override
    public List<DashboardActivity> recentActivity(UUID workspaceId) {
        return List.of();
    }

    @Override
    public DashboardSystemHealth systemHealth(UUID workspaceId) {
        return new DashboardSystemHealth(
                100,
                DashboardSystemHealth.ServiceHealthStatus.OPERATIONAL,
                List.of(
                        new DashboardSystemHealth.DashboardServiceHealth("API", DashboardSystemHealth.ServiceHealthStatus.OPERATIONAL, 100),
                        new DashboardSystemHealth.DashboardServiceHealth("Web app", DashboardSystemHealth.ServiceHealthStatus.OPERATIONAL, 100),
                        new DashboardSystemHealth.DashboardServiceHealth("Workers", DashboardSystemHealth.ServiceHealthStatus.OPERATIONAL, 100)
                )
        );
    }

    @Override
    public DashboardAiSummary aiSummary(UUID workspaceId) {
        return new DashboardAiSummary(0, 0, DashboardAiSummary.AiSummaryStatus.ON_TRACK, 0, 0);
    }
}
