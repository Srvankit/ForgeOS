package com.velorix.forgeos.ai.application;

import com.velorix.forgeos.ai.domain.AgentTask;
import com.velorix.forgeos.ai.domain.TaskStatus;
import com.velorix.forgeos.ai.infrastructure.AgentTaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class AgentTaskApplicationService {

    private final AgentTaskRepository agentTaskRepository;
    private final AgentTaskRunnerService agentTaskRunnerService;

    public AgentTaskApplicationService(
            AgentTaskRepository agentTaskRepository,
            AgentTaskRunnerService agentTaskRunnerService
    ) {
        this.agentTaskRepository = agentTaskRepository;
        this.agentTaskRunnerService = agentTaskRunnerService;
    }

    @Transactional(readOnly = true)
    public List<AgentTask> listByWorkspace(UUID workspaceId) {
        return agentTaskRepository.findByWorkspaceIdOrderByCreatedAtDesc(workspaceId);
    }

    @Transactional
    public AgentTask createTask(
            UUID workspaceId,
            String title,
            String agent,
            TaskStatus status,
            int progress,
            String logs
    ) {
        AgentTask task = AgentTask.create(
                workspaceId,
                title,
                agent,
                status,
                progress,
                logs
        );
        AgentTask saved = agentTaskRepository.save(task);

        // Trigger autonomous agent execution pipeline
        agentTaskRunnerService.runTaskAsync(saved.getId(), workspaceId, saved.getAgent(), saved.getTitle());

        return saved;
    }

    @Transactional
    public AgentTask updateTaskProgress(UUID taskId, int progress, TaskStatus status, String logs) {
        AgentTask task = agentTaskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));
        task.updateProgress(progress, status, logs);
        return agentTaskRepository.save(task);
    }
}
