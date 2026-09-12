package com.velorix.forgeos.deployment.infrastructure;

import com.velorix.forgeos.deployment.domain.Deployment;
import com.velorix.forgeos.deployment.domain.DeploymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Repository
public interface DeploymentRepository extends JpaRepository<Deployment, UUID> {

    List<Deployment> findByWorkspaceIdOrderByDeployedAtDesc(UUID workspaceId);

    long countByWorkspaceId(UUID workspaceId);

    long countByWorkspaceIdAndDeployedAtAfter(UUID workspaceId, Instant after);

    long countByWorkspaceIdAndStatus(UUID workspaceId, DeploymentStatus status);

    long countByWorkspaceIdAndDeployedAtAfterAndStatus(UUID workspaceId, Instant after, DeploymentStatus status);
}
