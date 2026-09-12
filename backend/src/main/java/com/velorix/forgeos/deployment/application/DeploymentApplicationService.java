package com.velorix.forgeos.deployment.application;

import com.velorix.forgeos.deployment.domain.Deployment;
import com.velorix.forgeos.deployment.domain.DeploymentStatus;
import com.velorix.forgeos.deployment.infrastructure.DeploymentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class DeploymentApplicationService {

    private final DeploymentRepository deploymentRepository;

    public DeploymentApplicationService(DeploymentRepository deploymentRepository) {
        this.deploymentRepository = deploymentRepository;
    }

    @Transactional(readOnly = true)
    public List<Deployment> listByWorkspace(UUID workspaceId) {
        return deploymentRepository.findByWorkspaceIdOrderByDeployedAtDesc(workspaceId);
    }

    @Transactional
    public Deployment recordDeployment(
            UUID workspaceId,
            UUID projectId,
            String projectName,
            String environment,
            String commitHash,
            DeploymentStatus status,
            int durationSeconds,
            Instant deployedAt
    ) {
        Deployment deployment = Deployment.create(
                workspaceId,
                projectId,
                projectName,
                environment,
                commitHash,
                status,
                durationSeconds,
                deployedAt != null ? deployedAt : Instant.now()
        );
        return deploymentRepository.save(deployment);
    }
}
