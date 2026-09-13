package com.velorix.forgeos.ai;

import com.velorix.forgeos.ai.application.AgentTaskApplicationService;
import com.velorix.forgeos.ai.domain.AgentTask;
import com.velorix.forgeos.ai.domain.TaskStatus;
import com.velorix.forgeos.ai.infrastructure.AgentTaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AgentTaskApplicationServiceTest {

    @Mock
    private AgentTaskRepository agentTaskRepository;

    @Mock
    private com.velorix.forgeos.ai.application.AgentTaskRunnerService agentTaskRunnerService;

    private AgentTaskApplicationService service;

    @BeforeEach
    void setUp() {
        service = new AgentTaskApplicationService(agentTaskRepository, agentTaskRunnerService);
    }

    @Test
    void createsAndListsTasks() {
        UUID workspaceId = UUID.randomUUID();

        AgentTask mockTask = AgentTask.create(
                workspaceId,
                "Analyze OpenAPI Routes",
                "DocAgent",
                TaskStatus.IN_PROGRESS,
                50,
                "Scanning..."
        );

        when(agentTaskRepository.save(any(AgentTask.class))).thenReturn(mockTask);
        when(agentTaskRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId)).thenReturn(List.of(mockTask));

        AgentTask created = service.createTask(
                workspaceId,
                "Analyze OpenAPI Routes",
                "DocAgent",
                TaskStatus.IN_PROGRESS,
                50,
                "Scanning..."
        );

        assertThat(created.getTitle()).isEqualTo("Analyze OpenAPI Routes");
        assertThat(created.getProgress()).isEqualTo(50);
        verify(agentTaskRepository).save(any(AgentTask.class));

        List<AgentTask> tasks = service.listByWorkspace(workspaceId);
        assertThat(tasks).hasSize(1);
        assertThat(tasks.get(0).getAgent()).isEqualTo("DocAgent");
    }
}
