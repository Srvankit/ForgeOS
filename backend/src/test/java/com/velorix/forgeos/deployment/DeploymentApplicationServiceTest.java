package com.velorix.forgeos.deployment;

import com.velorix.forgeos.deployment.application.DeploymentApplicationService;
import com.velorix.forgeos.deployment.domain.Deployment;
import com.velorix.forgeos.deployment.domain.DeploymentStatus;
import com.velorix.forgeos.deployment.infrastructure.DeploymentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DeploymentApplicationServiceTest {

    @Mock
    private DeploymentRepository deploymentRepository;

    @Mock
    private com.velorix.forgeos.deployment.application.DeploymentRunnerService deploymentRunnerService;

    private DeploymentApplicationService service;

    @BeforeEach
    void setUp() {
        service = new DeploymentApplicationService(deploymentRepository, deploymentRunnerService);
    }

    @Test
    void recordsAndListsDeployments() {
        UUID workspaceId = UUID.randomUUID();
        UUID projectId = UUID.randomUUID();

        Deployment mockDeployment = Deployment.create(
                workspaceId,
                projectId,
                "forgeos-web",
                "Production",
                "abc1234",
                DeploymentStatus.SUCCESS,
                120,
                Instant.now()
        );

        when(deploymentRepository.save(any(Deployment.class))).thenReturn(mockDeployment);
        when(deploymentRepository.findByWorkspaceIdOrderByDeployedAtDesc(workspaceId)).thenReturn(List.of(mockDeployment));

        Deployment created = service.recordDeployment(
                workspaceId,
                projectId,
                "forgeos-web",
                "Production",
                "abc1234",
                DeploymentStatus.SUCCESS,
                120,
                Instant.now()
        );

        assertThat(created.getProjectName()).isEqualTo("forgeos-web");
        assertThat(created.getStatus()).isEqualTo(DeploymentStatus.SUCCESS);
        verify(deploymentRepository).save(any(Deployment.class));

        List<Deployment> deployments = service.listByWorkspace(workspaceId);
        assertThat(deployments).hasSize(1);
        assertThat(deployments.get(0).getEnvironment()).isEqualTo("Production");
    }
}
