package com.velorix.forgeos.dashboard.application;

import com.velorix.forgeos.dashboard.api.DashboardActivity;
import com.velorix.forgeos.dashboard.api.DashboardAiSummary;
import com.velorix.forgeos.dashboard.api.DashboardResponse;
import com.velorix.forgeos.dashboard.api.DashboardSystemHealth;

import java.util.List;
import java.util.UUID;

public interface DashboardReadModel {

    DashboardResponse.DashboardMetrics metrics(UUID workspaceId);

    List<DashboardActivity> recentActivity(UUID workspaceId);

    DashboardSystemHealth systemHealth(UUID workspaceId);

    DashboardAiSummary aiSummary(UUID workspaceId);
}
