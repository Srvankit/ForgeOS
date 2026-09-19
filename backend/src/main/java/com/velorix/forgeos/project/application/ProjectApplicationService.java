package com.velorix.forgeos.project.application;

import com.velorix.forgeos.project.domain.Project;
import com.velorix.forgeos.project.domain.ProjectStatus;
import com.velorix.forgeos.project.infrastructure.ProjectRepository;
import com.velorix.forgeos.shared.exception.AccessDeniedException;
import com.velorix.forgeos.shared.exception.ConflictException;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ProjectApplicationService {

    private final ProjectRepository projectRepository;
    private final WorkspaceAccessService workspaceAccessService;

    public ProjectApplicationService(ProjectRepository projectRepository, WorkspaceAccessService workspaceAccessService) {
        this.projectRepository = projectRepository;
        this.workspaceAccessService = workspaceAccessService;
    }

    @Transactional
    public Project create(AuthenticatedUser user, UUID workspaceId, String name, String slug, String description, List<String> importedFiles) {
        workspaceAccessService.requireMembership(user, workspaceId);
        if (projectRepository.existsByWorkspaceIdAndSlugIgnoreCase(workspaceId, slug)) {
            throw new ConflictException("A project with this slug already exists in the workspace.");
        }

        return projectRepository.save(Project.create(workspaceId, name, slug, description, importedFiles));
    }

    @Transactional
    public Project create(AuthenticatedUser user, UUID workspaceId, String name, String slug, String description) {
        return create(user, workspaceId, name, slug, description, List.of());
    }

    @Transactional(readOnly = true)
    public List<Project> listAuthorized(AuthenticatedUser user, UUID workspaceId) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return projectRepository.findByWorkspaceIdAndStatusOrderByNameAsc(workspaceId, ProjectStatus.ACTIVE);
    }

    @Transactional(readOnly = true)
    public Project requireInWorkspace(UUID projectId, UUID workspaceId) {
        return projectRepository.findByIdAndWorkspaceId(projectId, workspaceId)
                .orElseThrow(() -> new AccessDeniedException("You do not have access to this project."));
    }
}
