package com.velorix.forgeos.monitoring.api;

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
@RequestMapping(ApiVersions.V1 + "/monitoring")
@Tag(name = "Monitoring")
public class MonitoringController {

    private final WorkspaceAccessService workspaceAccessService;

    public MonitoringController(WorkspaceAccessService workspaceAccessService) {
        this.workspaceAccessService = workspaceAccessService;
    }

    public record SystemTelemetry(
            double cpuUsagePercent,
            double memoryUsagePercent,
            int p99LatencyMs,
            int requestsPerSecond,
            List<Map<String, Object>> recentErrors
    ) {}

    @GetMapping
    @Operation(summary = "Get live system telemetry and error tracking data")
    public SystemTelemetry getMonitoringData(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return new SystemTelemetry(
                24.5,
                62.1,
                48,
                1420,
                List.of(
                        Map.of("id", "err-1", "service", "identity-service", "message", "JWT token signature expired", "count", 4, "severity", "WARNING"),
                        Map.of("id", "err-2", "service", "ai-orchestrator", "message", "Rate limit warning from OpenAI API", "count", 1, "severity", "INFO")
                )
        );
    }
}
