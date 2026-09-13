package com.velorix.forgeos.deployment.api;

import com.velorix.forgeos.deployment.application.DeploymentApplicationService;
import com.velorix.forgeos.deployment.domain.Deployment;
import com.velorix.forgeos.deployment.domain.DeploymentStatus;
import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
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
    private final DeploymentApplicationService deploymentApplicationService;

    public DeploymentController(
            WorkspaceAccessService workspaceAccessService,
            DeploymentApplicationService deploymentApplicationService
    ) {
        this.workspaceAccessService = workspaceAccessService;
        this.deploymentApplicationService = deploymentApplicationService;
    }

    public record DeploymentRecord(
            String id,
            String projectName,
            String environment,
            String commitHash,
            String status,
            String duration,
            Instant deployedAt
    ) {
        public static DeploymentRecord from(Deployment d) {
            return new DeploymentRecord(
                    d.getId().toString(),
                    d.getProjectName(),
                    d.getEnvironment(),
                    d.getCommitHash(),
                    d.getStatus().name(),
                    formatDuration(d.getDurationSeconds()),
                    d.getDeployedAt()
            );
        }

        private static String formatDuration(int totalSeconds) {
            if (totalSeconds <= 0) return "< 1m";
            int minutes = totalSeconds / 60;
            int seconds = totalSeconds % 60;
            if (minutes == 0) return seconds + "s";
            return minutes + "m " + seconds + "s";
        }
    }

    public record CreateDeploymentRequest(
            UUID workspaceId,
            UUID projectId,
            String projectName,
            String environment,
            String commitHash,
            String status,
            Integer durationSeconds
    ) {}

    @GetMapping
    @Operation(summary = "List deployment records")
    public List<DeploymentRecord> getDeployments(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return deploymentApplicationService.listByWorkspace(workspaceId)
                .stream()
                .map(DeploymentRecord::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Record a new deployment")
    public DeploymentRecord createDeployment(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody CreateDeploymentRequest req
    ) {
        workspaceAccessService.requireMembership(user, req.workspaceId());
        DeploymentStatus status;
        try {
            status = req.status() != null && !req.status().isBlank() ? DeploymentStatus.valueOf(req.status().toUpperCase()) : DeploymentStatus.RUNNING;
        } catch (IllegalArgumentException e) {
            status = DeploymentStatus.RUNNING;
        }

        Deployment d = deploymentApplicationService.recordDeployment(
                req.workspaceId(),
                req.projectId(),
                req.projectName(),
                req.environment(),
                req.commitHash(),
                status,
                req.durationSeconds() != null ? req.durationSeconds() : 60,
                Instant.now()
        );
        return DeploymentRecord.from(d);
    }
}
