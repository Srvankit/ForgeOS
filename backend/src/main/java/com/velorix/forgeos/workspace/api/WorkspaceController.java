package com.velorix.forgeos.workspace.api;

import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import com.velorix.forgeos.workspace.application.WorkspaceProvisioningService;
import com.velorix.forgeos.workspace.domain.Workspace;
import com.velorix.forgeos.workspace.infrastructure.WorkspaceRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/workspaces")
@Tag(name = "Workspaces")
public class WorkspaceController {

    private final WorkspaceAccessService workspaceAccessService;
    private final WorkspaceProvisioningService workspaceProvisioningService;
    private final WorkspaceRepository workspaceRepository;

    public WorkspaceController(
            WorkspaceAccessService workspaceAccessService,
            WorkspaceProvisioningService workspaceProvisioningService,
            WorkspaceRepository workspaceRepository
    ) {
        this.workspaceAccessService = workspaceAccessService;
        this.workspaceProvisioningService = workspaceProvisioningService;
        this.workspaceRepository = workspaceRepository;
    }

    public record WorkspaceResponse(
            UUID id,
            String name,
            String slug,
            UUID ownerId,
            String status,
            Instant createdAt
    ) {
        public static WorkspaceResponse from(Workspace w) {
            return new WorkspaceResponse(
                    w.getId(),
                    w.getName(),
                    w.getSlug(),
                    w.getOwnerId(),
                    "ACTIVE",
                    w.getCreatedAt()
            );
        }
    }

    public record CreateWorkspaceRequest(String name) {}

    @GetMapping
    @Operation(summary = "List all workspaces for current user")
    public List<WorkspaceResponse> listWorkspaces(@AuthenticationPrincipal AuthenticatedUser user) {
        List<UUID> ids = workspaceAccessService.authorizedWorkspaceIds(user);
        return workspaceRepository.findAllById(ids)
                .stream()
                .map(WorkspaceResponse::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create/Provision a new workspace")
    public WorkspaceResponse createWorkspace(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody CreateWorkspaceRequest req
    ) {
        Workspace w = workspaceProvisioningService.provisionPersonalWorkspace(user.userId(), req.name());
        return WorkspaceResponse.from(w);
    }

    @GetMapping("/{workspaceId}")
    @Operation(summary = "Get workspace details")
    public WorkspaceResponse getWorkspace(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        Workspace w = workspaceRepository.findById(workspaceId)
                .orElseThrow(() -> new IllegalArgumentException("Workspace not found"));
        return WorkspaceResponse.from(w);
    }
}
