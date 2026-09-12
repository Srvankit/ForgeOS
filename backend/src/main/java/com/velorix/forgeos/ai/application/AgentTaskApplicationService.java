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

    public AgentTaskApplicationService(AgentTaskRepository agentTaskRepository) {
        this.agentTaskRepository = agentTaskRepository;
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
        return agentTaskRepository.save(task);
    }

    @Transactional
    public AgentTask updateTaskProgress(UUID taskId, int progress, TaskStatus status, String logs) {
        AgentTask task = agentTaskRepository.findById(taskId)
                .orElseThrow(() -> new IllegalArgumentException("Task not found"));
        task.updateProgress(progress, status, logs);
        return agentTaskRepository.save(task);
    }
}
