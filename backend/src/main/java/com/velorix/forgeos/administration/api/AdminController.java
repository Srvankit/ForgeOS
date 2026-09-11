package com.velorix.forgeos.administration.api;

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

    public AdminController(WorkspaceAccessService workspaceAccessService) {
        this.workspaceAccessService = workspaceAccessService;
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
        return new AdminSummary(
                List.of(
                        new WorkspaceMember(user.userId().toString(), user.email(), "Dev Owner", "OWNER", Instant.now().minusSeconds(86400 * 30)),
                        new WorkspaceMember(UUID.randomUUID().toString(), "alex@velorix.com", "Alex Tech Lead", "ADMIN", Instant.now().minusSeconds(86400 * 20)),
                        new WorkspaceMember(UUID.randomUUID().toString(), "sam@velorix.com", "Sam Engineer", "MEMBER", Instant.now().minusSeconds(86400 * 10))
                ),
                List.of(
                        new AuditLog("log-1", user.email(), "workspace.member.invite", "User: sam@velorix.com", Instant.now().minusSeconds(3600), "192.168.1.100"),
                        new AuditLog("log-2", "alex@velorix.com", "project.repository.link", "Repo: forgeos-web", Instant.now().minusSeconds(7200), "192.168.1.105")
                )
        );
    }
}
