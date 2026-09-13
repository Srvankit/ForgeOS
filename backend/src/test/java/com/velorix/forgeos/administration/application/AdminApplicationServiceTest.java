package com.velorix.forgeos.administration.application;

import com.velorix.forgeos.administration.api.AdminController;
import com.velorix.forgeos.identity.domain.UserAccount;
import com.velorix.forgeos.identity.infrastructure.UserAccountRepository;
import com.velorix.forgeos.shared.audit.AuditService;
import com.velorix.forgeos.workspace.domain.MembershipStatus;
import com.velorix.forgeos.workspace.domain.WorkspaceMembership;
import com.velorix.forgeos.workspace.domain.WorkspaceRole;
import com.velorix.forgeos.workspace.infrastructure.WorkspaceMembershipRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminApplicationServiceTest {

    @Mock
    private WorkspaceMembershipRepository membershipRepository;

    @Mock
    private UserAccountRepository userAccountRepository;

    @Mock
    private AuditService auditService;

    @InjectMocks
    private AdminApplicationService adminService;

    @Test
    void invitesNewMemberSuccessfully() {
        UUID workspaceId = UUID.randomUUID();
        UUID actorId = UUID.randomUUID();
        String email = "sarah@forgeos.local";
        String name = "Sarah Lin";

        when(userAccountRepository.findByEmailIgnoreCase(email)).thenReturn(Optional.empty());
        when(userAccountRepository.save(any(UserAccount.class))).thenAnswer(invocation -> {
            UserAccount account = invocation.getArgument(0);
            account.setId(UUID.randomUUID());
            return account;
        });
        when(membershipRepository.findByWorkspaceIdAndUserIdAndStatus(eq(workspaceId), any(), eq(MembershipStatus.ACTIVE)))
                .thenReturn(Optional.empty());

        AdminController.WorkspaceMember result = adminService.inviteMember(workspaceId, email, name, "ADMIN", actorId);

        assertThat(result).isNotNull();
        assertThat(result.email()).isEqualTo(email);
        assertThat(result.role()).isEqualTo("ADMIN");
        verify(membershipRepository).save(any(WorkspaceMembership.class));
        verify(auditService).record(any());
    }

    @Test
    void removesMemberSuccessfully() {
        UUID workspaceId = UUID.randomUUID();
        UUID userId = UUID.randomUUID();
        UUID actorId = UUID.randomUUID();

        WorkspaceMembership membership = WorkspaceMembership.active(workspaceId, userId, WorkspaceRole.MEMBER);
        when(membershipRepository.findByWorkspaceIdAndUserIdAndStatus(workspaceId, userId, MembershipStatus.ACTIVE))
                .thenReturn(Optional.of(membership));

        adminService.removeMember(workspaceId, userId, actorId);

        assertThat(membership.getStatus()).isEqualTo(MembershipStatus.DISABLED);
        verify(membershipRepository).save(membership);
        verify(auditService).record(any());
    }

    @Test
    void exportsAuditLogsToCsv() {
        UUID workspaceId = UUID.randomUUID();
        UUID actorId = UUID.randomUUID();

        AuditService.AuditLogEntry logEntry = new AuditService.AuditLogEntry(
                UUID.randomUUID(),
                actorId,
                workspaceId,
                "WORKSPACE_MEMBER_INVITED",
                "USER",
                actorId.toString(),
                Map.of(),
                Instant.now()
        );

        when(auditService.findRecentByWorkspace(workspaceId, 500)).thenReturn(List.of(logEntry));
        when(userAccountRepository.findAllById(any())).thenReturn(List.of());

        String csv = adminService.exportAuditLogsCsv(workspaceId);

        assertThat(csv).isNotNull();
        assertThat(csv).startsWith("ID,Actor,Action,Resource,Timestamp,IP Address");
        assertThat(csv).contains("WORKSPACE_MEMBER_INVITED");
    }
}
