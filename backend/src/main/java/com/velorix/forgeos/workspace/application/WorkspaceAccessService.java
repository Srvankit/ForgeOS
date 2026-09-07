package com.velorix.forgeos.workspace.application;

import com.velorix.forgeos.shared.exception.AccessDeniedException;
import com.velorix.forgeos.shared.exception.ResourceNotFoundException;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.domain.MembershipStatus;
import com.velorix.forgeos.workspace.domain.WorkspaceMembership;
import com.velorix.forgeos.workspace.domain.WorkspaceRole;
import com.velorix.forgeos.workspace.infrastructure.WorkspaceMembershipRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class WorkspaceAccessService {

    private final WorkspaceMembershipRepository membershipRepository;

    public WorkspaceAccessService(WorkspaceMembershipRepository membershipRepository) {
        this.membershipRepository = membershipRepository;
    }

    @Transactional(readOnly = true)
    public WorkspaceMembership requireMembership(AuthenticatedUser user, UUID workspaceId) {
        return membershipRepository
                .findByWorkspaceIdAndUserIdAndStatus(workspaceId, user.userId(), MembershipStatus.ACTIVE)
                .orElseThrow(() -> new AccessDeniedException("You do not have access to this workspace."));
    }

    @Transactional(readOnly = true)
    public WorkspaceMembership requireRole(AuthenticatedUser user, UUID workspaceId, WorkspaceRole minimumRole) {
        WorkspaceMembership membership = requireMembership(user, workspaceId);
        if (!membership.getRole().satisfies(minimumRole)) {
            throw new AccessDeniedException("Your workspace role cannot perform this action.");
        }
        return membership;
    }

    @Transactional(readOnly = true)
    public UUID resolveDefaultWorkspaceId(AuthenticatedUser user) {
        List<WorkspaceMembership> memberships = membershipRepository
                .findByUserIdAndStatusOrderByCreatedAtAsc(user.userId(), MembershipStatus.ACTIVE);
        if (memberships.isEmpty()) {
            throw new ResourceNotFoundException("No authorized workspace is available.");
        }
        return memberships.getFirst().getWorkspaceId();
    }

    @Transactional(readOnly = true)
    public List<UUID> authorizedWorkspaceIds(AuthenticatedUser user) {
        return membershipRepository.findByUserIdAndStatusOrderByCreatedAtAsc(user.userId(), MembershipStatus.ACTIVE)
                .stream()
                .map(WorkspaceMembership::getWorkspaceId)
                .toList();
    }
}
