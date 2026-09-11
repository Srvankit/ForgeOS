package com.velorix.forgeos.repository.api;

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

    public RepositoryController(
            RepositoryApplicationService repositoryApplicationService,
            CodeRepositoryPersistence codeRepositoryPersistence,
            WorkspaceAccessService workspaceAccessService
    ) {
        this.repositoryApplicationService = repositoryApplicationService;
        this.codeRepositoryPersistence = codeRepositoryPersistence;
        this.workspaceAccessService = workspaceAccessService;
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
}
