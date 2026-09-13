package com.velorix.forgeos.workspace.domain;

import com.velorix.forgeos.shared.audit.AbstractAuditableEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

import java.util.UUID;

@Entity
@Table(name = "workspace_memberships")
public class WorkspaceMembership extends AbstractAuditableEntity {

    @Column(nullable = false)
    private UUID workspaceId;

    @Column(nullable = false)
    private UUID userId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private WorkspaceRole role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MembershipStatus status;

    public static WorkspaceMembership active(UUID workspaceId, UUID userId, WorkspaceRole role) {
        WorkspaceMembership membership = new WorkspaceMembership();
        membership.workspaceId = workspaceId;
        membership.userId = userId;
        membership.role = role;
        membership.status = MembershipStatus.ACTIVE;
        return membership;
    }

    public UUID getWorkspaceId() {
        return workspaceId;
    }

    public UUID getUserId() {
        return userId;
    }

    public WorkspaceRole getRole() {
        return role;
    }

    public MembershipStatus getStatus() {
        return status;
    }

    public void disable() {
        this.status = MembershipStatus.DISABLED;
    }

    public void reactivate(WorkspaceRole role) {
        this.status = MembershipStatus.ACTIVE;
        this.role = role;
    }
}
