package com.velorix.forgeos.ai.api;

import com.velorix.forgeos.ai.application.AgentTaskApplicationService;
import com.velorix.forgeos.ai.domain.TaskStatus;
import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/tasks")
@Tag(name = "Tasks")
public class TaskController {

    private final WorkspaceAccessService workspaceAccessService;
    private final AgentTaskApplicationService agentTaskApplicationService;

    public TaskController(
            WorkspaceAccessService workspaceAccessService,
            AgentTaskApplicationService agentTaskApplicationService
    ) {
        this.workspaceAccessService = workspaceAccessService;
        this.agentTaskApplicationService = agentTaskApplicationService;
    }

    public record AgentTask(
            String id,
            String title,
            String status,
            String agent,
            int progress,
            Instant startTime,
            String logs
    ) {
        public static AgentTask from(com.velorix.forgeos.ai.domain.AgentTask t) {
            return new AgentTask(
                    t.getId().toString(),
                    t.getTitle(),
                    t.getStatus().name(),
                    t.getAgent(),
                    t.getProgress(),
                    t.getStartTime(),
                    t.getLogs() != null ? t.getLogs() : ""
            );
        }
    }

    public record CreateTaskRequest(
            UUID workspaceId,
            String title,
            String agent,
            String status,
            Integer progress,
            String logs
    ) {}

    @GetMapping
    @Operation(summary = "List AI background tasks")
    public List<AgentTask> listTasks(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return agentTaskApplicationService.listByWorkspace(workspaceId)
                .stream()
                .map(AgentTask::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create an AI background task")
    public AgentTask createTask(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody CreateTaskRequest req
    ) {
        workspaceAccessService.requireMembership(user, req.workspaceId());
        TaskStatus status;
        try {
            status = req.status() != null ? TaskStatus.valueOf(req.status().toUpperCase()) : TaskStatus.QUEUED;
        } catch (IllegalArgumentException e) {
            status = TaskStatus.QUEUED;
        }

        com.velorix.forgeos.ai.domain.AgentTask created = agentTaskApplicationService.createTask(
                req.workspaceId(),
                req.title(),
                req.agent(),
                status,
                req.progress() != null ? req.progress() : 0,
                req.logs() != null ? req.logs() : "Task initialized."
        );
        return AgentTask.from(created);
    }
}
