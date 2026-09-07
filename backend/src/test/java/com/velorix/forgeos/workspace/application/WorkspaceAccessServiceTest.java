package com.velorix.forgeos.workspace.application;

import com.velorix.forgeos.shared.exception.AccessDeniedException;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.domain.MembershipStatus;
import com.velorix.forgeos.workspace.domain.WorkspaceMembership;
import com.velorix.forgeos.workspace.domain.WorkspaceRole;
import com.velorix.forgeos.workspace.infrastructure.WorkspaceMembershipRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WorkspaceAccessServiceTest {

    @Mock
    private WorkspaceMembershipRepository membershipRepository;

    @InjectMocks
    private WorkspaceAccessService workspaceAccessService;

    @Test
    void deniesMissingMembership() {
        AuthenticatedUser user = new AuthenticatedUser(UUID.randomUUID(), "a@example.com");
        UUID workspaceId = UUID.randomUUID();
        when(membershipRepository.findByWorkspaceIdAndUserIdAndStatus(workspaceId, user.userId(), MembershipStatus.ACTIVE))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> workspaceAccessService.requireMembership(user, workspaceId))
                .isInstanceOf(AccessDeniedException.class);
    }

    @Test
    void deniesInsufficientRole() {
        AuthenticatedUser user = new AuthenticatedUser(UUID.randomUUID(), "a@example.com");
        UUID workspaceId = UUID.randomUUID();
        WorkspaceMembership membership = WorkspaceMembership.active(workspaceId, user.userId(), WorkspaceRole.VIEWER);
        when(membershipRepository.findByWorkspaceIdAndUserIdAndStatus(workspaceId, user.userId(), MembershipStatus.ACTIVE))
                .thenReturn(Optional.of(membership));

        assertThatThrownBy(() -> workspaceAccessService.requireRole(user, workspaceId, WorkspaceRole.ADMIN))
                .isInstanceOf(AccessDeniedException.class);
    }
}
