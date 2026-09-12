package com.velorix.forgeos.administration.application;

import com.velorix.forgeos.administration.api.AdminController;
import com.velorix.forgeos.identity.domain.UserAccount;
import com.velorix.forgeos.identity.infrastructure.UserAccountRepository;
import com.velorix.forgeos.shared.audit.AuditService;
import com.velorix.forgeos.workspace.domain.MembershipStatus;
import com.velorix.forgeos.workspace.domain.WorkspaceMembership;
import com.velorix.forgeos.workspace.infrastructure.WorkspaceMembershipRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class AdminApplicationService {

    private final WorkspaceMembershipRepository membershipRepository;
    private final UserAccountRepository userAccountRepository;
    private final AuditService auditService;

    public AdminApplicationService(
            WorkspaceMembershipRepository membershipRepository,
            UserAccountRepository userAccountRepository,
            AuditService auditService
    ) {
        this.membershipRepository = membershipRepository;
        this.userAccountRepository = userAccountRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public AdminController.AdminSummary getAdminOverview(UUID workspaceId) {
        List<WorkspaceMembership> memberships = membershipRepository.findByWorkspaceIdAndStatusOrderByCreatedAtAsc(
                workspaceId,
                MembershipStatus.ACTIVE
        );

        List<UUID> userIds = memberships.stream().map(WorkspaceMembership::getUserId).toList();
        Map<UUID, UserAccount> usersById = new HashMap<>();
        if (!userIds.isEmpty()) {
            userAccountRepository.findAllById(userIds).forEach(u -> usersById.put(u.getId(), u));
        }

        List<AdminController.WorkspaceMember> members = memberships.stream().map(m -> {
            UserAccount user = usersById.get(m.getUserId());
            String email = user != null ? user.getEmail() : "member@forgeos.local";
            String name = user != null ? user.getDisplayName() : "Workspace Member";
            return new AdminController.WorkspaceMember(
                    m.getUserId().toString(),
                    email,
                    name,
                    m.getRole().name(),
                    m.getCreatedAt()
            );
        }).toList();

        List<AuditService.AuditLogEntry> rawLogs = auditService.findRecentByWorkspace(workspaceId, 25);
        List<AdminController.AuditLog> auditLogs = rawLogs.stream().map(log -> {
            UserAccount actor = log.actorId() != null ? usersById.get(log.actorId()) : null;
            String actorEmail = actor != null ? actor.getEmail() : "system@forgeos.local";
            String resource = log.resourceType() + (log.resourceId() != null ? ": " + log.resourceId() : "");
            return new AdminController.AuditLog(
                    log.id().toString(),
                    actorEmail,
                    log.action(),
                    resource,
                    log.createdAt(),
                    "127.0.0.1"
            );
        }).toList();

        return new AdminController.AdminSummary(members, auditLogs);
    }
}
