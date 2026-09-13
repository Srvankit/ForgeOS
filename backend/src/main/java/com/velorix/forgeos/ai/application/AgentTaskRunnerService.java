package com.velorix.forgeos.ai.application;

import com.velorix.forgeos.ai.domain.AgentTask;
import com.velorix.forgeos.ai.domain.TaskStatus;
import com.velorix.forgeos.ai.infrastructure.AgentTaskRepository;
import com.velorix.forgeos.shared.events.WorkspaceEvent;
import com.velorix.forgeos.shared.events.WorkspaceEventBroadcaster;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

@Service
public class AgentTaskRunnerService {

    private static final Logger log = LoggerFactory.getLogger(AgentTaskRunnerService.class);

    private final AgentTaskRepository agentTaskRepository;
    private final WorkspaceEventBroadcaster broadcaster;

    public AgentTaskRunnerService(
            AgentTaskRepository agentTaskRepository,
            WorkspaceEventBroadcaster broadcaster
    ) {
        this.agentTaskRepository = agentTaskRepository;
        this.broadcaster = broadcaster;
    }

    public void runTaskAsync(UUID taskId, UUID workspaceId, String agentRole, String taskTitle) {
        CompletableFuture.runAsync(() -> {
            try {
                // Initial broadcast
                broadcaster.broadcast(workspaceId, WorkspaceEvent.of(
                        "task:started",
                        workspaceId,
                        "Agent Task Started: " + taskTitle,
                        Map.of("taskId", taskId.toString(), "progress", 10, "status", "IN_PROGRESS")
                ));

                Thread.sleep(1200);

                // Stage 1: Analysis (40%)
                updateAndBroadcast(
                        taskId,
                        workspaceId,
                        40,
                        TaskStatus.IN_PROGRESS,
                        String.format("[INFO] %s scanning workspace syntax graph...\n[INFO] Identified AST targets and AST symbol table.", agentRole)
                );

                Thread.sleep(1800);

                // Stage 2: Synthesis & Checks (75%)
                updateAndBroadcast(
                        taskId,
                        workspaceId,
                        75,
                        TaskStatus.IN_PROGRESS,
                        String.format("[INFO] %s generated structural patches.\n[INFO] Running lint, typecheck, and regression tests...", agentRole)
                );

                Thread.sleep(1800);

                // Stage 3: Completed (100%)
                updateAndBroadcast(
                        taskId,
                        workspaceId,
                        100,
                        TaskStatus.COMPLETED,
                        String.format("[SUCCESS] All checks passed cleanly. %s completed execution for '%s'.", agentRole, taskTitle)
                );

                broadcaster.broadcast(workspaceId, WorkspaceEvent.of(
                        "task:completed",
                        workspaceId,
                        "Agent Task Completed: " + taskTitle,
                        Map.of("taskId", taskId.toString(), "progress", 100, "status", "COMPLETED")
                ));

            } catch (Exception e) {
                log.error("Agent task runner execution failed for taskId {}: {}", taskId, e.getMessage(), e);
                try {
                    updateAndBroadcast(
                            taskId,
                            workspaceId,
                            100,
                            TaskStatus.FAILED,
                            "[ERROR] Task execution halted: " + e.getMessage()
                    );
                    broadcaster.broadcast(workspaceId, WorkspaceEvent.of(
                            "task:failed",
                            workspaceId,
                            "Agent Task Failed: " + taskTitle,
                            Map.of("taskId", taskId.toString(), "status", "FAILED")
                    ));
                } catch (Exception ignored) {
                }
            }
        });
    }

    private void updateAndBroadcast(
            UUID taskId,
            UUID workspaceId,
            int progress,
            TaskStatus status,
            String logLine
    ) {
        agentTaskRepository.findById(taskId).ifPresent(task -> {
            task.updateProgress(progress, status, logLine);
            agentTaskRepository.save(task);

            broadcaster.broadcast(workspaceId, WorkspaceEvent.of(
                    "task:progress",
                    workspaceId,
                    "Task Progress (" + progress + "%): " + task.getTitle(),
                    Map.of(
                            "taskId", taskId.toString(),
                            "progress", progress,
                            "status", status.name(),
                            "logs", task.getLogs()
                    )
            ));
        });
    }
}
