package com.velorix.forgeos.workspace.infrastructure;

import com.velorix.forgeos.workspace.domain.MembershipStatus;
import com.velorix.forgeos.workspace.domain.WorkspaceMembership;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WorkspaceMembershipRepository extends JpaRepository<WorkspaceMembership, UUID> {
    Optional<WorkspaceMembership> findByWorkspaceIdAndUserIdAndStatus(UUID workspaceId, UUID userId, MembershipStatus status);

    List<WorkspaceMembership> findByUserIdAndStatusOrderByCreatedAtAsc(UUID userId, MembershipStatus status);

    List<WorkspaceMembership> findByWorkspaceIdAndStatusOrderByCreatedAtAsc(UUID workspaceId, MembershipStatus status);

    boolean existsByWorkspaceIdAndUserIdAndStatus(UUID workspaceId, UUID userId, MembershipStatus status);
}
