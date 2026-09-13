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

    public record InviteMemberRequest(
            @jakarta.validation.constraints.NotNull UUID workspaceId,
            @jakarta.validation.constraints.NotBlank String email,
            String name,
            String role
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

    @PostMapping("/invite")
    @Operation(summary = "Invite a new member to the workspace")
    public WorkspaceMember inviteMember(
            @AuthenticationPrincipal AuthenticatedUser user,
            @jakarta.validation.Valid @RequestBody InviteMemberRequest request
    ) {
        workspaceAccessService.requireRole(user, request.workspaceId(), WorkspaceRole.ADMIN);
        return adminApplicationService.inviteMember(
                request.workspaceId(),
                request.email(),
                request.name(),
                request.role() != null ? request.role() : "DEVELOPER",
                user != null ? user.userId() : null
        );
    }

    @DeleteMapping("/members/{memberUserId}")
    @Operation(summary = "Remove a member from the workspace")
    public org.springframework.http.ResponseEntity<Void> removeMember(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId,
            @PathVariable UUID memberUserId
    ) {
        workspaceAccessService.requireRole(user, workspaceId, WorkspaceRole.ADMIN);
        adminApplicationService.removeMember(workspaceId, memberUserId, user != null ? user.userId() : null);
        return org.springframework.http.ResponseEntity.noContent().build();
    }

    @GetMapping(value = "/audit-logs/export", produces = "text/csv")
    @Operation(summary = "Export workspace audit logs as CSV")
    public org.springframework.http.ResponseEntity<String> exportAuditLogs(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireRole(user, workspaceId, WorkspaceRole.ADMIN);
        String csvData = adminApplicationService.exportAuditLogsCsv(workspaceId);
        return org.springframework.http.ResponseEntity.ok()
                .header(org.springframework.http.HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"audit-logs-" + workspaceId + ".csv\"")
                .body(csvData);
    }
}
