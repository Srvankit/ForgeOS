package com.velorix.forgeos.analytics.api;

import com.velorix.forgeos.analytics.application.AnalyticsApplicationService;
import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/analytics")
@Tag(name = "Analytics")
public class AnalyticsController {

    private final WorkspaceAccessService workspaceAccessService;
    private final AnalyticsApplicationService analyticsApplicationService;

    public AnalyticsController(
            WorkspaceAccessService workspaceAccessService,
            AnalyticsApplicationService analyticsApplicationService
    ) {
        this.workspaceAccessService = workspaceAccessService;
        this.analyticsApplicationService = analyticsApplicationService;
    }

    public record DoraMetrics(
            String deploymentFrequency,
            String leadTimeForChanges,
            String meanTimeToRecovery,
            String changeFailureRate
    ) {}

    public record AnalyticsSummary(
            DoraMetrics dora,
            List<Map<String, Object>> commitTrends,
            List<Map<String, Object>> aiProductivityImpact
    ) {}

    @GetMapping
    @Operation(summary = "Get velocity and engineering performance metrics")
    public AnalyticsSummary getAnalytics(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return analyticsApplicationService.getAnalyticsSummary(workspaceId);
    }
}
