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
    private final DeploymentRunnerService deploymentRunnerService;

    public DeploymentApplicationService(
            DeploymentRepository deploymentRepository,
            DeploymentRunnerService deploymentRunnerService
    ) {
        this.deploymentRepository = deploymentRepository;
        this.deploymentRunnerService = deploymentRunnerService;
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
        Deployment saved = deploymentRepository.save(deployment);

        // If newly created pipeline is RUNNING or PENDING, trigger the live pipeline runner
        if (status == DeploymentStatus.RUNNING || status == DeploymentStatus.PENDING) {
            deploymentRunnerService.runPipelineAsync(
                    saved.getId(),
                    workspaceId,
                    saved.getProjectName(),
                    saved.getEnvironment(),
                    saved.getCommitHash()
            );
        }

        return saved;
    }
}
