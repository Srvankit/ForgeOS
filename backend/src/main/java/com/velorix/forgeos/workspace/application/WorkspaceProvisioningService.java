package com.velorix.forgeos.workspace.application;

import com.velorix.forgeos.shared.audit.AuditEvent;
import com.velorix.forgeos.shared.audit.AuditService;
import com.velorix.forgeos.shared.observability.CorrelationIdHolder;
import com.velorix.forgeos.workspace.domain.Workspace;
import com.velorix.forgeos.workspace.domain.WorkspaceMembership;
import com.velorix.forgeos.workspace.domain.WorkspaceRole;
import com.velorix.forgeos.workspace.infrastructure.WorkspaceMembershipRepository;
import com.velorix.forgeos.workspace.infrastructure.WorkspaceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;
import java.util.Map;
import java.util.UUID;

@Service
public class WorkspaceProvisioningService {

    private final WorkspaceRepository workspaceRepository;
    private final WorkspaceMembershipRepository membershipRepository;
    private final AuditService auditService;

    public WorkspaceProvisioningService(
            WorkspaceRepository workspaceRepository,
            WorkspaceMembershipRepository membershipRepository,
            AuditService auditService
    ) {
        this.workspaceRepository = workspaceRepository;
        this.membershipRepository = membershipRepository;
        this.auditService = auditService;
    }

    @Transactional
    public Workspace provisionPersonalWorkspace(UUID ownerId, String displayName) {
        String slug = uniqueSlug(displayName);
        Workspace workspace = workspaceRepository.save(Workspace.create(displayName + "'s Workspace", slug, ownerId));
        membershipRepository.save(WorkspaceMembership.active(workspace.getId(), ownerId, WorkspaceRole.OWNER));
        auditService.record(new AuditEvent(
                ownerId,
                workspace.getId(),
                "workspace.provisioned",
                "workspace",
                workspace.getId().toString(),
                CorrelationIdHolder.get(),
                Map.of("slug", slug)
        ));
        return workspace;
    }

    private String uniqueSlug(String displayName) {
        String base = displayName.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        if (base.isBlank()) {
            base = "workspace";
        }
        String candidate = base;
        int suffix = 1;
        while (workspaceRepository.existsBySlugIgnoreCase(candidate)) {
            candidate = base + "-" + suffix++;
        }
        return candidate;
    }
}
