package com.velorix.forgeos.repository.api;

import com.velorix.forgeos.repository.application.GitProviderService;
import com.velorix.forgeos.repository.application.GitHubRepositoryService;
import com.velorix.forgeos.repository.application.RepositoryApplicationService;
import com.velorix.forgeos.repository.domain.CodeRepository;
import com.velorix.forgeos.repository.domain.RepositoryProviderType;
import com.velorix.forgeos.repository.infrastructure.CodeRepositoryPersistence;
import com.velorix.forgeos.shared.api.ApiVersions;
import com.velorix.forgeos.shared.security.AuthenticatedUser;
import com.velorix.forgeos.workspace.application.WorkspaceAccessService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(ApiVersions.V1 + "/repositories")
@Tag(name = "Repositories")
public class RepositoryController {

    private final RepositoryApplicationService repositoryApplicationService;
    private final CodeRepositoryPersistence codeRepositoryPersistence;
    private final WorkspaceAccessService workspaceAccessService;
    private final GitProviderService gitProviderService;
    private final GitHubRepositoryService githubRepositoryService;

    public RepositoryController(
            RepositoryApplicationService repositoryApplicationService,
            CodeRepositoryPersistence codeRepositoryPersistence,
            WorkspaceAccessService workspaceAccessService,
            GitProviderService gitProviderService,
            GitHubRepositoryService githubRepositoryService
    ) {
        this.repositoryApplicationService = repositoryApplicationService;
        this.codeRepositoryPersistence = codeRepositoryPersistence;
        this.workspaceAccessService = workspaceAccessService;
        this.gitProviderService = gitProviderService;
        this.githubRepositoryService = githubRepositoryService;
    }

    public record RegisterRepositoryRequest(
            UUID workspaceId,
            UUID projectId,
            String name,
            String url,
            String defaultBranch,
            RepositoryProviderType providerType,
            String providerIdentifier
    ) {}

    public record RepositoryResponse(
            UUID id,
            UUID workspaceId,
            UUID projectId,
            String name,
            String url,
            String defaultBranch,
            RepositoryProviderType providerType,
            String providerIdentifier
    ) {
        public static RepositoryResponse from(CodeRepository r) {
            return new RepositoryResponse(
                    r.getId(),
                    r.getWorkspaceId(),
                    r.getProjectId(),
                    r.getName(),
                    r.getUrl(),
                    r.getDefaultBranch(),
                    r.getProviderType(),
                    r.getProviderIdentifier()
            );
        }
    }

    public record CreatePullRequestRequest(
            UUID workspaceId,
            String branchName,
            String title,
            String description,
            String diffContent
    ) {}

    public record ConnectGitHubRepositoryRequest(UUID workspaceId, UUID projectId, String repositoryId) {}
    public record GitHubStatusResponse(boolean connected) {}

    @GetMapping("/github/status")
    @Operation(summary = "Check if GitHub identity is connected for the authenticated user")
    public GitHubStatusResponse getGitHubStatus(@AuthenticationPrincipal AuthenticatedUser user) {
        return new GitHubStatusResponse(githubRepositoryService.isConnected(user));
    }

    @GetMapping("/github")
    @Operation(summary = "List repositories available through the connected GitHub identity")
    public List<GitHubRepositoryService.AvailableRepository> listGitHubRepositories(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        return githubRepositoryService.list(user, workspaceId);
    }

    @PostMapping("/github")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Connect a selected GitHub repository to a project")
    public RepositoryResponse connectGitHubRepository(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody ConnectGitHubRepositoryRequest request
    ) {
        return RepositoryResponse.from(githubRepositoryService.connect(
                user, request.workspaceId(), request.projectId(), request.repositoryId()
        ));
    }

    @GetMapping
    @Operation(summary = "List repositories in a workspace")
    public List<RepositoryResponse> listRepositories(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam UUID workspaceId
    ) {
        workspaceAccessService.requireMembership(user, workspaceId);
        return codeRepositoryPersistence.findByWorkspaceId(workspaceId)
                .stream()
                .map(RepositoryResponse::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Connect a code repository")
    public RepositoryResponse registerRepository(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestBody RegisterRepositoryRequest req
    ) {
        CodeRepository r = repositoryApplicationService.register(
                user,
                req.workspaceId(),
                req.projectId(),
                req.name(),
                req.url(),
                req.defaultBranch() != null ? req.defaultBranch() : "main",
                req.providerType() != null ? req.providerType() : RepositoryProviderType.GITHUB,
                req.providerIdentifier()
        );
        return RepositoryResponse.from(r);
    }

    @GetMapping("/{repoId}/tree")
    @Operation(summary = "Browse repository file structure tree")
    public List<GitProviderService.GitFileNode> getRepositoryTree(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID repoId,
            @RequestParam(required = false, defaultValue = "main") String branch,
            @RequestParam(required = false, defaultValue = "") String path
    ) {
        return gitProviderService.getFileTree(repoId, branch, path);
    }

    @GetMapping("/{repoId}/commits")
    @Operation(summary = "Get commit history log for repository")
    public List<GitProviderService.GitCommitItem> getRepositoryCommits(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID repoId,
            @RequestParam(required = false, defaultValue = "main") String branch
    ) {
        return gitProviderService.getCommitHistory(repoId, branch);
    }

    @GetMapping("/{repoId}/blob")
    @Operation(summary = "Read raw repository file blob")
    public GitProviderService.GitFileBlob getRepositoryBlob(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID repoId,
            @RequestParam String path,
            @RequestParam(required = false, defaultValue = "main") String branch
    ) {
        return gitProviderService.getFileBlob(repoId, path, branch);
    }

    @PostMapping("/{repoId}/pull-requests")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create an automated AI pull request against a repository")
    public GitProviderService.PullRequestResult createPullRequest(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable UUID repoId,
            @RequestBody CreatePullRequestRequest req
    ) {
        workspaceAccessService.requireMembership(user, req.workspaceId());
        return gitProviderService.createAiPullRequest(
                user,
                repoId,
                req.branchName(),
                req.title(),
                req.description(),
                req.diffContent()
        );
    }
}
