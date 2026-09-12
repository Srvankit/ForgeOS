package com.velorix.forgeos.ai.domain;

import com.velorix.forgeos.shared.audit.AbstractAuditableEntity;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "agent_tasks")
public class AgentTask extends AbstractAuditableEntity {

    @Column(nullable = false)
    private UUID workspaceId;

    @Column(nullable = false)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskStatus status;

    @Column(nullable = false)
    private String agent;

    @Column(nullable = false)
    private int progress;

    @Column(columnDefinition = "TEXT")
    private String logs;

    @Column(nullable = false)
    private Instant startTime;

    private Instant completedAt;

    public static AgentTask create(
            UUID workspaceId,
            String title,
            String agent,
            TaskStatus status,
            int progress,
            String logs
    ) {
        AgentTask task = new AgentTask();
        task.workspaceId = workspaceId;
        task.title = title;
        task.agent = agent != null ? agent : "NeuralAgent";
        task.status = status != null ? status : TaskStatus.QUEUED;
        task.progress = progress;
        task.logs = logs != null ? logs : "";
        task.startTime = Instant.now();
        if (task.status == TaskStatus.COMPLETED) {
            task.completedAt = Instant.now();
        }
        return task;
    }

    public UUID getWorkspaceId() {
        return workspaceId;
    }

    public String getTitle() {
        return title;
    }

    public TaskStatus getStatus() {
        return status;
    }

    public String getAgent() {
        return agent;
    }

    public int getProgress() {
        return progress;
    }

    public String getLogs() {
        return logs;
    }

    public Instant getStartTime() {
        return startTime;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public void updateProgress(int progress, TaskStatus status, String appendedLogs) {
        this.progress = progress;
        this.status = status;
        if (appendedLogs != null && !appendedLogs.isBlank()) {
            this.logs = (this.logs != null ? this.logs + "\n" : "") + appendedLogs;
        }
        if (status == TaskStatus.COMPLETED && this.completedAt == null) {
            this.completedAt = Instant.now();
        }
    }
}
