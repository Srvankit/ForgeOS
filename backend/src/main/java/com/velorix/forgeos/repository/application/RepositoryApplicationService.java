package com.velorix.forgeos.repository.application;

import com.velorix.forgeos.project.application.ProjectApplicationService;
import com.velorix.forgeos.repository.domain.CodeRepository;
import com.velorix.forgeos.repository.domain.RepositoryProviderType;
import com.velorix.forgeos.repository.infrastructure.CodeRepositoryPersistence;
import com.velorix.forgeos.shared.exception.AccessDeniedException;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class RepositoryApplicationService {

    private final CodeRepositoryPersistence repositories;
    private final WorkspaceAccessService workspaceAccessService;
    private final ProjectApplicationService projectApplicationService;

    public RepositoryApplicationService(
            CodeRepositoryPersistence repositories,
            WorkspaceAccessService workspaceAccessService,
            ProjectApplicationService projectApplicationService
    ) {
        this.repositories = repositories;
        this.workspaceAccessService = workspaceAccessService;
        this.projectApplicationService = projectApplicationService;
    }

    @Transactional
    public CodeRepository register(
            AuthenticatedUser user,
            UUID workspaceId,
            UUID projectId,
            String name,
            String url,
            String defaultBranch,
            RepositoryProviderType providerType,
            String providerIdentifier
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        projectApplicationService.requireInWorkspace(projectId, workspaceId);
        return repositories.save(CodeRepository.connect(
                projectId,
                workspaceId,
                name,
                url,
                defaultBranch,
                providerType,
                providerIdentifier
        ));
    }

    @Transactional(readOnly = true)
    public CodeRepository requireInWorkspace(UUID repositoryId, UUID workspaceId) {
        return repositories.findByIdAndWorkspaceId(repositoryId, workspaceId)
                .orElseThrow(() -> new AccessDeniedException("You do not have access to this repository."));
    }

    @Transactional(readOnly = true)
    public long countByProject(UUID projectId) {
        return repositories.countByProjectId(projectId);
    }
}
