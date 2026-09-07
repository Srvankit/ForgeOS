package com.velorix.forgeos.dashboard.application;

import com.velorix.forgeos.dashboard.api.DashboardProject;
import com.velorix.forgeos.dashboard.api.DashboardResponse;
import com.velorix.forgeos.project.application.ProjectApplicationService;
import com.velorix.forgeos.repository.application.RepositoryApplicationService;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class DashboardApplicationService {

    private final WorkspaceAccessService workspaceAccessService;
    private final ProjectApplicationService projectApplicationService;
    private final RepositoryApplicationService repositoryApplicationService;
    private final DashboardReadModel dashboardReadModel;

    public DashboardApplicationService(
            WorkspaceAccessService workspaceAccessService,
            ProjectApplicationService projectApplicationService,
            RepositoryApplicationService repositoryApplicationService,
            DashboardReadModel dashboardReadModel
    ) {
        this.workspaceAccessService = workspaceAccessService;
        this.projectApplicationService = projectApplicationService;
        this.repositoryApplicationService = repositoryApplicationService;
        this.dashboardReadModel = dashboardReadModel;
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboard(AuthenticatedUser user, UUID requestedWorkspaceId) {
        UUID workspaceId = requestedWorkspaceId == null
                ? workspaceAccessService.resolveDefaultWorkspaceId(user)
                : requestedWorkspaceId;
        workspaceAccessService.requireMembership(user, workspaceId);

        List<DashboardProject> projects = projectApplicationService.listAuthorized(user, workspaceId).stream()
                .map(project -> new DashboardProject(
                        project.getName(),
                        project.getSlug(),
                        project.getDescription(),
                        repositoryApplicationService.countByProject(project.getId()),
                        DashboardProject.ProjectHealth.HEALTHY,
                        0
                ))
                .toList();

        return new DashboardResponse(
                dashboardReadModel.metrics(workspaceId),
                dashboardReadModel.recentActivity(workspaceId),
                projects,
                dashboardReadModel.systemHealth(workspaceId),
                dashboardReadModel.aiSummary(workspaceId)
        );
    }
}
