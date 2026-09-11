package com.velorix.forgeos.ai.api;

import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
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

    public TaskController(WorkspaceAccessService workspaceAccessService) {
        this.workspaceAccessService = workspaceAccessService;
    }

    public record AgentTask(
            String id,
            String title,
            String status,
            String agent,
            int progress,
            Instant startTime,
            String logs
    ) {}

    @GetMapping
    @Operation(summary = "List AI background tasks")
    public List<AgentTask> listTasks(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return List.of(
                new AgentTask("task-101", "Refactor Auth Middleware to Spring Security 6", "COMPLETED", "RefactorAgent", 100, Instant.now().minusSeconds(3600), "[INFO] Parsed SecurityConfig.java\n[INFO] Generated updated OAuth parameters\n[SUCCESS] Build passed!"),
                new AgentTask("task-102", "Generate OpenAPI Spec for Integration API", "IN_PROGRESS", "DocAgent", 65, Instant.now().minusSeconds(600), "[INFO] Scanning routes...\n[INFO] 12 endpoints identified"),
                new AgentTask("task-103", "Run Security Vulnerability Scan", "QUEUED", "SecurityAgent", 0, Instant.now(), "Pending worker allocation...")
        );
    }
}
