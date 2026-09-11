package com.velorix.forgeos.deployment.api;

import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/deployments")
@Tag(name = "Deployments")
public class DeploymentController {

    private final WorkspaceAccessService workspaceAccessService;

    public DeploymentController(WorkspaceAccessService workspaceAccessService) {
        this.workspaceAccessService = workspaceAccessService;
    }

    public record DeploymentRecord(
            String id,
            String projectName,
            String environment,
            String commitHash,
            String status,
            String duration,
            Instant deployedAt
    ) {}

    @GetMapping
    @Operation(summary = "List deployment records")
    public List<DeploymentRecord> getDeployments(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return List.of(
                new DeploymentRecord("dep-901", "forgeos-web", "Production", "a1b2c3d", "SUCCESS", "2m 14s", Instant.now().minusSeconds(1800)),
                new DeploymentRecord("dep-902", "forgeos-api", "Staging", "e5f6g7h", "SUCCESS", "1m 45s", Instant.now().minusSeconds(7200)),
                new DeploymentRecord("dep-903", "ai-orchestrator", "Production", "i9j0k1l", "SUCCESS", "4m 10s", Instant.now().minusSeconds(86400))
        );
    }
}
