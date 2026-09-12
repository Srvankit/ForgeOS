package com.velorix.forgeos.administration.api;

import com.velorix.forgeos.administration.application.AdminApplicationService;
import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import com.velorix.forgeos.workspace.domain.WorkspaceRole;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/administration")
@Tag(name = "Administration")
public class AdminController {

    private final WorkspaceAccessService workspaceAccessService;
    private final AdminApplicationService adminApplicationService;

    public AdminController(
            WorkspaceAccessService workspaceAccessService,
            AdminApplicationService adminApplicationService
    ) {
        this.workspaceAccessService = workspaceAccessService;
        this.adminApplicationService = adminApplicationService;
    }

    public record AuditLog(
            String id,
            String actorEmail,
            String action,
            String resource,
            Instant timestamp,
            String ipAddress
    ) {}

    public record WorkspaceMember(
            String userId,
            String email,
            String name,
            String role,
            Instant joinedAt
    ) {}

    public record AdminSummary(
            List<WorkspaceMember> members,
            List<AuditLog> auditLogs
    ) {}

    @GetMapping
    @Operation(summary = "Get admin members list and workspace audit logs")
    public AdminSummary getAdminOverview(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireRole(user, workspaceId, WorkspaceRole.ADMIN);
        return adminApplicationService.getAdminOverview(workspaceId);
    }
}
