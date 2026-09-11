package com.velorix.forgeos.analytics.api;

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

    public AnalyticsController(WorkspaceAccessService workspaceAccessService) {
        this.workspaceAccessService = workspaceAccessService;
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
        return new AnalyticsSummary(
                new DoraMetrics("14.2 / week", "42 mins", "18 mins", "1.4%"),
                List.of(
                        Map.of("day", "Mon", "commits", 45, "prs", 8),
                        Map.of("day", "Tue", "commits", 62, "prs", 12),
                        Map.of("day", "Wed", "commits", 89, "prs", 15),
                        Map.of("day", "Thu", "commits", 74, "prs", 11),
                        Map.of("day", "Fri", "commits", 95, "prs", 18),
                        Map.of("day", "Sat", "commits", 20, "prs", 2),
                        Map.of("day", "Sun", "commits", 15, "prs", 1)
                ),
                List.of(
                        Map.of("feature", "Code Generation", "timeSavedHours", 124),
                        Map.of("feature", "Automated PR Reviews", "timeSavedHours", 86),
                        Map.of("feature", "AI Debugging", "timeSavedHours", 62)
                )
        );
    }
}
