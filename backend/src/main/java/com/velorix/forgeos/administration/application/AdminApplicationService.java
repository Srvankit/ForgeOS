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

    @Transactional
    public AdminController.WorkspaceMember inviteMember(
            UUID workspaceId,
            String email,
            String name,
            String roleName,
            UUID actorId
    ) {
        String cleanEmail = email.trim().toLowerCase();
        String displayName = (name != null && !name.isBlank()) ? name.trim() : cleanEmail.split("@")[0];
        
        com.velorix.forgeos.workspace.domain.WorkspaceRole role;
        if ("DEVELOPER".equalsIgnoreCase(roleName)) {
            role = com.velorix.forgeos.workspace.domain.WorkspaceRole.MEMBER;
        } else {
            try {
                role = com.velorix.forgeos.workspace.domain.WorkspaceRole.valueOf(roleName.toUpperCase());
            } catch (Exception e) {
                role = com.velorix.forgeos.workspace.domain.WorkspaceRole.MEMBER;
            }
        }

        UserAccount user = userAccountRepository.findByEmailIgnoreCase(cleanEmail)
                .orElseGet(() -> {
                    UserAccount newUser = UserAccount.register(
                            cleanEmail,
                            UUID.randomUUID().toString(),
                            displayName
                    );
                    return userAccountRepository.save(newUser);
                });

        Optional<WorkspaceMembership> existingActive = membershipRepository
                .findByWorkspaceIdAndUserIdAndStatus(workspaceId, user.getId(), MembershipStatus.ACTIVE);

        WorkspaceMembership membership;
        if (existingActive.isPresent()) {
            membership = existingActive.get();
        } else {
            membership = WorkspaceMembership.active(workspaceId, user.getId(), role);
            membershipRepository.save(membership);
        }

        auditService.record(new com.velorix.forgeos.shared.audit.AuditEvent(
                actorId,
                workspaceId,
                "WORKSPACE_MEMBER_INVITED",
                "USER",
                user.getId().toString(),
                UUID.randomUUID().toString(),
                Map.of("email", cleanEmail, "role", role.name())
        ));

        return new AdminController.WorkspaceMember(
                user.getId().toString(),
                user.getEmail(),
                user.getDisplayName(),
                role.name(),
                membership.getCreatedAt() != null ? membership.getCreatedAt() : java.time.Instant.now()
        );
    }

    @Transactional
    public void removeMember(UUID workspaceId, UUID userId, UUID actorId) {
        membershipRepository.findByWorkspaceIdAndUserIdAndStatus(workspaceId, userId, MembershipStatus.ACTIVE)
                .ifPresent(m -> {
                    m.disable();
                    membershipRepository.save(m);

                    auditService.record(new com.velorix.forgeos.shared.audit.AuditEvent(
                            actorId,
                            workspaceId,
                            "WORKSPACE_MEMBER_REMOVED",
                            "USER",
                            userId.toString(),
                            UUID.randomUUID().toString(),
                            Map.of("userId", userId.toString())
                    ));
                });
    }

    @Transactional(readOnly = true)
    public String exportAuditLogsCsv(UUID workspaceId) {
        List<AuditService.AuditLogEntry> logs = auditService.findRecentByWorkspace(workspaceId, 500);

        List<UUID> actorIds = logs.stream().map(AuditService.AuditLogEntry::actorId).filter(Objects::nonNull).distinct().toList();
        Map<UUID, UserAccount> usersById = new HashMap<>();
        if (!actorIds.isEmpty()) {
            userAccountRepository.findAllById(actorIds).forEach(u -> usersById.put(u.getId(), u));
        }

        StringBuilder csv = new StringBuilder();
        csv.append("ID,Actor,Action,Resource,Timestamp,IP Address\n");

        for (AuditService.AuditLogEntry log : logs) {
            String actorEmail = "system@forgeos.local";
            if (log.actorId() != null && usersById.containsKey(log.actorId())) {
                actorEmail = usersById.get(log.actorId()).getEmail();
            }
            String resource = log.resourceType() + (log.resourceId() != null ? ": " + log.resourceId() : "");
            csv.append(escapeCsv(log.id().toString())).append(",")
               .append(escapeCsv(actorEmail)).append(",")
               .append(escapeCsv(log.action())).append(",")
               .append(escapeCsv(resource)).append(",")
               .append(escapeCsv(log.createdAt().toString())).append(",")
               .append("\"127.0.0.1\"\n");
        }

        return csv.toString();
    }

    private String escapeCsv(String value) {
        if (value == null) return "\"\"";
        return "\"" + value.replace("\"", "\"\"") + "\"";
    }
}
