package com.velorix.forgeos.dashboard;

import com.velorix.forgeos.ai.domain.TaskStatus;
import com.velorix.forgeos.ai.infrastructure.AgentTaskRepository;
import com.velorix.forgeos.analytics.infrastructure.VcsEventRepository;
import com.velorix.forgeos.dashboard.api.*;
import com.velorix.forgeos.dashboard.infrastructure.PostgresDashboardReadModel;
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
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PostgresDashboardReadModelTest {

    @Mock
    private DeploymentRepository deploymentRepository;

    @Mock
    private AgentTaskRepository agentTaskRepository;

    @Mock
    private VcsEventRepository vcsEventRepository;

    private PostgresDashboardReadModel readModel;

    @BeforeEach
    void setUp() {
        readModel = new PostgresDashboardReadModel(
                deploymentRepository,
                agentTaskRepository,
                vcsEventRepository
        );
    }

    @Test
    void computesLiveMetricsCorrectly() {
        UUID workspaceId = UUID.randomUUID();

        when(deploymentRepository.countByWorkspaceIdAndDeployedAtAfter(eq(workspaceId), any(Instant.class)))
                .thenReturn(12L);

        Deployment d = Deployment.create(
                workspaceId,
                UUID.randomUUID(),
                "forgeos-web",
                "Production",
                "abc",
                DeploymentStatus.SUCCESS,
                180,
                Instant.now()
        );
        when(deploymentRepository.findByWorkspaceIdOrderByDeployedAtDesc(workspaceId))
                .thenReturn(List.of(d));

        when(agentTaskRepository.countByWorkspaceIdAndStatusNot(workspaceId, TaskStatus.COMPLETED))
                .thenReturn(3L);
        when(agentTaskRepository.countByWorkspaceId(workspaceId))
                .thenReturn(10L);
        when(agentTaskRepository.countByWorkspaceIdAndStatus(workspaceId, TaskStatus.COMPLETED))
                .thenReturn(7L);

        DashboardResponse.DashboardMetrics metrics = readModel.metrics(workspaceId);

        assertThat(metrics).isNotNull();
        assertThat(metrics.deploymentFrequency().value()).isGreaterThan(0.0);
        assertThat(metrics.deploymentFrequency().unit()).isEqualTo(MetricUnit.PER_WEEK);
        assertThat(metrics.openTasks().value()).isEqualTo(3.0);
        assertThat(metrics.aiUtilization().value()).isEqualTo(70.0);
    }

    @Test
    void computesSystemHealthAndAiSummary() {
        UUID workspaceId = UUID.randomUUID();

        when(deploymentRepository.countByWorkspaceIdAndStatus(workspaceId, DeploymentStatus.FAILED))
                .thenReturn(0L);
        when(agentTaskRepository.countByWorkspaceIdAndStatus(workspaceId, TaskStatus.COMPLETED))
                .thenReturn(4L);

        DashboardSystemHealth health = readModel.systemHealth(workspaceId);
        assertThat(health.status()).isEqualTo(DashboardSystemHealth.ServiceHealthStatus.OPERATIONAL);
        assertThat(health.scorePercent()).isEqualTo(100);

        DashboardAiSummary aiSummary = readModel.aiSummary(workspaceId);
        assertThat(aiSummary.status()).isEqualTo(DashboardAiSummary.AiSummaryStatus.ON_TRACK);
        assertThat(aiSummary.tokenUsage()).isGreaterThan(0);
    }
}
