package com.velorix.forgeos.project.api;

import com.velorix.forgeos.project.application.ProjectApplicationService;
import com.velorix.forgeos.project.domain.Project;
import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/projects")
@Tag(name = "Projects")
public class ProjectController {

    private final ProjectApplicationService projectApplicationService;

    public ProjectController(ProjectApplicationService projectApplicationService) {
        this.projectApplicationService = projectApplicationService;
    }

    public record CreateProjectRequest(
            UUID workspaceId,
            String name,
            String slug,
            String description,
            List<String> importedFiles
    ) {}

    public record ProjectResponse(
            UUID id,
            UUID workspaceId,
            String name,
            String slug,
            String description,
            String status,
            List<String> importedFiles,
            Instant createdAt
    ) {
        public static ProjectResponse from(Project p) {
            return new ProjectResponse(
                    p.getId(),
                    p.getWorkspaceId(),
                    p.getName(),
                    p.getSlug(),
                    p.getDescription(),
                    p.getStatus().name(),
                    p.getImportedFiles(),
                    p.getCreatedAt()
            );
        }
    }

    @GetMapping
    @Operation(summary = "List active projects in a workspace")
    public List<ProjectResponse> listProjects(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        return projectApplicationService.listAuthorized(user, workspaceId)
                .stream()
                .map(ProjectResponse::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a new project")
    public ProjectResponse createProject(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody CreateProjectRequest req
    ) {
        Project p = projectApplicationService.create(user, req.workspaceId(), req.name(), req.slug(), req.description(), req.importedFiles());
        return ProjectResponse.from(p);
    }

    @GetMapping("/{projectId}")
    @Operation(summary = "Get project details")
    public ProjectResponse getProject(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID projectId,
            @RequestParam UUID workspaceId
    ) {
        Project p = projectApplicationService.requireInWorkspace(projectId, workspaceId);
        return ProjectResponse.from(p);
    }
}
